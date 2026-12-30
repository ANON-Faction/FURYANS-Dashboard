import { ExternalLink } from 'lucide-react';
import { QUICK_LINK_GROUPS } from '../data/defaultData';
import type { DailyHistoryRow, DashboardData, TabId } from '../types';
import {
  formatCompactMoney,
  formatCooldown,
  formatMoney,
  getStockDeltaFromHistory,
} from '../utils/formatters';

interface OverviewViewProps {
  data: DashboardData;
  historyRows: DailyHistoryRow[];
  stockCapacity: number;
  liveCooldowns: {
    medical: number;
    drug: number;
    booster: number;
  };
  onNavigate: (tab: TabId) => void;
}

export function OverviewView({
  data,
  historyRows,
  stockCapacity,
  liveCooldowns,
  onNavigate,
}: OverviewViewProps) {
  const stockDelta = getStockDeltaFromHistory(historyRows, data.compStockRemaining);
  const effectiveCapacity = stockCapacity > 0 ? stockCapacity : data.compStockCapacity ?? 0;
  const capacityPct =
    effectiveCapacity > 0 ? (stockDelta.today / effectiveCapacity) * 100 : null;
  const capacitySpaceLeft =
    effectiveCapacity > 0 ? effectiveCapacity - stockDelta.today : null;

  const sumEff = data.roster.reduce((acc, e) => acc + e.eff, 0);
  const penaltyAddiction = data.roster.reduce((acc, e) => acc + Math.abs(e.addiction), 0);
  const penaltyInactivity = data.roster.reduce((acc, e) => acc + Math.abs(e.inact), 0);
  const netEff = sumEff - penaltyAddiction - penaltyInactivity;

  const vitals = [
    { label: 'Energy', current: data.energy, max: data.energyMax, color: 'bg-emerald-500' },
    { label: 'Nerve', current: data.nerve, max: data.nerveMax, color: 'bg-rose-500' },
    { label: 'Happy', current: data.happy, max: data.happyMax, color: 'bg-amber-500' },
    { label: 'Life', current: data.life, max: data.lifeMax, color: 'bg-sky-500' },
  ];

  const cooldownItems = [
    { label: 'Medical', seconds: liveCooldowns.medical },
    { label: 'Drug', seconds: liveCooldowns.drug },
    { label: 'Booster', seconds: liveCooldowns.booster },
  ];

  return (
    <div className="space-y-6">
      {/* Top 4-metric KPI strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Networth
          </div>
          <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums tracking-tight text-emerald-600 dark:text-emerald-400">
            {formatCompactMoney(data.netWorth)}
          </div>
          <div className="mt-1 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {formatMoney(data.netWorth)}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Safe Company Vault (-7d)
          </div>
          <div
            className={`mt-1.5 text-2xl font-bold font-mono tabular-nums tracking-tight ${
              data.compSafeFunds < 0
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-slate-900 dark:text-slate-100'
            }`}
          >
            {formatCompactMoney(data.compSafeFunds)}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Total vault <span className="font-mono tabular-nums">{formatCompactMoney(data.compFunds)}</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Daily Net Profit
          </div>
          <div
            className={`mt-1.5 text-2xl font-bold font-mono tabular-nums tracking-tight ${
              data.compProfit < 0
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {formatCompactMoney(data.compProfit)}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Revenue <span className="font-mono tabular-nums">{formatCompactMoney(data.compIncome)}</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Stock Remaining
          </div>
          <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums tracking-tight text-slate-900 dark:text-slate-100">
            {stockDelta.today.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 flex-wrap">
            {stockDelta.diff !== null && (
              <>
                <span
                  className={`font-mono tabular-nums font-semibold ${
                    stockDelta.diff > 0
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : stockDelta.diff < 0
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {stockDelta.diff > 0
                    ? `▲ +${stockDelta.diff.toLocaleString()}`
                    : stockDelta.diff < 0
                      ? `▼ ${stockDelta.diff.toLocaleString()}`
                      : '• 0'}
                </span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span>Sold {data.compStockSold.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Balanced 2-column operational panels */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-stretch">
        {/* Company Finance */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col">
          <div className="flex items-center justify-between pb-3 mb-2 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-[15px] font-semibold text-slate-900 dark:text-slate-100">
              Company Finance
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('roster')}
              className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0"
            >
              View roster ({data.roster.length})
            </button>
          </div>

          <dl className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400">Total vault</dt>
              <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                {formatMoney(data.compFunds)}
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400">Safe vault (-7d wages &amp; advert)</dt>
              <dd
                className={`font-mono tabular-nums font-semibold ${
                  data.compSafeFunds < 0
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {formatMoney(data.compSafeFunds)}
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400">Daily gross revenue</dt>
              <dd className="font-mono tabular-nums font-semibold text-emerald-600 dark:text-emerald-400">
                {formatMoney(data.compIncome)}
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400">Employee wages</dt>
              <dd className="font-mono tabular-nums font-semibold text-rose-600 dark:text-rose-400">
                -{formatMoney(data.compWages)}
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400">Employee efficiency</dt>
              <dd className="font-mono tabular-nums text-right">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {sumEff} raw · -{penaltyAddiction} add · -{penaltyInactivity} inact ={' '}
                </span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  {netEff}
                </span>
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400">Advertising cost</dt>
              <dd className="font-mono tabular-nums font-semibold text-amber-600 dark:text-amber-400">
                -{formatMoney(data.compAdvert)}
              </dd>
            </div>
            <div className="pt-3 mt-1 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between gap-4">
              <dt className="font-semibold text-slate-900 dark:text-slate-100">Net profit</dt>
              <dd
                className={`font-mono tabular-nums text-base font-bold ${
                  data.compProfit < 0
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {formatMoney(data.compProfit)}
              </dd>
            </div>
          </dl>

          <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800/80">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
              <span>
                Eff: <b className="font-mono tabular-nums text-slate-900 dark:text-slate-100">{data.compEfficiency}%</b>
                {' | '}
                Pop: <b className="font-mono tabular-nums text-slate-900 dark:text-slate-100">{data.compPopularity}%</b>
                {' | '}
                Price: <b className="font-mono tabular-nums text-emerald-600 dark:text-emerald-400">{formatMoney(data.compItemPrice)}</b>
              </span>
            </div>
            <div className="relative h-7 w-full rounded-md bg-violet-600 overflow-hidden">
              <div className="absolute inset-0 flex items-center justify-center px-2 text-xs font-mono tabular-nums font-semibold text-white whitespace-nowrap overflow-hidden text-ellipsis">
                <span>
                  In Stock: <strong>{stockDelta.today.toLocaleString()}</strong>
                </span>
                {stockDelta.diff !== null && (
                  <span
                    className={`ml-1.5 ${
                      stockDelta.diff > 0
                        ? 'text-emerald-300'
                        : stockDelta.diff < 0
                          ? 'text-rose-300'
                          : 'text-slate-200'
                    }`}
                  >
                    {stockDelta.diff > 0
                      ? `▲ +${stockDelta.diff.toLocaleString()}`
                      : stockDelta.diff < 0
                        ? `▼ ${stockDelta.diff.toLocaleString()}`
                        : '• 0'}
                  </span>
                )}
                <span className="mx-2 text-white/50">|</span>
                <span>
                  Sold: <strong>{data.compStockSold.toLocaleString()}</strong>
                </span>
              </div>
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-3 text-xs">
              {capacityPct !== null && capacitySpaceLeft !== null ? (
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <div className="w-20 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0">
                    <div
                      className={`h-full rounded-full ${
                        capacityPct > 100
                          ? 'bg-rose-500'
                          : capacityPct >= 90
                            ? 'bg-amber-500'
                            : capacityPct <= 20
                              ? 'bg-rose-500'
                              : 'bg-violet-600'
                      }`}
                      style={{ width: `${Math.min(100, Math.max(0, capacityPct))}%` }}
                    />
                  </div>
                  <span className="text-slate-500 dark:text-slate-400 font-mono tabular-nums truncate">
                    {capacityPct.toFixed(1)}% of {effectiveCapacity.toLocaleString()}
                    {' · '}
                    {capacitySpaceLeft < 0
                      ? `${Math.abs(capacitySpaceLeft).toLocaleString()} over`
                      : `${capacitySpaceLeft.toLocaleString()} space left`}
                  </span>
                </div>
              ) : (
                <span className="text-slate-500 dark:text-slate-400">
                  Compare against 7-day history &amp; capacity
                </span>
              )}
              <button
                type="button"
                onClick={() => onNavigate('stock')}
                className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0"
              >
                View 7-day stock
              </button>
            </div>
          </div>
        </section>

        {/* Banking & Networth */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col">
          <div className="flex items-center justify-between pb-3 mb-2 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-[15px] font-semibold text-slate-900 dark:text-slate-100">
              Banking &amp; Networth
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">Liquid &amp; asset totals</span>
          </div>

          <dl className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm flex-1">
            {[
              { label: 'Wallet cash', value: data.nwWallet },
              { label: 'Property vault', value: data.nwVault },
              { label: 'City bank', value: data.nwBank },
              { label: 'Items', value: data.nwItems },
              { label: 'Properties (market)', value: data.nwProps },
              { label: 'Stock market', value: data.nwStock },
            ].map((item) => {
              const share = data.netWorth > 0 ? Math.round((item.value / data.netWorth) * 100) : 0;
              return (
                <div key={item.label} className="py-2.5 flex items-center justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400 flex items-center gap-2">
                    <span>{item.label}</span>
                    <span className="text-xs font-mono tabular-nums text-slate-400 dark:text-slate-500">
                      {share}%
                    </span>
                  </dt>
                  <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                    {formatMoney(item.value)}
                  </dd>
                </div>
              );
            })}
            <div className="pt-3 mt-1 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between gap-4">
              <dt className="font-semibold text-slate-900 dark:text-slate-100">Total networth</dt>
              <dd className="font-mono tabular-nums text-base font-bold text-emerald-600 dark:text-emerald-400">
                {formatMoney(data.netWorth)}
              </dd>
            </div>
          </dl>
        </section>

        {/* Vitals & Cooldowns */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-[15px] font-semibold text-slate-900 dark:text-slate-100">
              Vitals &amp; Cooldowns
            </h2>
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              {data.status}
            </span>
          </div>

          <div className="space-y-4">
            {vitals.map((v) => {
              const pct = v.max > 0 ? Math.min(100, (v.current / v.max) * 100) : 0;
              return (
                <div key={v.label}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-slate-700 dark:text-slate-300">{v.label}</span>
                    <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                      {v.current.toLocaleString()} / {v.max.toLocaleString()}
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${v.color} transition-all duration-300`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-auto pt-5 border-t border-slate-100 dark:border-slate-800/80 grid grid-cols-3 gap-4">
            {cooldownItems.map((cd) => {
              const active = cd.seconds > 0;
              return (
                <div key={cd.label}>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{cd.label}</div>
                  <div
                    className={`mt-0.5 text-sm font-mono tabular-nums font-semibold ${
                      active
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {formatCooldown(cd.seconds)}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Profile & Faction */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col">
          <div className="flex items-center justify-between pb-3 mb-2 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-[15px] font-semibold text-slate-900 dark:text-slate-100">
              Profile &amp; Faction
            </h2>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              ID {data.id} · Lv {data.level}
            </span>
          </div>

          <dl className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400">Name</dt>
              <dd className="font-semibold text-slate-900 dark:text-slate-100">{data.name}</dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400">Company</dt>
              <dd className="font-medium text-slate-900 dark:text-slate-100">
                {data.company} · <span className="text-slate-500 dark:text-slate-400">{data.companyPosition}</span>
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400">Faction</dt>
              <dd className="font-medium text-slate-900 dark:text-slate-100">
                {data.faction} · <span className="text-slate-500 dark:text-slate-400">{data.factionPosition}</span>
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400">Faction respect</dt>
              <dd className="font-mono tabular-nums font-semibold text-emerald-600 dark:text-emerald-400">
                {data.factRespect.toLocaleString()}
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400">Faction capacity</dt>
              <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                {data.factMembers} / {data.factCapacity}
              </dd>
            </div>
          </dl>
        </section>
      </div>

      {/* Quick Links strip */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-[15px] font-semibold text-slate-900 dark:text-slate-100">
            Quick Links
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {QUICK_LINK_GROUPS.map((group) => (
            <div
              key={group.title}
              className="flex items-center justify-between gap-4 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800"
            >
              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {group.title}
              </span>
              <a
                href={group.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-sky-500 dark:hover:border-sky-500 hover:text-sky-600 dark:hover:text-sky-400 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Open Website</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
