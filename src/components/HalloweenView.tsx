import { Download, Loader2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { HalloweenPayload } from '../types';
import { downloadTextFile, formatMoney } from '../utils/formatters';

interface HalloweenViewProps {
  data: HalloweenPayload;
  onSaveExchange: (rawInput: string) => Promise<number>;
}

export function HalloweenView({ data, onSaveExchange }: HalloweenViewProps) {
  const [pasteInput, setPasteInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; isError: boolean } | null>(null);

  const totalItemsCount = useMemo(
    () => data.rows.reduce((acc, r) => acc + r.amount, 0),
    [data.rows]
  );

  const handleSave = async () => {
    if (!pasteInput.trim()) {
      setFeedback({ text: 'Paste Torn exchange text before saving.', isError: true });
      return;
    }

    setSaving(true);
    setFeedback(null);
    try {
      const count = await onSaveExchange(pasteInput.trim());
      setPasteInput('');
      setFeedback({
        text: `Saved ${count} item ${count === 1 ? 'type' : 'types'} to your Google Sheet.`,
        isError: false,
      });
    } catch (err) {
      setFeedback({
        text: err instanceof Error ? err.message : 'Unable to save Halloween data.',
        isError: true,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleExportCsv = () => {
    const header = 'Item,Value,Total,Amount\n';
    const body = data.rows
      .map((r) => `"${r.item.replace(/"/g, '""')}",${r.value},${r.total},${r.amount}`)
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
            {data.rows.length} unique items · {totalItemsCount.toLocaleString()} total units recorded in sheet
          </p>
        </div>
        <div className="text-right">
          <div className="text-xs text-slate-500 dark:text-slate-400">Grand Total Value</div>
          <div className="text-xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
            {formatMoney(data.grandTotal, 2)}
          </div>
        </div>
      </div>

      {/* Paste Exchange Input */}
      <div className="space-y-3">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Paste your Torn treat exchange message to append a new Amount column in your{' '}
          <span className="font-mono text-xs text-slate-900 dark:text-slate-200">Halloween</span> sheet tab:
        </p>
        <textarea
          rows={4}
          value={pasteInput}
          onChange={(e) => setPasteInput(e.target.value)}
          placeholder="You exchanged your 177 treats and received 10x Bag of Candy Kisses, 9 x Bag of Tootsie Rolls..."
          className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3.5 text-sm font-mono text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-sky-600 hover:bg-sky-500 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 transition-colors disabled:opacity-60 whitespace-nowrap"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{saving ? 'Saving to sheet...' : 'Save Items'}</span>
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

          {data.rows.length > 0 && (
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          )}
        </div>
      </div>

      {/* Summary Table */}
      <div className="overflow-x-auto pt-2 border-t border-slate-200 dark:border-slate-800">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-500 dark:text-slate-400">
              <th className="py-2.5 px-3 text-left whitespace-nowrap">Item</th>
              <th className="py-2.5 px-3 text-right whitespace-nowrap">Value</th>
              <th className="py-2.5 px-3 text-right whitespace-nowrap">Total</th>
              <th className="py-2.5 px-3 text-right whitespace-nowrap">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {data.rows.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-10 px-3 text-center text-sm text-slate-500 dark:text-slate-400">
                  No Halloween exchange items found in your Google Sheet yet.
                </td>
              </tr>
            ) : (
              data.rows.map((r) => (
                <tr
                  key={r.item}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {r.item}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                    {r.value === 0 ? '-' : formatMoney(r.value, 2)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                    {r.total === 0 ? '-' : formatMoney(r.total, 2)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {r.amount.toLocaleString()}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
