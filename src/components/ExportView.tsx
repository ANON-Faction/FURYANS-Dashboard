import { Check, Copy, Download, RefreshCw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SPREADSHEET_ID } from '../data/defaultData';
import { generateDashboardHtml, generateLoginHtml } from '../utils/appsScriptExporter';
import { downloadTextFile } from '../utils/formatters';

interface ExportViewProps {
  apiUrl: string;
  onSaveApiUrl: (url: string) => void;
  onReloadFromSheet: () => void;
}

export function ExportView({
  apiUrl,
  onSaveApiUrl,
  onReloadFromSheet,
}: ExportViewProps) {
  const [draftUrl, setDraftUrl] = useState(apiUrl);
  const [savedNotice, setSavedNotice] = useState(false);
  const [selectedFile, setSelectedFile] = useState<'dashboard' | 'login'>('dashboard');
  const [copiedFile, setCopiedFile] = useState<'dashboard' | 'login' | null>(null);

  const dashboardCode = useMemo(() => generateDashboardHtml(), []);
  const loginCode = useMemo(() => generateLoginHtml(), []);
  const activeCode = selectedFile === 'dashboard' ? dashboardCode : loginCode;
  const activeFilename = selectedFile === 'dashboard' ? 'Dashboard.html' : 'login.html';

  const handleSaveUrl = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveApiUrl(draftUrl.trim());
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleCopy = async (target: 'dashboard' | 'login') => {
    const content = target === 'dashboard' ? dashboardCode : loginCode;
    try {
      await navigator.clipboard.writeText(content);
      setCopiedFile(target);
      window.setTimeout(() => setCopiedFile(null), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = content;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedFile(target);
      window.setTimeout(() => setCopiedFile(null), 2000);
    }
  };

  return (
    <div className="space-y-5">
      {/* Live Endpoint Connection */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Live Apps Script Connection
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Connected spreadsheet: <span className="font-mono">{SPREADSHEET_ID}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onReloadFromSheet}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap self-start sm:self-auto"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reload Sheet Data</span>
          </button>
        </div>

        <form onSubmit={handleSaveUrl} className="space-y-3">
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Deployed Web App URL (<span className="font-mono">/exec</span>)
            <input
              type="url"
              required
              value={draftUrl}
              onChange={(e) => setDraftUrl(e.target.value)}
              className="mt-1.5 w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </label>
          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-500 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 transition-colors"
            >
              Save Endpoint URL
            </button>
            {savedNotice && (
              <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                Endpoint saved
              </span>
            )}
          </div>
        </form>
      </section>

      {/* Optional Standalone HTML Export */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
        <div className="pb-4 mb-5 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Standalone Apps Script HTML Export
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Optional single-file HTML templates if you ever want to host directly inside Google Apps Script.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
            <span className="text-sm font-semibold font-mono text-slate-900 dark:text-slate-100">
              Dashboard.html
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopy('dashboard')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {copiedFile === 'dashboard' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedFile === 'dashboard' ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                type="button"
                onClick={() => downloadTextFile('Dashboard.html', dashboardCode)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </button>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
            <span className="text-sm font-semibold font-mono text-slate-900 dark:text-slate-100">
              login.html
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopy('login')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {copiedFile === 'login' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedFile === 'login' ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                type="button"
                onClick={() => downloadTextFile('login.html', loginCode)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80">
            <button
              type="button"
              onClick={() => setSelectedFile('dashboard')}
              className={`px-3 py-1.5 rounded-md text-xs font-mono font-medium whitespace-nowrap ${
                selectedFile === 'dashboard'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Dashboard.html
            </button>
            <button
              type="button"
              onClick={() => setSelectedFile('login')}
              className={`px-3 py-1.5 rounded-md text-xs font-mono font-medium whitespace-nowrap ${
                selectedFile === 'login'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              login.html
            </button>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {activeFilename} · {activeCode.split('\n').length} lines
          </span>
        </div>

        <pre className="max-h-[360px] overflow-auto rounded-xl bg-slate-950 text-slate-200 p-4 text-xs font-mono leading-relaxed border border-slate-800">
          <code>{activeCode}</code>
        </pre>
      </section>
    </div>
  );
}
