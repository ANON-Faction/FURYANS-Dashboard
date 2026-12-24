import { Loader2, Menu, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ExportView } from './components/ExportView';
import { HalloweenView } from './components/HalloweenView';
import { HistoryView } from './components/HistoryView';
import { LoginScreen } from './components/LoginScreen';
import { OverviewView } from './components/OverviewView';
import { RosterView } from './components/RosterView';
import { Sidebar } from './components/Sidebar';
import { DEFAULT_APPS_SCRIPT_URL } from './data/defaultData';
import {
  fetchAllData,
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
const STORAGE_API_URL_KEY = 'furyans_apps_script_url';
const SESSION_PW_KEY = 'furyans_session_pw';

const TAB_TITLES: Record<TabId, string> = {
  overview: 'Overview',
  roster: 'Employee Roster',
  history: 'Company History',
  halloween: 'Halloween Tracker',
  export: 'Connection',
};

function getInitialTheme(): ThemeMode {
  try {
    return localStorage.getItem(STORAGE_THEME_KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

function getInitialApiUrl(): string {
  try {
    const saved = localStorage.getItem(STORAGE_API_URL_KEY);
    if (saved && saved.trim()) return saved.trim();
  } catch {
    // ignore storage errors
  }
  return DEFAULT_APPS_SCRIPT_URL;
}

function getSavedSessionPassword(): string {
  try {
    return sessionStorage.getItem(SESSION_PW_KEY) || '';
  } catch {
    return '';
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [apiUrl, setApiUrl] = useState<string>(getInitialApiUrl);
  const [sessionPassword, setSessionPassword] = useState<string>(getSavedSessionPassword);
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

  const applyDashboardData = useCallback((d: DashboardData) => {
    setDashboardData(d);
    setLiveCooldowns({
      medical: d.cdMedical || 0,
      drug: d.cdDrug || 0,
      booster: d.cdBooster || 0,
    });
  }, []);

  const loadFromSheet = useCallback(
    async (pw: string, url: string) => {
      const result = await fetchAllData(url, pw);
      applyDashboardData(result.dashboard);
      setHistoryRows(result.historyRows);
      setHistoryError(result.historyError);
      setHalloweenData(result.halloween);
    },
    [applyDashboardData]
  );

  // Restore session on reload if password is still in sessionStorage
  useEffect(() => {
    if (!sessionPassword || dashboardData) return;
    let cancelled = false;
    setAuthLoading(true);
    setAuthError(null);

    loadFromSheet(sessionPassword, apiUrl)
      .catch((err) => {
        if (cancelled) return;
        setSessionPassword('');
        try {
          sessionStorage.removeItem(SESSION_PW_KEY);
        } catch {
          // ignore
        }
        setAuthError(err instanceof Error ? err.message : 'Unable to reconnect.');
      })
      .finally(() => {
        if (!cancelled) setAuthLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [sessionPassword, dashboardData, apiUrl, loadFromSheet]);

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

      if (h === 18 && m === 15 && !hasAutoSyncedTodayRef.current && sessionPassword && dashboardData) {
        hasAutoSyncedTodayRef.current = true;
        loadFromSheet(sessionPassword, apiUrl).catch(() => {
          // silent background retry skipped on error
        });
      }
      if (h === 0 && m === 0) {
        hasAutoSyncedTodayRef.current = false;
      }
    };

    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [sessionPassword, dashboardData, apiUrl, loadFromSheet]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleChangeApiUrl = (nextUrl: string) => {
    setApiUrl(nextUrl);
    try {
      localStorage.setItem(STORAGE_API_URL_KEY, nextUrl);
    } catch {
      // ignore storage errors
    }
  };

  const handleLogin = async (password: string, url: string) => {
    setAuthLoading(true);
    setAuthError(null);
    handleChangeApiUrl(url);

    try {
      await loadFromSheet(password, url);
      setSessionPassword(password);
      try {
        sessionStorage.setItem(SESSION_PW_KEY, password);
      } catch {
        // ignore storage errors
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = () => {
    setSessionPassword('');
    setDashboardData(null);
    setHistoryRows([]);
    setHistoryError(null);
    setHalloweenData({ rows: [], grandTotal: 0 });
    setStatusMessage(null);
    try {
      sessionStorage.removeItem(SESSION_PW_KEY);
    } catch {
      // ignore
    }
  };

  const handleSyncApi = async () => {
    if (!sessionPassword || syncing) return;
    setSyncing(true);
    setStatusIsError(false);
    setStatusMessage('Syncing Torn API...');

    try {
      const result = await syncTornAndFetch(apiUrl, sessionPassword);
      applyDashboardData(result.dashboard);
      setHistoryRows(result.historyRows);
      setHistoryError(result.historyError);
      setStatusMessage('Synced live data');
      window.setTimeout(() => setStatusMessage(null), 3000);
    } catch (err) {
      setStatusIsError(true);
      setStatusMessage(err instanceof Error ? err.message : 'Sync failed.');
    } finally {
      setSyncing(false);
    }
  };

  const handleReloadFromSheet = async () => {
    if (!sessionPassword || syncing) return;
    setSyncing(true);
    setStatusIsError(false);
    setStatusMessage('Reloading sheet...');

    try {
      await loadFromSheet(sessionPassword, apiUrl);
      setStatusMessage('Sheet reloaded');
      window.setTimeout(() => setStatusMessage(null), 2500);
    } catch (err) {
      setStatusIsError(true);
      setStatusMessage(err instanceof Error ? err.message : 'Reload failed.');
    } finally {
      setSyncing(false);
    }
  };

  const handleSaveHalloween = async (rawInput: string): Promise<number> => {
    const res = await saveHalloweenExchange(apiUrl, sessionPassword, rawInput);
    setHalloweenData(res.halloween);
    return res.count;
  };

  // Show real login screen when not authenticated
  if (!sessionPassword || !dashboardData) {
    if (sessionPassword && authLoading) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center p-6">
          <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
            <Loader2 className="w-4 h-4 animate-spin text-sky-500" />
            <span>Loading live data from Google Sheets...</span>
          </div>
        </div>
      );
    }

    return (
      <LoginScreen
        apiUrl={apiUrl}
        onChangeApiUrl={handleChangeApiUrl}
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
              liveCooldowns={liveCooldowns}
              onNavigate={setActiveTab}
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

          {activeTab === 'export' && (
            <ExportView
              apiUrl={apiUrl}
              onSaveApiUrl={handleChangeApiUrl}
              onReloadFromSheet={handleReloadFromSheet}
            />
          )}
        </main>
      </div>
    </div>
  );
}
