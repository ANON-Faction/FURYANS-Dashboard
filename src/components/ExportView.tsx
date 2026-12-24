import { Check, Copy, Download, Lock } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SPREADSHEET_ID } from '../data/defaultData';
import { generateDashboardHtml, generateLoginHtml } from '../utils/appsScriptExporter';
import { downloadTextFile } from '../utils/formatters';

interface ExportViewProps {
  onOpenLoginPreview: () => void;
}

export function ExportView({ onOpenLoginPreview }: ExportViewProps) {
  const [selectedFile, setSelectedFile] = useState<'dashboard' | 'login'>('dashboard');
  const [copiedFile, setCopiedFile] = useState<'dashboard' | 'login' | null>(null);

  const dashboardCode = useMemo(() => generateDashboardHtml(), []);
  const loginCode = useMemo(() => generateLoginHtml(), []);
  const activeCode = selectedFile === 'dashboard' ? dashboardCode : loginCode;
  const activeFilename = selectedFile === 'dashboard' ? 'Dashboard.html' : 'login.html';

  const handleCopy = async (target: 'dashboard' | 'login') => {
    const content = target === 'dashboard' ? dashboardCode : loginCode;
    try {
      await navigator.clipboard.writeText(content);
      setCopiedFile(target);
      window.setTimeout(() => setCopiedFile(null), 2000);
    } catch {
      // Fallback copy method for restricted contexts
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
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Google Apps Script Export
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Drop-in HTML files wired directly to your existing <code className="font-mono">Code.gs</code> functions and sheet ID.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenLoginPreview}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap self-start sm:self-auto"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Preview Login Screen</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-col gap-3">
            <div>
              <div className="text-sm font-semibold font-mono text-slate-900 dark:text-slate-100">
                Dashboard.html
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Full redesigned sidebar dashboard with Overview KPIs, Quick Links, searchable Roster, History table with SVG line/bar chart, Halloween parser, UTC clock, and 18:15 auto-sync.
              </p>
            </div>
            <div className="flex items-center gap-2 mt-auto">
              <button
                type="button"
                onClick={() => handleCopy('dashboard')}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-500 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 transition-colors whitespace-nowrap"
              >
                {copiedFile === 'dashboard' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedFile === 'dashboard' ? 'Copied' : 'Copy Dashboard.html'}</span>
              </button>
              <button
                type="button"
                onClick={() => downloadTextFile('Dashboard.html', dashboardCode)}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </button>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-col gap-3">
            <div>
              <div className="text-sm font-semibold font-mono text-slate-900 dark:text-slate-100">
                login.html
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Matching password gate calling <code className="font-mono">verifyPassword()</code> against your Settings tab cell B3, with synced dark/light theme preference.
              </p>
            </div>
            <div className="flex items-center gap-2 mt-auto">
              <button
                type="button"
                onClick={() => handleCopy('login')}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-500 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 transition-colors whitespace-nowrap"
              >
                {copiedFile === 'login' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedFile === 'login' ? 'Copied' : 'Copy login.html'}</span>
              </button>
              <button
                type="button"
                onClick={() => downloadTextFile('login.html', loginCode)}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
          <div>
            <div className="font-semibold text-slate-900 dark:text-slate-100 mb-1">
              1. Open Apps Script
            </div>
            Open Extensions → Apps Script in spreadsheet{' '}
            <span className="font-mono">{SPREADSHEET_ID.slice(0, 12)}...</span>
          </div>
          <div>
            <div className="font-semibold text-slate-900 dark:text-slate-100 mb-1">
              2. Replace HTML files
            </div>
            Paste the exported code into <span className="font-mono">Dashboard.html</span> and{' '}
            <span className="font-mono">login.html</span>. Keep <span className="font-mono">Code.gs</span> unchanged.
          </div>
          <div>
            <div className="font-semibold text-slate-900 dark:text-slate-100 mb-1">
              3. Redeploy web app
            </div>
            Click Deploy → Manage deployments → Edit → New version so changes go live immediately.
          </div>
        </div>
      </section>

      {/* Source Inspector */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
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

        <pre className="max-h-[420px] overflow-auto rounded-xl bg-slate-950 text-slate-200 p-4 text-xs font-mono leading-relaxed border border-slate-800">
          <code>{activeCode}</code>
        </pre>
      </section>
    </div>
  );
}
