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

  // ISO: YYYY-MM-DD (with optional time)
  const isoMatch = str.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (isoMatch) {
    const year = parseInt(isoMatch[1], 10);
    const month = parseInt(isoMatch[2], 10) - 1;
    const day = parseInt(isoMatch[3], 10);
    const d = new Date(year, month, day);
    return isNaN(d.getTime()) ? null : d;
  }

  // Slash or dash date: DD/MM/YYYY or MM/DD/YYYY (with optional time)
  const slashMatch = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/);
  if (slashMatch) {
    const a = parseInt(slashMatch[1], 10);
    const b = parseInt(slashMatch[2], 10);
    let year = parseInt(slashMatch[3], 10);
    if (year < 100) year += 2000;

    // Detect US vs UK format automatically when unambiguous; default to UK (DD/MM/YYYY)
    let day = a;
    let month = b - 1;
    if (b > 12 && a <= 12) {
      day = b;
      month = a - 1;
    }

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

function isSameCalendarDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/**
 * Reliably computes today's stock and difference vs the previous day's Company History row.
 * Handles both UK (DD/MM/YYYY) and US (MM/DD/YYYY) dates, live stock before the 18:10 UTC archive,
 * and falls back to row order if date strings are unparseable.
 */
export function getStockDeltaFromHistory(
  rows: DailyHistoryRow[],
  liveTodayStock: number
): { today: number; previous: number | null; diff: number | null } {
  const withStock = rows.filter(
    (r) => typeof r.stockRemaining === 'number' && !Number.isNaN(r.stockRemaining) && r.stockRemaining > 0
  );

  if (withStock.length === 0) {
    return { today: liveTodayStock, previous: null, diff: null };
  }

  const parsedDated = withStock
    .map((row) => ({ row, date: parseFlexibleDate(row.date) }))
    .filter((entry): entry is { row: DailyHistoryRow; date: Date } => entry.date !== null)
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  // Fallback to sheet row order if dates couldn't be parsed
  const ordered = parsedDated.length > 0 ? parsedDated : withStock.map((row) => ({ row, date: null as Date | null }));

  const latest = ordered[ordered.length - 1];
  const now = new Date();
  const latestIsToday = latest.date ? isSameCalendarDay(latest.date, now) : false;

  // If today's row is already archived (or we only care about comparing last 2 snapshots when live matches latest)
  if (ordered.length >= 2) {
    const prev = ordered[ordered.length - 2];
    if (latestIsToday || liveTodayStock === 0 || liveTodayStock === latest.row.stockRemaining) {
      const todayVal = liveTodayStock > 0 ? liveTodayStock : latest.row.stockRemaining;
      const prevVal = prev.row.stockRemaining;
      return {
        today: todayVal,
        previous: prevVal,
        diff: todayVal - prevVal,
      };
    }
    // Live stock has changed since the last archived day — compare live against latest archived day
    return {
      today: liveTodayStock,
      previous: latest.row.stockRemaining,
      diff: liveTodayStock - latest.row.stockRemaining,
    };
  }

  // Only 1 history row exists — compare live stock against that single baseline row
  const baseline = latest.row.stockRemaining;
  const todayVal = liveTodayStock > 0 ? liveTodayStock : baseline;
  return {
    today: todayVal,
    previous: baseline,
    diff: todayVal - baseline,
  };
}

export function downloadTextFile(filename: string, content: string, mime = 'text/csv;charset=utf-8'): void {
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
