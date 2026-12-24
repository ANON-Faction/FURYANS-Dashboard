import { ChevronDown, ChevronUp, Loader2, Moon, Sun } from 'lucide-react';
import { useState } from 'react';
import type { ThemeMode } from '../types';
import { FuryansLogo } from './FuryansLogo';

interface LoginScreenProps {
  apiUrl: string;
  onChangeApiUrl: (url: string) => void;
  onLogin: (password: string, url: string) => Promise<void>;
  loading: boolean;
  error: string | null;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export function LoginScreen({
  apiUrl,
  onChangeApiUrl,
  onLogin,
  loading,
  error,
  theme,
  onToggleTheme,
}: LoginScreenProps) {
  const [password, setPassword] = useState('');
  const [showEndpoint, setShowEndpoint] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim() || loading) return;
    await onLogin(password.trim(), apiUrl.trim());
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center p-6">
      <div className="w-full max-w-[440px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8">
        <div className="flex items-center gap-3 mb-5">
          <FuryansLogo className="w-10 h-10" />
          <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            FURYANS
          </span>
        </div>

        <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
          Sign in with the Control Centre password stored in your spreadsheet{' '}
          <span className="font-mono text-xs text-slate-700 dark:text-slate-300">
            Settings!B3
          </span>{' '}
          to load live Torn City data.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-2"
            >
              Access password
            </label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              autoComplete="current-password"
              autoFocus
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div>
            <button
              type="button"
              onClick={() => setShowEndpoint((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
            >
              {showEndpoint ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
              <span>Apps Script Web App URL</span>
            </button>

            {showEndpoint && (
              <div className="mt-2">
                <input
                  type="url"
                  value={apiUrl}
                  onChange={(e) => onChangeApiUrl(e.target.value)}
                  placeholder="https://script.google.com/macros/s/.../exec"
                  required
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
                <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                  Use your deployed <span className="font-mono">/exec</span> URL with{' '}
                  <span className="font-medium">Who has access: Anyone</span>.
                </p>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-500 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 text-sm font-semibold transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{loading ? 'Signing in...' : 'Sign in'}</span>
          </button>

          {error && (
            <div
              role="alert"
              className="rounded-xl p-3 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-xs text-rose-700 dark:text-rose-300 leading-relaxed"
            >
              {error}
            </div>
          )}
        </form>

        <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>Control Centre</span>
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
