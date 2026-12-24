import { Moon, Sun, X } from 'lucide-react';
import { useState } from 'react';
import type { ThemeMode } from '../types';
import { FuryansLogo } from './FuryansLogo';

interface LoginPreviewModalProps {
  open: boolean;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onClose: () => void;
}

export function LoginPreviewModal({
  open,
  theme,
  onToggleTheme,
  onClose,
}: LoginPreviewModalProps) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setError('Enter any preview password to unlock.');
      return;
    }
    setError('');
    setPassword('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Login Gate Preview"
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute top-5 right-5 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
      >
        <X className="w-4 h-4" />
        <span>Close Preview</span>
      </button>

      <div className="w-full max-w-[400px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8">
        <div className="flex items-center gap-3 mb-5">
          <FuryansLogo className="w-10 h-10" />
          <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            FURYANS
          </span>
        </div>

        <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
          Enter the Control Centre password configured in your spreadsheet Settings tab (cell B3).
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="preview-pw"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-2"
            >
              Access password
            </label>
            <input
              id="preview-pw"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter any text to exit preview"
              autoFocus
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-500 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 text-sm font-semibold transition-colors"
          >
            Sign in
          </button>

          {error && (
            <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>
          )}
        </form>

        <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>Control Centre login preview</span>
          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
