import { Menu, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ExportView } from './components/ExportView';
import { HalloweenView } from './components/HalloweenView';
import { HistoryView } from './components/HistoryView';
import { LoginPreviewModal } from './components/LoginPreviewModal';
import { OverviewView } from './components/OverviewView';
import { RosterView } from './components/RosterView';
import { Sidebar } from './components/Sidebar';
import {
  PREVIEW_DASHBOARD_DATA,
  PREVIEW_HALLOWEEN_ROWS,
  PREVIEW_HISTORY_ROWS,
} from './data/defaultData';
import type {
  DailyHistoryRow,
  DashboardData,
  HalloweenItemRow,
  TabId,
  ThemeMode,
} from './types';

const STORAGE_HISTORY_KEY = 'furyans_history_rows_v1';
const STORAGE_HALLOWEEN_KEY = 'furyans_halloween_rows_v1';
const STORAGE_THEME_KEY = 'tornOS_theme';

const TAB_TITLES: Record<TabId, string> = {
  overview: 'Overview',
  roster: 'Employee Roster',
  history: 'Company History',
  halloween: 'Halloween Tracker',
  export: 'Apps Script Export',
};

function loadSavedHistory(): DailyHistoryRow[] {
  try {
    const raw = localStorage.getItem(STORAGE_HISTORY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return PREVIEW_HISTORY_ROWS;
}

function loadSavedHalloween(): HalloweenItemRow[] {
  try {
    const raw = localStorage.getItem(STORAGE_HALLOWEEN_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return PREVIEW_HALLOWEEN_ROWS;
}

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(STORAGE_THEME_KEY);
    return saved === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loginPreviewOpen, setLoginPreviewOpen] = useState(false);

  const [dashboardData, setDashboardData] = useState<DashboardData>(PREVIEW_DASHBOARD_DATA);
  const [historyRows, setHistoryRows] = useState<DailyHistoryRow[]>(loadSavedHistory);
  const [halloweenRows, setHalloweenRows] = useState<HalloweenItemRow[]>(loadSavedHalloween);

  const [liveCooldowns, setLiveCooldowns] = useState({
    medical: PREVIEW_DASHBOARD_DATA.cdMedical,
    drug: PREVIEW_DASHBOARD_DATA.cdDrug,
    booster: PREVIEW_DASHBOARD_DATA.cdBooster,
  });

  const [utcClock, setUtcClock] = useState('UTC --:--:--');
  const [syncing, setSyncing] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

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

  // Persist history & Halloween rows locally
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(historyRows));
    } catch {
      // ignore storage errors
    }
  }, [historyRows]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HALLOWEEN_KEY, JSON.stringify(halloweenRows));
    } catch {
      // ignore storage errors
    }
  }, [halloweenRows]);

  // Live UTC clock + cooldown ticker
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const h = String(now.getUTCHours()).padStart(2, '0');
      const m = String(now.getUTCMinutes()).padStart(2, '0');
      const s = String(now.getUTCSeconds()).padStart(2, '0');
      setUtcClock(`UTC ${h}:${m}:${s}`);

      setLiveCooldowns((prev) => ({
        medical: Math.max(0, prev.medical - 1),
        drug: Math.max(0, prev.drug - 1),
        booster: Math.max(0, prev.booster - 1),
      }));
    };

    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleSyncPreview = () => {
    setSyncing(true);
    setSyncNotice(null);
    window.setTimeout(() => {
      const now = new Date();
      const month = now.toLocaleString('en-US', { month: 'short' });
      const day = String(now.getDate()).padStart(2, '0');
      const time = now.toTimeString().slice(0, 8);
      setDashboardData((prev) => ({
        ...prev,
        lastSync: `${month} ${day}, ${time}`,
      }));
      setSyncing(false);
      setSyncNotice('Preview refreshed');
      window.setTimeout(() => setSyncNotice(null), 2400);
    }, 350);
  };

  const handleAddDailyRow = (row: DailyHistoryRow) => {
    setHistoryRows((prev) => [...prev, row]);
    setDashboardData((prev) => ({
      ...prev,
      compIncome: row.income,
      compWages: row.wages,
      compAdvert: row.advert,
      compProfit: row.profit,
      compStockSold: row.stockSold,
      compStockRemaining: row.stockRemaining,
    }));
  };

  const handleSaveHalloween = (parsedItems: Record<string, number>) => {
    setHalloweenRows((prev) => {
      const next = [...prev];
      for (const [name, qty] of Object.entries(parsedItems)) {
        const idx = next.findIndex((r) => r.item.toLowerCase() === name.toLowerCase());
        if (idx >= 0) {
          const existing = next[idx];
          next[idx] = {
            ...existing,
            amount: existing.amount + qty,
            batches: [...existing.batches, qty],
          };
        } else {
          next.push({
            item: name,
            value: 0,
            amount: qty,
            batches: [qty],
          });
        }
      }
      return next;
    });
  };

  const handleUpdateHalloweenValue = (itemName: string, newValue: number) => {
    setHalloweenRows((prev) =>
      prev.map((r) => (r.item === itemName ? { ...r, value: newValue } : r))
    );
  };

  const handleDeleteHalloweenItem = (itemName: string) => {
    setHalloweenRows((prev) => prev.filter((r) => r.item !== itemName));
  };

  const handleResetHalloween = () => {
    setHalloweenRows(PREVIEW_HALLOWEEN_ROWS);
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenLoginPreview={() => setLoginPreviewOpen(true)}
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
            <span className="hidden sm:inline text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
              {syncNotice ? syncNotice : `Last sync ${dashboardData.lastSync}`}
            </span>
            <button
              type="button"
              onClick={handleSyncPreview}
              disabled={syncing}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-500 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? 'Syncing...' : 'Sync Data'}</span>
            </button>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 py-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>
              Interactive design preview using sample Torn records · Use{' '}
              <button
                type="button"
                onClick={() => setActiveTab('export')}
                className="font-medium text-sky-600 dark:text-sky-400 hover:underline"
              >
                Apps Script Export
              </button>{' '}
              to deploy this exact design to your Google Sheet.
            </span>
            <span className="font-mono tabular-nums">Daily archive sync scheduled 18:10 UTC</span>
          </div>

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
            <HistoryView
              rows={historyRows}
              theme={theme}
              onAddDailyRow={handleAddDailyRow}
            />
          )}

          {activeTab === 'halloween' && (
            <HalloweenView
              rows={halloweenRows}
              onSaveExchange={handleSaveHalloween}
              onUpdateItemValue={handleUpdateHalloweenValue}
              onDeleteItem={handleDeleteHalloweenItem}
              onResetAll={handleResetHalloween}
            />
          )}

          {activeTab === 'export' && (
            <ExportView onOpenLoginPreview={() => setLoginPreviewOpen(true)} />
          )}
        </main>
      </div>

      <LoginPreviewModal
        open={loginPreviewOpen}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onClose={() => setLoginPreviewOpen(false)}
      />
    </div>
  );
}
