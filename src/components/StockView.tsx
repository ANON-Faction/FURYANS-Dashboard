import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { DailyHistoryRow, DashboardData, ThemeMode } from '../types';
import { buildStockComparison } from '../utils/formatters';

interface StockViewProps {
  data: DashboardData;
  historyRows: DailyHistoryRow[];
  stockCapacity: number;
  onUpdateCapacity: (capacity: number) => void;
  theme: ThemeMode;
}

function formatSignedDelta(value: number | null): string {
  if (value === null) return '—';
  if (value > 0) return `▲ +${value.toLocaleString()}`;
  if (value < 0) return `▼ ${value.toLocaleString()}`;
  return '• 0';
}

function getDeltaColorClass(value: number | null): string {
  if (value === null || value === 0) return 'text-slate-500 dark:text-slate-400';
  return value > 0
    ? 'text-emerald-600 dark:text-emerald-400'
    : 'text-rose-600 dark:text-rose-400';
}

function formatCompactCount(num: number): string {
  const abs = Math.abs(num);
  const sign = num < 0 ? '-' : '';
  if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${sign}${(abs / 1_000).toFixed(1)}K`;
  return `${sign}${abs.toFixed(0)}`;
}

export function StockView({
  data,
  historyRows,
  stockCapacity,
  onUpdateCapacity,
  theme,
}: StockViewProps) {
  const [rangeMode, setRangeMode] = useState<'7d' | 'all'>('7d');
  const [chartMetric, setChartMetric] = useState<'stock' | 'flow'>('stock');
  const [capacityInput, setCapacityInput] = useState(
    stockCapacity > 0 ? String(stockCapacity) : ''
  );
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setCapacityInput(stockCapacity > 0 ? String(stockCapacity) : '');
  }, [stockCapacity]);

  const summary = useMemo(
    () =>
      buildStockComparison(
        historyRows,
        data.compStockRemaining,
        data.compStockSold,
        data.compStockProduced,
        stockCapacity
      ),
    [
      historyRows,
      data.compStockRemaining,
      data.compStockSold,
      data.compStockProduced,
      stockCapacity,
    ]
  );

  const displayedChartRows =
    rangeMode === '7d' ? summary.recentChartRows : summary.chronologicalRows;
  const displayedTableRows = useMemo(
    () => [...displayedChartRows].reverse(),
    [displayedChartRows]
  );

  const rangeTotals = useMemo(() => {
    const sold = displayedChartRows.reduce((acc, r) => acc + r.stockSold, 0);
    const produced = displayedChartRows.reduce((acc, r) => acc + r.stockProduced, 0);
    return { sold, produced, net: produced - sold };
  }, [displayedChartRows]);

  const capacityState = useMemo(() => {
    if (summary.capacity <= 0 || summary.capacityPct === null) {
      return {
        label: 'Not set',
        textClass: 'text-slate-500 dark:text-slate-400',
        barClass: 'bg-violet-600',
      };
    }
    if (summary.capacityPct > 100) {
      return {
        label: 'Over capacity',
        textClass: 'text-rose-600 dark:text-rose-400',
        barClass: 'bg-rose-500',
      };
    }
    if (summary.capacityPct >= 90) {
      return {
        label: 'Near full',
        textClass: 'text-amber-600 dark:text-amber-400',
        barClass: 'bg-amber-500',
      };
    }
    if (summary.capacityPct <= 20) {
      return {
        label: 'Low stock',
        textClass: 'text-rose-600 dark:text-rose-400',
        barClass: 'bg-rose-500',
      };
    }
    return {
      label: 'Healthy',
      textClass: 'text-emerald-600 dark:text-emerald-400',
      barClass: 'bg-violet-600',
    };
  }, [summary.capacity, summary.capacityPct]);

  const handleCapacitySubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = capacityInput.replace(/[^0-9]/g, '');
    const parsed = cleaned ? parseInt(cleaned, 10) : 0;
    onUpdateCapacity(Number.isFinite(parsed) && parsed > 0 ? parsed : 0);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  const axisColor = theme === 'dark' ? '#94a3b8' : '#64748b';
  const gridColor = theme === 'dark' ? '#1e293b' : '#e2e8f0';
  const tooltipBg = theme === 'dark' ? '#0f172a' : '#ffffff';
  const tooltipBorder = theme === 'dark' ? '#334155' : '#e2e8f0';

  const chartUpperDomain = useMemo(() => {
    if (chartMetric === 'flow') return 'auto';
    const maxStock = displayedChartRows.reduce(
      (max, r) => Math.max(max, r.stockRemaining),
      0
    );
    const refMax = Math.max(
      maxStock,
      summary.capacity > 0 ? summary.capacity : 0,
      summary.avg7dStock ?? 0
    );
    if (refMax <= 0) return 'auto';
    return Math.ceil(refMax * 1.08);
  }, [chartMetric, displayedChartRows, summary.capacity, summary.avg7dStock]);

  const capacityBarWidth =
    summary.capacityPct !== null ? Math.min(100, Math.max(0, summary.capacityPct)) : 0;

  return (
    <div className="space-y-6">
      {/* Top 4-metric KPI strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Current Stock
          </div>
          <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums tracking-tight text-slate-900 dark:text-slate-100">
            {summary.currentStock.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {summary.capacity > 0 && summary.capacityPct !== null ? (
              <span className="font-mono tabular-nums">
                {summary.capacityPct.toFixed(1)}% of {summary.capacity.toLocaleString()}
              </span>
            ) : (
              'Set capacity total below'
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            vs Previous {summary.daysCompared > 0 ? `${summary.daysCompared}d` : '7d'} Avg
          </div>
          <div
            className={`mt-1.5 text-2xl font-bold font-mono tabular-nums tracking-tight ${getDeltaColorClass(
              summary.diffVs7dAvg
            )}`}
          >
            {formatSignedDelta(summary.diffVs7dAvg)}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {summary.avg7dStock !== null ? (
              <>
                Avg{' '}
                <span className="font-mono tabular-nums">
                  {Math.round(summary.avg7dStock).toLocaleString()}
                </span>
              </>
            ) : (
              'Waiting for more history'
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {summary.daysCompared >= 7 ? '7-Day Net Change' : `Net Change (${summary.daysCompared}d)`}
          </div>
          <div
            className={`mt-1.5 text-2xl font-bold font-mono tabular-nums tracking-tight ${getDeltaColorClass(
              summary.net7dChange
            )}`}
          >
            {formatSignedDelta(summary.net7dChange)}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {summary.oldest7dDate ? (
              <>
                vs <span className="font-mono tabular-nums">{summary.oldest7dDate}</span>
                {summary.diffVsPrevDay !== null && (
                  <>
                    {' · Prev day '}
                    <span className={`font-mono tabular-nums ${getDeltaColorClass(summary.diffVsPrevDay)}`}>
                      {formatSignedDelta(summary.diffVsPrevDay)}
                    </span>
                  </>
                )}
              </>
            ) : (
              'Waiting for previous day snapshot'
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Avg Sold / Day ({summary.daysCompared > 0 ? `${summary.daysCompared}d` : 'Today'})
          </div>
          <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums tracking-tight text-slate-900 dark:text-slate-100">
            {Math.round(summary.avgSoldPerDay).toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {summary.daysOfStockLeft !== null ? (
              <>
                ~<span className="font-mono tabular-nums">{summary.daysOfStockLeft.toFixed(1)}</span> days stock left
              </>
            ) : (
              `Sold today ${summary.currentSold.toLocaleString()}`
            )}
          </div>
        </div>
      </div>

      {/* Storage Capacity bar & inline editor */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 mb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-[15px] font-semibold text-slate-900 dark:text-slate-100">
                Stock vs Capacity Total
              </h2>
              <span className={`text-xs font-semibold ${capacityState.textClass}`}>
                {capacityState.label}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {data.compStockCapacity && data.compStockCapacity > 0
                ? 'Capacity synced from company data. Adjust below if needed.'
                : 'Enter your company storage capacity to track space remaining and fill percentage.'}
            </p>
          </div>

          <form onSubmit={handleCapacitySubmit} className="flex items-center gap-2 shrink-0">
            <label htmlFor="stock-capacity-input" className="text-xs font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap">
              Capacity total
            </label>
            <input
              id="stock-capacity-input"
              type="text"
              inputMode="numeric"
              value={capacityInput}
              onChange={(e) => setCapacityInput(e.target.value)}
              placeholder="e.g. 500000"
              className="w-32 px-3 py-1.5 rounded-lg text-xs font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-500 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 transition-colors whitespace-nowrap shrink-0"
            >
              {savedNotice ? 'Saved' : 'Save'}
            </button>
          </form>
        </div>

        <div className="space-y-3">
          <div className="relative h-5 w-full rounded-md bg-slate-100 dark:bg-slate-800 overflow-hidden">
            {summary.capacity > 0 && (
              <div
                className={`h-full transition-all duration-300 ${capacityState.barClass}`}
                style={{ width: `${capacityBarWidth}%` }}
              />
            )}
            {summary.avg7dStock !== null && summary.capacity > 0 && (
              <div
                className="absolute inset-y-0 w-0.5 bg-slate-900/70 dark:bg-white/80"
                style={{
                  left: `${Math.min(100, Math.max(0, (summary.avg7dStock / summary.capacity) * 100))}%`,
                }}
                title={`7-day average: ${Math.round(summary.avg7dStock).toLocaleString()}`}
                aria-hidden="true"
              />
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <div className="text-slate-500 dark:text-slate-400">In Stock</div>
              <div className="mt-0.5 font-mono tabular-nums font-semibold text-sm text-slate-900 dark:text-slate-100">
                {summary.currentStock.toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-slate-400">Capacity Total</div>
              <div className="mt-0.5 font-mono tabular-nums font-semibold text-sm text-slate-900 dark:text-slate-100">
                {summary.capacity > 0 ? summary.capacity.toLocaleString() : 'Not set'}
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-slate-400">
                {summary.remainingSpace !== null && summary.remainingSpace < 0
                  ? 'Over Capacity'
                  : 'Space Left'}
              </div>
              <div
                className={`mt-0.5 font-mono tabular-nums font-semibold text-sm ${
                  summary.remainingSpace === null
                    ? 'text-slate-500 dark:text-slate-400'
                    : summary.remainingSpace < 0
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {summary.remainingSpace !== null
                  ? Math.abs(summary.remainingSpace).toLocaleString()
                  : '—'}
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-slate-400">7-Day Avg Marker</div>
              <div className="mt-0.5 font-mono tabular-nums font-semibold text-sm text-slate-700 dark:text-slate-300">
                {summary.avg7dStock !== null
                  ? Math.round(summary.avg7dStock).toLocaleString()
                  : '—'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trend Chart */}
      {displayedChartRows.length > 0 && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-[15px] font-semibold text-slate-900 dark:text-slate-100">
                {chartMetric === 'stock'
                  ? 'Daily Stock vs 7-Day Average & Capacity'
                  : 'Daily Sold & Produced'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-3">
                {chartMetric === 'stock' ? (
                  <>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-xs bg-violet-600" aria-hidden="true" />
                      In Stock
                    </span>
                    {summary.avg7dStock !== null && (
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-3 border-t-2 border-dashed border-sky-500" aria-hidden="true" />
                        7d Avg ({Math.round(summary.avg7dStock).toLocaleString()})
                      </span>
                    )}
                    {summary.capacity > 0 && (
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-3 border-t-2 border-dashed border-amber-500" aria-hidden="true" />
                        Capacity ({summary.capacity.toLocaleString()})
                      </span>
                    )}
                  </>
                ) : (
                  <>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" aria-hidden="true" />
                      Sold
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-xs bg-sky-500" aria-hidden="true" />
                      Produced
                    </span>
                  </>
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
              <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80">
                <button
                  type="button"
                  onClick={() => setChartMetric('stock')}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
                    chartMetric === 'stock'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  In Stock
                </button>
                <button
                  type="button"
                  onClick={() => setChartMetric('flow')}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
                    chartMetric === 'flow'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Sold &amp; Produced
                </button>
              </div>

              <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80">
                <button
                  type="button"
                  onClick={() => setRangeMode('7d')}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
                    rangeMode === '7d'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Last 7 Days
                </button>
                <button
                  type="button"
                  onClick={() => setRangeMode('all')}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
                    rangeMode === 'all'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  All History
                </button>
              </div>
            </div>
          </div>

          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartMetric === 'stock' ? (
                <BarChart data={displayedChartRows} margin={{ top: 10, right: 16, left: 4, bottom: 8 }}>
                  <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="shortDate"
                    tick={{ fill: axisColor, fontSize: 12 }}
                    axisLine={{ stroke: gridColor }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, chartUpperDomain]}
                    tickFormatter={(v) => formatCompactCount(Number(v))}
                    tick={{ fill: axisColor, fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                    axisLine={false}
                    tickLine={false}
                    width={60}
                  />
                  <Tooltip
                    formatter={(value) => [Number(value).toLocaleString(), 'In Stock']}
                    labelFormatter={(label, payload) => {
                      const row = payload?.[0]?.payload as { date?: string; stockSold?: number } | undefined;
                      if (!row?.date) return String(label);
                      return `${row.date} · Sold: ${(row.stockSold ?? 0).toLocaleString()}`;
                    }}
                    contentStyle={{
                      backgroundColor: tooltipBg,
                      borderColor: tooltipBorder,
                      borderRadius: '10px',
                      fontSize: '12px',
                      fontFamily: 'JetBrains Mono, monospace',
                    }}
                  />
                  {summary.avg7dStock !== null && (
                    <ReferenceLine
                      y={Math.round(summary.avg7dStock)}
                      stroke="#0ea5e9"
                      strokeDasharray="5 4"
                      strokeWidth={1.75}
                    />
                  )}
                  {summary.capacity > 0 && (
                    <ReferenceLine
                      y={summary.capacity}
                      stroke="#f59e0b"
                      strokeDasharray="6 4"
                      strokeWidth={2}
                    />
                  )}
                  <Bar dataKey="stockRemaining" name="In Stock" fill="#7c3aed" radius={[4, 4, 0, 0]} />
                </BarChart>
              ) : (
                <BarChart data={displayedChartRows} margin={{ top: 10, right: 16, left: 4, bottom: 8 }}>
                  <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="shortDate"
                    tick={{ fill: axisColor, fontSize: 12 }}
                    axisLine={{ stroke: gridColor }}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={(v) => formatCompactCount(Number(v))}
                    tick={{ fill: axisColor, fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                    axisLine={false}
                    tickLine={false}
                    width={60}
                  />
                  <Tooltip
                    formatter={(value, name) => [Number(value).toLocaleString(), String(name)]}
                    labelFormatter={(label, payload) => {
                      const row = payload?.[0]?.payload as { date?: string } | undefined;
                      return row?.date || String(label);
                    }}
                    contentStyle={{
                      backgroundColor: tooltipBg,
                      borderColor: tooltipBorder,
                      borderRadius: '10px',
                      fontSize: '12px',
                      fontFamily: 'JetBrains Mono, monospace',
                    }}
                  />
                  <Bar dataKey="stockSold" name="Sold" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="stockProduced" name="Produced" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {/* Daily Stock List */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-[15px] font-semibold text-slate-900 dark:text-slate-100">
              Daily Stock List
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {displayedTableRows.length} {displayedTableRows.length === 1 ? 'day' : 'days'} shown · Total sold{' '}
              <span className="font-mono tabular-nums font-medium text-slate-700 dark:text-slate-300">
                {rangeTotals.sold.toLocaleString()}
              </span>
              {' · '}Produced{' '}
              <span className="font-mono tabular-nums font-medium text-slate-700 dark:text-slate-300">
                {rangeTotals.produced.toLocaleString()}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setRangeMode('7d')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
                rangeMode === '7d'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Last 7 Days
            </button>
            <button
              type="button"
              onClick={() => setRangeMode('all')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
                rangeMode === 'all'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              All History
            </button>
          </div>
        </div>

        {displayedTableRows.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            No stock history recorded yet. Daily snapshots are added automatically at 18:10 UTC.
          </div>
        ) : (
          <div className="overflow-x-auto max-h-[460px]">
            <table className="w-full border-collapse text-sm">
              <thead className="sticky top-0 bg-white dark:bg-slate-900">
                <tr className="border-b border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-3 text-left whitespace-nowrap">Date</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">In Stock</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">vs Prev Day</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Sold</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Produced</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Net Flow</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">vs Capacity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {displayedTableRows.map((row, idx) => {
                  const pct = row.capacityPct;
                  const pctBarWidth = pct !== null ? Math.min(100, Math.max(0, pct)) : 0;
                  return (
                    <tr
                      key={`${row.date}-${idx}`}
                      className={`hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors ${
                        row.isLive ? 'bg-violet-50/50 dark:bg-violet-500/5' : ''
                      }`}
                    >
                      <td className="py-2.5 px-3 font-mono tabular-nums text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {row.date}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {row.stockRemaining.toLocaleString()}
                      </td>
                      <td
                        className={`py-2.5 px-3 text-right font-mono tabular-nums font-medium whitespace-nowrap ${getDeltaColorClass(
                          row.diffVsPrevDay
                        )}`}
                      >
                        {formatSignedDelta(row.diffVsPrevDay)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                        {row.stockSold.toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-sky-600 dark:text-sky-400 whitespace-nowrap">
                        {row.stockProduced.toLocaleString()}
                      </td>
                      <td
                        className={`py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap ${
                          row.netFlow > 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : row.netFlow < 0
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {row.netFlow > 0 ? `+${row.netFlow.toLocaleString()}` : row.netFlow.toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        {pct !== null ? (
                          <div className="inline-flex items-center justify-end gap-2">
                            <div className="w-16 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden hidden sm:block">
                              <div
                                className={`h-full rounded-full ${
                                  pct > 100
                                    ? 'bg-rose-500'
                                    : pct >= 90
                                      ? 'bg-amber-500'
                                      : pct <= 20
                                        ? 'bg-rose-500'
                                        : 'bg-violet-600'
                                }`}
                                style={{ width: `${pctBarWidth}%` }}
                              />
                            </div>
                            <span className="font-mono tabular-nums text-xs text-slate-700 dark:text-slate-300 w-12 text-right">
                              {pct.toFixed(1)}%
                            </span>
                          </div>
                        ) : (
                          <span className="text-slate-400 dark:text-slate-500">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
