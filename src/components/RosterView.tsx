import { ArrowUpDown, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { EmployeeRecord } from '../types';
import { formatMoney, isEmployeeInactive } from '../utils/formatters';

interface RosterViewProps {
  roster: EmployeeRecord[];
}

type FilterMode = 'all' | 'active' | 'inactive' | 'addicted';
type SortField = 'position' | 'name' | 'days' | 'wage' | 'eff' | 'addiction' | 'inact';

export function RosterView({ roster }: RosterViewProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterMode>('all');
  const [sortField, setSortField] = useState<SortField>('position');
  const [sortAsc, setSortAsc] = useState(true);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(field === 'position' || field === 'name');
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return roster
      .filter((emp) => {
        const inactive = isEmployeeInactive(emp.lastAction);
        const addicted = Math.abs(emp.addiction) > 0;
        if (filter === 'active' && inactive) return false;
        if (filter === 'inactive' && !inactive) return false;
        if (filter === 'addicted' && !addicted) return false;
        if (
          q &&
          !emp.name.toLowerCase().includes(q) &&
          !emp.id.toLowerCase().includes(q) &&
          !emp.position.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        let cmp = 0;
        if (sortField === 'position' || sortField === 'name') {
          cmp = a[sortField].localeCompare(b[sortField]);
          if (cmp === 0) cmp = a.name.localeCompare(b.name);
        } else {
          cmp = a[sortField] - b[sortField];
        }
        return sortAsc ? cmp : -cmp;
      });
  }, [roster, search, filter, sortField, sortAsc]);

  const totals = useMemo(() => {
    const sumWage = filtered.reduce((acc, e) => acc + e.wage, 0);
    const sumEff = filtered.reduce((acc, e) => acc + e.eff, 0);
    const sumAdd = filtered.reduce((acc, e) => acc + Math.abs(e.addiction), 0);
    const sumInact = filtered.reduce((acc, e) => acc + Math.abs(e.inact), 0);
    return {
      sumWage,
      sumEff,
      sumAdd,
      sumInact,
      netEff: sumEff - sumAdd - sumInact,
    };
  }, [filtered]);

  const counts = useMemo(() => {
    const inactive = roster.filter((e) => isEmployeeInactive(e.lastAction)).length;
    const addicted = roster.filter((e) => Math.abs(e.addiction) > 0).length;
    return { all: roster.length, active: roster.length - inactive, inactive, addicted };
  }, [roster]);

  const headers: { key: SortField | 'lastAction'; label: string; align?: 'right' }[] = [
    { key: 'name', label: 'Employee' },
    { key: 'position', label: 'Position' },
    { key: 'days', label: 'Days', align: 'right' },
    { key: 'wage', label: 'Daily Wage', align: 'right' },
    { key: 'eff', label: 'Efficiency', align: 'right' },
    { key: 'addiction', label: 'Addiction', align: 'right' },
    { key: 'inact', label: 'Inactivity', align: 'right' },
    { key: 'lastAction', label: 'Last Action', align: 'right' },
  ];

  return (
    <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Live Employee Snapshot
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {counts.all} total · {counts.inactive} inactive · {counts.addicted} addicted
          </p>
        </div>
        <div className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
          Net Eff <span className="font-semibold text-emerald-600 dark:text-emerald-400">{totals.netEff}</span>
          {' · '}
          Wages <span className="font-semibold text-slate-900 dark:text-slate-100">{formatMoney(totals.sumWage)}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, ID, or position..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 overflow-x-auto">
          {(
            [
              { id: 'all', label: `All (${counts.all})` },
              { id: 'active', label: `Active (${counts.active})` },
              { id: 'inactive', label: `Inactive (${counts.inactive})` },
              { id: 'addicted', label: `Addicted (${counts.addicted})` },
            ] as { id: FilterMode; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                filter === item.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-500 dark:text-slate-400">
              {headers.map((h) => {
                const sortKey = h.key;
                return (
                  <th
                    key={sortKey}
                    className={`py-2.5 px-3 whitespace-nowrap ${h.align === 'right' ? 'text-right' : 'text-left'}`}
                  >
                    {sortKey === 'lastAction' ? (
                      h.label
                    ) : (
                      <button
                        type="button"
                        onClick={() => toggleSort(sortKey)}
                        className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
                      >
                        <span>{h.label}</span>
                        <ArrowUpDown className="w-3 h-3 opacity-60" />
                      </button>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {/* Totals summary row matching original Code.gs/Dashboard.html behavior */}
            <tr className="bg-slate-50 dark:bg-slate-800/50 font-semibold text-slate-900 dark:text-slate-100 border-b border-slate-200 dark:border-slate-700">
              <td colSpan={3} className="py-2.5 px-3 text-right text-xs text-slate-600 dark:text-slate-300">
                Totals ({filtered.length})
              </td>
              <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                {formatMoney(totals.sumWage)}
              </td>
              <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                <span className="text-emerald-600 dark:text-emerald-400">{totals.netEff}</span>
                <span className="ml-1.5 text-[11px] font-normal text-slate-500 dark:text-slate-400">
                  raw {totals.sumEff}
                </span>
              </td>
              <td
                className={`py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap ${
                  totals.sumAdd > 0
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                {totals.sumAdd > 0 ? `-${totals.sumAdd}` : '0'}
              </td>
              <td
                className={`py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap ${
                  totals.sumInact > 0
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                {totals.sumInact > 0 ? `-${totals.sumInact}` : '0'}
              </td>
              <td className="py-2.5 px-3" />
            </tr>

            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-10 px-3 text-center text-sm text-slate-500 dark:text-slate-400">
                  No employees match the current filter.
                </td>
              </tr>
            ) : (
              filtered.map((emp) => {
                const inactive = isEmployeeInactive(emp.lastAction);
                const addicted = Math.abs(emp.addiction) > 0;
                const penInact = emp.inact < 0;

                return (
                  <tr
                    key={emp.id}
                    className={`transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40 ${
                      inactive ? 'bg-rose-50/70 dark:bg-rose-500/8' : ''
                    }`}
                  >
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {emp.name}
                      </span>
                      <span className="ml-1.5 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        [{emp.id}]
                      </span>
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-slate-700 dark:text-slate-300">
                      {emp.position}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {emp.days}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {formatMoney(emp.wage)}
                    </td>
                    <td
                      className={`py-2.5 px-3 text-right font-mono tabular-nums font-semibold whitespace-nowrap ${
                        emp.eff < 100
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {emp.eff}
                    </td>
                    <td
                      className={`py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap ${
                        addicted
                          ? 'font-semibold text-amber-600 dark:text-amber-400'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {addicted ? `-${Math.abs(emp.addiction)}` : '0'}
                    </td>
                    <td
                      className={`py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap ${
                        penInact
                          ? 'font-semibold text-rose-600 dark:text-rose-400'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {penInact ? emp.inact : '0'}
                    </td>
                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      <span
                        className={
                          inactive
                            ? 'font-medium text-rose-600 dark:text-rose-400'
                            : 'text-slate-600 dark:text-slate-400'
                        }
                      >
                        {emp.lastAction}
                        {inactive ? ' · Inactive' : ''}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
