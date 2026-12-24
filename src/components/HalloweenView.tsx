import { Download, RotateCcw, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { HalloweenItemRow } from '../types';
import {
  downloadTextFile,
  formatMoney,
  parseHalloweenExchangeText,
} from '../utils/formatters';

interface HalloweenViewProps {
  rows: HalloweenItemRow[];
  onSaveExchange: (parsedItems: Record<string, number>) => void;
  onUpdateItemValue: (itemName: string, newValue: number) => void;
  onDeleteItem: (itemName: string) => void;
  onResetAll: () => void;
}

export function HalloweenView({
  rows,
  onSaveExchange,
  onUpdateItemValue,
  onDeleteItem,
  onResetAll,
}: HalloweenViewProps) {
  const [pasteInput, setPasteInput] = useState('');
  const [feedback, setFeedback] = useState<{ text: string; isError: boolean } | null>(null);

  const grandTotal = useMemo(
    () => rows.reduce((acc, r) => acc + r.value * r.amount, 0),
    [rows]
  );

  const totalItemsCount = useMemo(
    () => rows.reduce((acc, r) => acc + r.amount, 0),
    [rows]
  );

  const handleSave = () => {
    if (!pasteInput.trim()) {
      setFeedback({ text: 'Paste Torn exchange text before saving.', isError: true });
      return;
    }

    const parsed = parseHalloweenExchangeText(pasteInput);
    const count = Object.keys(parsed).length;
    if (count === 0) {
      setFeedback({
        text: "No items matched. Expected format like '9 x Bag of Candy Kisses' or '10x Lollipop'.",
        isError: true,
      });
      return;
    }

    onSaveExchange(parsed);
    setPasteInput('');
    setFeedback({
      text: `Recorded ${count} item ${count === 1 ? 'type' : 'types'} into a new exchange batch.`,
      isError: false,
    });
  };

  const handleExportCsv = () => {
    const header = 'Item,Unit Value,Amount,Total Value\n';
    const body = rows
      .map((r) => `"${r.item.replace(/"/g, '""')}",${r.value},${r.amount},${r.value * r.amount}`)
      .join('\n');
    downloadTextFile('furyans-halloween-summary.csv', header + body, 'text/csv;charset=utf-8');
  };

  return (
    <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Halloween Exchange Tracker
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {rows.length} unique items · {totalItemsCount.toLocaleString()} total units recorded
          </p>
        </div>
        <div className="text-right">
          <div className="text-xs text-slate-500 dark:text-slate-400">Grand Total Value</div>
          <div className="text-xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
            {formatMoney(grandTotal, 2)}
          </div>
        </div>
      </div>

      {/* Paste Exchange Input */}
      <div className="space-y-3">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Paste your Torn treat exchange message (supports both{' '}
          <code className="font-mono text-xs text-slate-900 dark:text-slate-200">10x Item</code> and{' '}
          <code className="font-mono text-xs text-slate-900 dark:text-slate-200">9 x Item</code>):
        </p>
        <textarea
          rows={4}
          value={pasteInput}
          onChange={(e) => setPasteInput(e.target.value)}
          placeholder="You exchanged your 177 treats and received 10x Bag of Candy Kisses, 9 x Bag of Tootsie Rolls, 4x Box of Chocolate Bars..."
          className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3.5 text-sm font-mono text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-sky-600 hover:bg-sky-500 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 transition-colors whitespace-nowrap"
            >
              Save Items
            </button>
            <button
              type="button"
              onClick={() =>
                setPasteInput(
                  'You exchanged your 142 treats and received 12x Bag of Candy Kisses, 7 x Box of Chocolate Bars, 1x Feathery Hotel Coupon'
                )
              }
              className="px-3 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              Try sample paste
            </button>
            {feedback && (
              <span
                className={`text-xs font-medium ${
                  feedback.isError
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {feedback.text}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={onResetAll}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-300 dark:hover:border-rose-500/40 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Summary Table */}
      <div className="overflow-x-auto pt-2 border-t border-slate-200 dark:border-slate-800">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-500 dark:text-slate-400">
              <th className="py-2.5 px-3 text-left whitespace-nowrap">Item</th>
              <th className="py-2.5 px-3 text-right whitespace-nowrap">Unit Value ($)</th>
              <th className="py-2.5 px-3 text-right whitespace-nowrap">Total Value</th>
              <th className="py-2.5 px-3 text-right whitespace-nowrap">Amount</th>
              <th className="py-2.5 px-3 text-right whitespace-nowrap">Batches</th>
              <th className="py-2.5 px-3 w-10" aria-label="Actions" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 px-3 text-center text-sm text-slate-500 dark:text-slate-400">
                  No Halloween exchange items recorded yet. Paste an exchange above to begin.
                </td>
              </tr>
            ) : (
              rows.map((r) => {
                const rowTotal = r.value * r.amount;
                return (
                  <tr
                    key={r.item}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {r.item}
                    </td>
                    <td className="py-2 px-3 text-right whitespace-nowrap">
                      <input
                        type="number"
                        min={0}
                        step="100"
                        value={r.value}
                        onChange={(e) =>
                          onUpdateItemValue(r.item, Math.max(0, Number(e.target.value) || 0))
                        }
                        aria-label={`Unit value for ${r.item}`}
                        className="w-28 text-right px-2 py-1 rounded-md text-xs font-mono tabular-nums bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
                      />
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                      {rowTotal > 0 ? formatMoney(rowTotal, 2) : '-'}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {r.amount.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {r.batches.length}
                    </td>
                    <td className="py-2.5 px-2 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteItem(r.item)}
                        className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                        aria-label={`Remove ${r.item}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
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
