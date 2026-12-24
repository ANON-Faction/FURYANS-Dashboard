import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { DailyHistoryRow, ThemeMode } from '../types';
import { aggregateMonthlyHistory, formatCompactMoney, formatMoney } from '../utils/formatters';

interface HistoryViewProps {
  rows: DailyHistoryRow[];
  error: string | null;
  theme: ThemeMode;
}

export function HistoryView({ rows, error, theme }: HistoryViewProps) {
  const [chartType, setChartType] = useState<'line' | 'bar'>('line');
  const [viewMode, setViewMode] = useState<'monthly' | 'daily'>('monthly');

  const chronologicalMonthly = useMemo(() => aggregateMonthlyHistory(rows), [rows]);
  const reversedMonthly = useMemo(
    () => [...chronologicalMonthly].reverse(),
    [chronologicalMonthly]
  );

  const grandTotals = useMemo(() => {
    const income = chronologicalMonthly.reduce((a, m) => a + m.totalIncome, 0);
    const profit = chronologicalMonthly.reduce((a, m) => a + m.totalProfit, 0);
    const days = chronologicalMonthly.reduce((a, m) => a + m.days, 0);
    return {
      income,
      profit,
      days,
      avgIncome: days > 0 ? income / days : 0,
      avgProfit: days > 0 ? profit / days : 0,
    };
  }, [chronologicalMonthly]);

  const sortedDaily = useMemo(
    () => [...rows].sort((a, b) => (a.date < b.date ? 1 : -1)),
    [rows]
  );

  const axisColor = theme === 'dark' ? '#94a3b8' : '#64748b';
  const gridColor = theme === 'dark' ? '#1e293b' : '#e2e8f0';
  const tooltipBg = theme === 'dark' ? '#0f172a' : '#ffffff';
  const tooltipBorder = theme === 'dark' ? '#334155' : '#e2e8f0';

  return (
    <div className="space-y-5">
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Company History Log
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {grandTotals.days} daily snapshots across {chronologicalMonthly.length} months
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setViewMode('monthly')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
                viewMode === 'monthly'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setViewMode('daily')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
                viewMode === 'daily'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Daily Rows
            </button>
          </div>
        </div>

        {error ? (
          <div className="rounded-lg p-4 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-sm text-rose-700 dark:text-rose-300">
            {error}
          </div>
        ) : rows.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            No daily rows found in your <span className="font-mono">Company History</span> tab yet.
            Rows are appended automatically during the 18:10 UTC daily sync.
          </div>
        ) : (
          <div className="overflow-x-auto max-h-[420px]">
            {viewMode === 'monthly' ? (
              <table className="w-full border-collapse text-sm">
                <thead className="sticky top-0 bg-white dark:bg-slate-900">
                  <tr className="border-b border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-3 text-left whitespace-nowrap">Month</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">Total Income</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">Total Profit</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">Days</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">Avg Daily Income</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">Avg Daily Profit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  <tr className="bg-slate-50 dark:bg-slate-800/50 font-semibold border-b border-slate-200 dark:border-slate-700">
                    <td className="py-2.5 px-3 text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      All-Time Totals
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {formatMoney(grandTotals.income)}
                    </td>
                    <td
                      className={`py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap ${
                        grandTotals.profit < 0
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {formatMoney(grandTotals.profit)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {grandTotals.days}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {formatMoney(grandTotals.avgIncome)}
                    </td>
                    <td
                      className={`py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap ${
                        grandTotals.avgProfit < 0
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {formatMoney(grandTotals.avgProfit)}
                    </td>
                  </tr>

                  {reversedMonthly.map((m) => (
                    <tr
                      key={m.month}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {m.month}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {formatMoney(m.totalIncome)}
                      </td>
                      <td
                        className={`py-2.5 px-3 text-right font-mono tabular-nums font-medium whitespace-nowrap ${
                          m.totalProfit < 0
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {formatMoney(m.totalProfit)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {m.days}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {formatMoney(m.avgIncome)}
                      </td>
                      <td
                        className={`py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap ${
                          m.avgProfit < 0
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {formatMoney(m.avgProfit)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="w-full border-collapse text-sm">
                <thead className="sticky top-0 bg-white dark:bg-slate-900">
                  <tr className="border-b border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-3 text-left whitespace-nowrap">Date</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">Income</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">Wages</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">Advert</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">Profit</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">Stock Sold</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">Remaining</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {sortedDaily.map((r, idx) => (
                    <tr
                      key={`${r.date}-${idx}`}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-2.5 px-3 font-mono tabular-nums text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {r.date}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {formatMoney(r.income)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-rose-600 dark:text-rose-400 whitespace-nowrap">
                        -{formatMoney(r.wages)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-amber-600 dark:text-amber-400 whitespace-nowrap">
                        -{formatMoney(r.advert)}
                      </td>
                      <td
                        className={`py-2.5 px-3 text-right font-mono tabular-nums font-medium whitespace-nowrap ${
                          r.profit < 0
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {formatMoney(r.profit)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {r.stockSold.toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {r.stockRemaining.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </section>

      {chronologicalMonthly.length > 0 && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h3 className="text-[15px] font-semibold text-slate-900 dark:text-slate-100">
                Monthly Income &amp; Net Profit
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" aria-hidden="true" />
                  Total Income
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-sky-500" aria-hidden="true" />
                  Total Profit
                </span>
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setChartType('line')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
                  chartType === 'line'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Line
              </button>
              <button
                type="button"
                onClick={() => setChartType('bar')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
                  chartType === 'bar'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Bar
              </button>
            </div>
          </div>

          <div className="h-[340px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'line' ? (
                <LineChart data={chronologicalMonthly} margin={{ top: 8, right: 16, left: 4, bottom: 8 }}>
                  <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="shortLabel"
                    tick={{ fill: axisColor, fontSize: 12 }}
                    axisLine={{ stroke: gridColor }}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={(v) => formatCompactMoney(v)}
                    tick={{ fill: axisColor, fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                    axisLine={false}
                    tickLine={false}
                    width={72}
                  />
                  <Tooltip
                    formatter={(value) => formatMoney(Number(value))}
                    contentStyle={{
                      backgroundColor: tooltipBg,
                      borderColor: tooltipBorder,
                      borderRadius: '10px',
                      fontSize: '12px',
                      fontFamily: 'JetBrains Mono, monospace',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="totalIncome"
                    name="Total Income"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#10b981' }}
                    activeDot={{ r: 6 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="totalProfit"
                    name="Total Profit"
                    stroke="#0ea5e9"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#0ea5e9' }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              ) : (
                <BarChart data={chronologicalMonthly} margin={{ top: 8, right: 16, left: 4, bottom: 8 }}>
                  <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="shortLabel"
                    tick={{ fill: axisColor, fontSize: 12 }}
                    axisLine={{ stroke: gridColor }}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={(v) => formatCompactMoney(v)}
                    tick={{ fill: axisColor, fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                    axisLine={false}
                    tickLine={false}
                    width={72}
                  />
                  <Tooltip
                    formatter={(value) => formatMoney(Number(value))}
                    contentStyle={{
                      backgroundColor: tooltipBg,
                      borderColor: tooltipBorder,
                      borderRadius: '10px',
                      fontSize: '12px',
                      fontFamily: 'JetBrains Mono, monospace',
                    }}
                  />
                  <Bar dataKey="totalIncome" name="Total Income" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="totalProfit" name="Total Profit" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </section>
      )}
    </div>
  );
}
