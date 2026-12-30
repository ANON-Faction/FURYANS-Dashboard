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

export interface StockComparisonRow {
  date: string;
  shortDate: string;
  stockRemaining: number;
  stockSold: number;
  stockProduced: number;
  netFlow: number;
  diffVsPrevDay: number | null;
  capacityPct: number | null;
  isLive: boolean;
}

export interface StockComparisonSummary {
  /** Chronological rows (oldest -> newest), including live reading when not yet archived */
  chronologicalRows: StockComparisonRow[];
  /** Previous up-to-7 daily rows preceding current entry (used for baseline averages) */
  prev7Rows: StockComparisonRow[];
  /** Most recent 7 daily rows plus live entry when unarchived (oldest -> newest) */
  recentChartRows: StockComparisonRow[];
  currentStock: number;
  currentSold: number;
  currentProduced: number;
  prevDayStock: number | null;
  diffVsPrevDay: number | null;
  avg7dStock: number | null;
  diffVs7dAvg: number | null;
  oldest7dDate: string | null;
  oldest7dStock: number | null;
  net7dChange: number | null;
  totalSold7d: number;
  totalProduced7d: number;
  avgSoldPerDay: number;
  avgProducedPerDay: number;
  daysOfStockLeft: number | null;
  capacity: number;
  capacityPct: number | null;
  remainingSpace: number | null;
  daysCompared: number;
}

function formatShortChartDate(raw: string, parsed: Date | null): string {
  if (!parsed) return raw.slice(0, 10);
  return parsed.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
}

/**
 * Builds daily stock rows and compares current stock against the previous 7 daily snapshots
 * and optional total storage capacity. Works with existing Company History rows without
 * requiring any backend changes.
 */
export function buildStockComparison(
  rows: DailyHistoryRow[],
  liveStock: number,
  liveSold: number,
  liveProduced: number,
  capacity: number
): StockComparisonSummary {
  const safeLiveStock = Number.isFinite(liveStock) && liveStock > 0 ? liveStock : 0;
  const safeLiveSold = Number.isFinite(liveSold) && liveSold >= 0 ? liveSold : 0;
  const safeLiveProduced = Number.isFinite(liveProduced) && liveProduced >= 0 ? liveProduced : 0;
  const safeCapacity = Number.isFinite(capacity) && capacity > 0 ? capacity : 0;

  const relevant = rows.filter(
    (r) =>
      (typeof r.stockRemaining === 'number' && !Number.isNaN(r.stockRemaining) && r.stockRemaining > 0) ||
      (typeof r.stockSold === 'number' && !Number.isNaN(r.stockSold) && r.stockSold > 0) ||
      (typeof r.stockProduced === 'number' && !Number.isNaN(r.stockProduced) && r.stockProduced > 0)
  );

  const parsedDated = relevant
    .map((row) => ({ row, date: parseFlexibleDate(row.date) }))
    .filter((entry): entry is { row: DailyHistoryRow; date: Date } => entry.date !== null)
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  const ordered: { row: DailyHistoryRow; date: Date | null; isLive: boolean }[] = (
    parsedDated.length > 0
      ? parsedDated
      : relevant.map((row) => ({ row, date: null as Date | null }))
  ).map((entry) => ({ ...entry, isLive: false }));

  const now = new Date();
  const latest = ordered.length > 0 ? ordered[ordered.length - 1] : null;
  const latestIsToday = latest?.date ? isSameCalendarDay(latest.date, now) : false;

  if (
    safeLiveStock > 0 &&
    (!latest || (!latestIsToday && safeLiveStock !== latest.row.stockRemaining))
  ) {
    ordered.push({
      row: {
        date: 'Today (Live)',
        income: 0,
        wages: 0,
        advert: 0,
        profit: 0,
        efficiency: 0,
        popularity: 0,
        stockRemaining: safeLiveStock,
        stockSold: safeLiveSold,
        stockProduced: safeLiveProduced,
      },
      date: now,
      isLive: true,
    });
  }

  const chronologicalRows: StockComparisonRow[] = ordered.map((entry, idx) => {
    const prev = idx > 0 ? ordered[idx - 1].row : null;
    const stockRemaining = entry.row.stockRemaining || 0;
    const stockSold = entry.row.stockSold || 0;
    const stockProduced = entry.row.stockProduced || 0;
    return {
      date: entry.row.date,
      shortDate: entry.isLive ? 'Live' : formatShortChartDate(entry.row.date, entry.date),
      stockRemaining,
      stockSold,
      stockProduced,
      netFlow: stockProduced - stockSold,
      diffVsPrevDay: prev ? stockRemaining - prev.stockRemaining : null,
      capacityPct: safeCapacity > 0 ? (stockRemaining / safeCapacity) * 100 : null,
      isLive: entry.isLive,
    };
  });

  const currentEntry =
    chronologicalRows.length > 0 ? chronologicalRows[chronologicalRows.length - 1] : null;
  const currentStock = safeLiveStock > 0 ? safeLiveStock : currentEntry?.stockRemaining ?? 0;
  const currentSold = currentEntry ? currentEntry.stockSold : safeLiveSold;
  const currentProduced = currentEntry ? currentEntry.stockProduced : safeLiveProduced;

  const priorRows = chronologicalRows.length > 1 ? chronologicalRows.slice(0, -1) : [];
  const prevDayEntry = priorRows.length > 0 ? priorRows[priorRows.length - 1] : null;
  const prevDayStock = prevDayEntry ? prevDayEntry.stockRemaining : null;
  const diffVsPrevDay = prevDayStock !== null ? currentStock - prevDayStock : null;

  const prev7Rows = priorRows.slice(-7);
  const daysCompared = prev7Rows.length;

  const avg7dStock =
    daysCompared > 0
      ? prev7Rows.reduce((acc, r) => acc + r.stockRemaining, 0) / daysCompared
      : null;
  const diffVs7dAvg = avg7dStock !== null ? Math.round(currentStock - avg7dStock) : null;

  const oldest7d = daysCompared > 0 ? prev7Rows[0] : null;
  const oldest7dDate = oldest7d ? oldest7d.date : null;
  const oldest7dStock = oldest7d ? oldest7d.stockRemaining : null;
  const net7dChange = oldest7dStock !== null ? currentStock - oldest7dStock : null;

  const totalSold7d = prev7Rows.reduce((acc, r) => acc + r.stockSold, 0);
  const totalProduced7d = prev7Rows.reduce((acc, r) => acc + r.stockProduced, 0);
  const avgSoldPerDay = daysCompared > 0 ? totalSold7d / daysCompared : currentSold;
  const avgProducedPerDay = daysCompared > 0 ? totalProduced7d / daysCompared : currentProduced;
  const daysOfStockLeft = avgSoldPerDay > 0 ? currentStock / avgSoldPerDay : null;

  const recentChartRows =
    currentEntry && currentEntry.isLive
      ? [...prev7Rows, currentEntry]
      : chronologicalRows.slice(-7);

  const capacityPct = safeCapacity > 0 ? (currentStock / safeCapacity) * 100 : null;
  const remainingSpace = safeCapacity > 0 ? safeCapacity - currentStock : null;

  return {
    chronologicalRows,
    prev7Rows,
    recentChartRows,
    currentStock,
    currentSold,
    currentProduced,
    prevDayStock,
    diffVsPrevDay,
    avg7dStock,
    diffVs7dAvg,
    oldest7dDate,
    oldest7dStock,
    net7dChange,
    totalSold7d,
    totalProduced7d,
    avgSoldPerDay,
    avgProducedPerDay,
    daysOfStockLeft,
    capacity: safeCapacity,
    capacityPct,
    remainingSpace,
    daysCompared,
  };
}
