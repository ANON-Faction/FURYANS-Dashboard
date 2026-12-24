import type { DailyHistoryRow, MonthlySummary } from '../types';

export function formatMoney(num: number, decimals = 0): string {
  const value = Number(num) || 0;
  const abs = Math.abs(value);
  const formatted = abs.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return value < 0 ? `-$${formatted}` : `$${formatted}`;
}

export function formatCompactMoney(num: number): string {
  const value = Number(num) || 0;
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_000_000_000) return `${sign}$${(abs / 1_000_000_000).toFixed(2)}B`;
  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000) return `${sign}$${(abs / 1_000).toFixed(1)}K`;
  return `${sign}$${abs.toFixed(0)}`;
}

export function formatCooldown(sec: number): string {
  if (!sec || sec <= 0) return 'Ready';
  const h = Math.floor(sec / 3600)
    .toString()
    .padStart(2, '0');
  const m = Math.floor((sec % 3600) / 60)
    .toString()
    .padStart(2, '0');
  const s = Math.floor(sec % 60)
    .toString()
    .padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export function parseFlexibleDate(raw: string): Date | null {
  const str = String(raw || '').trim();
  if (!str) return null;

  const isoMatch = str.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (isoMatch) {
    const year = parseInt(isoMatch[1], 10);
    const month = parseInt(isoMatch[2], 10) - 1;
    const day = parseInt(isoMatch[3], 10);
    const d = new Date(year, month, day);
    return isNaN(d.getTime()) ? null : d;
  }

  const ukMatch = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/);
  if (ukMatch) {
    const day = parseInt(ukMatch[1], 10);
    const month = parseInt(ukMatch[2], 10) - 1;
    let year = parseInt(ukMatch[3], 10);
    if (year < 100) year += 2000;
    const d = new Date(year, month, day);
    return isNaN(d.getTime()) ? null : d;
  }

  const parsed = new Date(str);
  return isNaN(parsed.getTime()) ? null : parsed;
}

export function aggregateMonthlyHistory(rows: DailyHistoryRow[]): MonthlySummary[] {
  const map = new Map<
    string,
    {
      month: string;
      shortLabel: string;
      totalIncome: number;
      totalProfit: number;
      days: number;
      timestamp: number;
    }
  >();

  for (const row of rows) {
    const date = parseFlexibleDate(row.date);
    if (!date) continue;

    const monthLong = date.toLocaleString('en-US', { month: 'long', year: 'numeric' });
    const shortLabel = date.toLocaleString('en-US', { month: 'short', year: '2-digit' });
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

    const existing = map.get(key);
    if (existing) {
      existing.totalIncome += row.income;
      existing.totalProfit += row.profit;
      existing.days += 1;
    } else {
      map.set(key, {
        month: monthLong,
        shortLabel,
        totalIncome: row.income,
        totalProfit: row.profit,
        days: 1,
        timestamp: new Date(date.getFullYear(), date.getMonth(), 1).getTime(),
      });
    }
  }

  return Array.from(map.values())
    .sort((a, b) => a.timestamp - b.timestamp)
    .map((m) => ({
      ...m,
      avgIncome: m.days > 0 ? m.totalIncome / m.days : 0,
      avgProfit: m.days > 0 ? m.totalProfit / m.days : 0,
    }));
}

export function getStockDeltaFromHistory(
  rows: DailyHistoryRow[],
  fallbackTodayStock: number
): { today: number; previous: number | null; diff: number | null } {
  const valid = rows
    .map((r) => ({ row: r, date: parseFlexibleDate(r.date) }))
    .filter((entry): entry is { row: DailyHistoryRow; date: Date } => entry.date !== null)
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  if (valid.length >= 2) {
    const latest = valid[valid.length - 1].row.stockRemaining;
    const prev = valid[valid.length - 2].row.stockRemaining;
    return { today: latest, previous: prev, diff: latest - prev };
  }

  if (valid.length === 1) {
    const prev = valid[0].row.stockRemaining;
    return { today: fallbackTodayStock, previous: prev, diff: fallbackTodayStock - prev };
  }

  return { today: fallbackTodayStock, previous: null, diff: null };
}

/**
 * Matches the exact regex from FURYANS Code.gs saveHalloweenData():
 * handles both "10x Item" and "9 x Item" formats.
 */
export function parseHalloweenExchangeText(rawInput: string): Record<string, number> {
  const regex = /(\d+)\s*x\s+([^,\n.]+)/g;
  const parsed: Record<string, number> = {};
  let match: RegExpExecArray | null;

  while ((match = regex.exec(rawInput)) !== null) {
    const qty = parseInt(match[1], 10);
    const cleanedName = match[2]
      .trim()
      .replace(/\s+and\s+\d+\s*x.*$/i, '')
      .trim();
    if (cleanedName && qty > 0) {
      parsed[cleanedName] = (parsed[cleanedName] || 0) + qty;
    }
  }

  return parsed;
}

export function downloadTextFile(filename: string, content: string, mime = 'text/html;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function isEmployeeInactive(lastAction: string): boolean {
  const lower = lastAction.toLowerCase();
  return lower.includes('day') || lower.includes('offline');
}
