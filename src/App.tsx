import { Loader2, Menu, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { HalloweenView } from './components/HalloweenView';
import { HistoryView } from './components/HistoryView';
import { LoginScreen } from './components/LoginScreen';
import { OverviewView } from './components/OverviewView';
import { RosterView } from './components/RosterView';
import { Sidebar } from './components/Sidebar';
import { StockView } from './components/StockView';
import { DEFAULT_APPS_SCRIPT_URL } from './data/defaultData';
import {
  UnauthorizedError,
  fetchAllData,
  loginWithPassword,
  logoutSession,
  saveHalloweenExchange,
  syncTornAndFetch,
} from './services/appsScriptApi';
import type {
  DailyHistoryRow,
  DashboardData,
  HalloweenPayload,
  TabId,
  ThemeMode,
} from './types';

const STORAGE_THEME_KEY = 'tornOS_theme';
const SESSION_TOKEN_KEY = 'furyans_session_token';
const STOCK_CAPACITY_KEY = 'furyans_stock_capacity_v1';
const IDLE_LOCK_MS = 30 * 60 * 1000; // Auto-lock after 30 minutes of inactivity

const API_URL =
  (import.meta.env.VITE_APPS_SCRIPT_URL as string | undefined)?.trim() ||
  DEFAULT_APPS_SCRIPT_URL;

const TAB_TITLES: Record<TabId, string> = {
  overview: 'Overview',
  stock: 'Stock',
  roster: 'Employee Roster',
  history: 'Company History',
  halloween: 'Halloween Tracker',
};

function getInitialTheme(): ThemeMode {
  try {
    return localStorage.getItem(STORAGE_THEME_KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

function getSavedSessionToken(): string {
  try {
    return sessionStorage.getItem(SESSION_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

function getSavedStockCapacity(): number {
  try {
    const raw = localStorage.getItem(STOCK_CAPACITY_KEY);
    if (!raw) return 0;
    const parsed = parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [stockCapacity, setStockCapacity] = useState<number>(getSavedStockCapacity);

  const [sessionToken, setSessionToken] = useState<string>(getSavedSessionToken);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [historyRows, setHistoryRows] = useState<DailyHistoryRow[]>([]);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [halloweenData, setHalloweenData] = useState<HalloweenPayload>({
    rows: [],
    grandTotal: 0,
  });

  const [liveCooldowns, setLiveCooldowns] = useState({
    medical: 0,
    drug: 0,
    booster: 0,
  });

  const [utcClock, setUtcClock] = useState('UTC --:--:--');
  const [syncing, setSyncing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusIsError, setStatusIsError] = useState(false);
  const hasAutoSyncedTodayRef = useRef(false);
  const idleTimerRef = useRef<number | null>(null);

  // Sync theme with <html> class and data-theme
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
    } else {
      root.classList.remove('dark');
      root.setAttribute('data-theme', 'light');
    }
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const clearLocalSession = useCallback((message?: string) => {
    setSessionToken('');
    setDashboardData(null);
    setHistoryRows([]);
    setHistoryError(null);
    setHalloweenData({ rows: [], grandTotal: 0 });
    setStatusMessage(null);
    setStatusIsError(false);
    if (message) setAuthError(message);
    try {
      sessionStorage.removeItem(SESSION_TOKEN_KEY);
    } catch {
      // ignore
    }
  }, []);

  const handleSignOut = useCallback(() => {
    const activeToken = sessionToken;
    clearLocalSession();
    if (activeToken) {
      void logoutSession(API_URL, activeToken);
    }
  }, [sessionToken, clearLocalSession]);

  // Auto-lock session after 30 minutes of inactivity
  useEffect(() => {
    if (!sessionToken || !dashboardData) return;

    const resetIdleTimer = () => {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
      }
      idleTimerRef.current = window.setTimeout(() => {
        handleSignOut();
      }, IDLE_LOCK_MS);
    };

    const events = ['pointerdown', 'keydown', 'mousemove', 'scroll'];
    events.forEach((ev) => window.addEventListener(ev, resetIdleTimer, { passive: true }));
    resetIdleTimer();

    return () => {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
      }
      events.forEach((ev) => window.removeEventListener(ev, resetIdleTimer));
    };
  }, [sessionToken, dashboardData, handleSignOut]);

  const handleUpdateStockCapacity = useCallback((capacity: number) => {
    const normalized = Number.isFinite(capacity) && capacity > 0 ? Math.round(capacity) : 0;
    setStockCapacity(normalized);
    try {
      if (normalized > 0) {
        localStorage.setItem(STOCK_CAPACITY_KEY, String(normalized));
      } else {
        localStorage.removeItem(STOCK_CAPACITY_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const applyDashboardData = useCallback((d: DashboardData) => {
    setDashboardData(d);
    setLiveCooldowns({
      medical: d.cdMedical || 0,
      drug: d.cdDrug || 0,
      booster: d.cdBooster || 0,
    });
    if (d.compStockCapacity && d.compStockCapacity > 0) {
      setStockCapacity((prev) => {
        if (prev > 0) return prev;
        try {
          localStorage.setItem(STOCK_CAPACITY_KEY, String(d.compStockCapacity));
        } catch {
          // ignore storage errors
        }
        return d.compStockCapacity ?? 0;
      });
    }
  }, []);

  const loadData = useCallback(
    async (token: string) => {
      const result = await fetchAllData(API_URL, token);
      applyDashboardData(result.dashboard);
      setHistoryRows(result.historyRows);
      setHistoryError(result.historyError);
      setHalloweenData(result.halloween);
    },
    [applyDashboardData]
  );

  // Restore session on reload if an unexpired opaque token exists
  useEffect(() => {
    if (!sessionToken || dashboardData) return;
    let cancelled = false;
    setAuthLoading(true);
    setAuthError(null);

    loadData(sessionToken)
      .catch((err) => {
        if (cancelled) return;
        clearLocalSession(
          err instanceof Error ? err.message : 'Session expired. Please sign in again.'
        );
      })
      .finally(() => {
        if (!cancelled) setAuthLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [sessionToken, dashboardData, loadData, clearLocalSession]);

  // Live UTC clock, cooldown ticker, and 18:15 UTC post-archive auto-refresh
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const h = now.getUTCHours();
      const m = now.getUTCMinutes();
      const s = now.getUTCSeconds();
      setUtcClock(
        `UTC ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
      );

      setLiveCooldowns((prev) => ({
        medical: Math.max(0, prev.medical - 1),
        drug: Math.max(0, prev.drug - 1),
        booster: Math.max(0, prev.booster - 1),
      }));

      if (h === 18 && m === 15 && !hasAutoSyncedTodayRef.current && sessionToken && dashboardData) {
        hasAutoSyncedTodayRef.current = true;
        loadData(sessionToken).catch((err) => {
          if (err instanceof UnauthorizedError) {
            clearLocalSession(err.message);
          }
        });
      }
      if (h === 0 && m === 0) {
        hasAutoSyncedTodayRef.current = false;
      }
    };

    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [sessionToken, dashboardData, loadData, clearLocalSession]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleLogin = async (password: string) => {
    setAuthLoading(true);
    setAuthError(null);

    try {
      const { token } = await loginWithPassword(API_URL, password);
      await loadData(token);
      setSessionToken(token);
      try {
        sessionStorage.setItem(SESSION_TOKEN_KEY, token);
      } catch {
        // ignore storage errors
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSyncApi = async () => {
    if (!sessionToken || syncing) return;
    setSyncing(true);
    setStatusIsError(false);
    setStatusMessage('Syncing...');

    try {
      const result = await syncTornAndFetch(API_URL, sessionToken);
      applyDashboardData(result.dashboard);
      setHistoryRows(result.historyRows);
      setHistoryError(result.historyError);
      setStatusMessage('Synced');
      window.setTimeout(() => setStatusMessage(null), 3000);
    } catch (err) {
      if (err instanceof UnauthorizedError) {
        clearLocalSession(err.message);
        return;
      }
      setStatusIsError(true);
      setStatusMessage(err instanceof Error ? err.message : 'Sync failed.');
    } finally {
      setSyncing(false);
    }
  };

  const handleSaveHalloween = async (rawInput: string): Promise<number> => {
    try {
      const res = await saveHalloweenExchange(API_URL, sessionToken, rawInput);
      setHalloweenData(res.halloween);
      return res.count;
    } catch (err) {
      if (err instanceof UnauthorizedError) {
        clearLocalSession(err.message);
      }
      throw err;
    }
  };

  if (!sessionToken || !dashboardData) {
    if (sessionToken && authLoading) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center p-6">
          <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
            <Loader2 className="w-4 h-4 animate-spin text-sky-500" />
            <span>Loading dashboard...</span>
          </div>
        </div>
      );
    }

    return (
      <LoginScreen
        onLogin={handleLogin}
        loading={authLoading}
        error={authError}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />
    );
  }

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onSignOut={handleSignOut}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-20 h-16 px-4 sm:px-6 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-1 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm whitespace-nowrap truncate">
              <span className="text-slate-500 dark:text-slate-400">FURYANS</span>
              <span className="text-slate-300 dark:text-slate-600">/</span>
              <h1 className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                {TAB_TITLES[activeTab]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden md:inline text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
              {utcClock}
            </span>
            <span
              className={`hidden sm:inline text-xs whitespace-nowrap ${
                statusIsError
                  ? 'text-rose-600 dark:text-rose-400 font-medium'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {statusMessage || `Last sync ${dashboardData.lastSync}`}
            </span>
            <button
              type="button"
              onClick={handleSyncApi}
              disabled={syncing}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-500 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? 'Syncing...' : 'Sync API'}</span>
            </button>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 py-6">
          {statusIsError && statusMessage && (
            <div className="mb-5 rounded-xl p-3 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-xs text-rose-700 dark:text-rose-300">
              {statusMessage}
            </div>
          )}

          {activeTab === 'overview' && (
            <OverviewView
              data={dashboardData}
              historyRows={historyRows}
              stockCapacity={stockCapacity}
              liveCooldowns={liveCooldowns}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'stock' && (
            <StockView
              data={dashboardData}
              historyRows={historyRows}
              stockCapacity={stockCapacity}
              onUpdateCapacity={handleUpdateStockCapacity}
              theme={theme}
            />
          )}

          {activeTab === 'roster' && <RosterView roster={dashboardData.roster} />}

          {activeTab === 'history' && (
            <HistoryView rows={historyRows} error={historyError} theme={theme} />
          )}

          {activeTab === 'halloween' && (
            <HalloweenView
              data={halloweenData}
              onSaveExchange={handleSaveHalloween}
            />
          )}
        </main>
      </div>
    </div>
  );
}
