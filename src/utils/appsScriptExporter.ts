import { QUICK_LINK_GROUPS } from '../data/defaultData';

export function generateLoginHtml(): string {
  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <base target="_top">
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>FURYANS Control Centre</title>
  <link rel="icon" type="image/gif" href="https://i.postimg.cc/J0cZcfxH/compressed-500k-200x275-(1).gif">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    :root[data-theme="dark"] {
      --bg-main: #020617;
      --bg-card: #0f172a;
      --bg-input: #0b1120;
      --border: #1e293b;
      --text: #f1f5f9;
      --muted: #94a3b8;
      --accent: #38bdf8;
      --accent-hover: #0ea5e9;
      --accent-ink: #020617;
      --danger: #f87171;
    }
    :root[data-theme="light"] {
      --bg-main: #f8fafc;
      --bg-card: #ffffff;
      --bg-input: #f1f5f9;
      --border: #e2e8f0;
      --text: #0f172a;
      --muted: #64748b;
      --accent: #0284c7;
      --accent-hover: #0369a1;
      --accent-ink: #ffffff;
      --danger: #dc2626;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      background: var(--bg-main);
      color: var(--text);
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
    }
    .panel {
      width: 100%;
      max-width: 400px;
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 36px 32px;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 24px;
    }
    .mark {
      width: 38px;
      height: 38px;
      border-radius: 10px;
      background: var(--bg-input);
      border: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--accent);
    }
    h1 {
      margin: 0;
      font-size: 19px;
      font-weight: 700;
      letter-spacing: -0.02em;
    }
    .subtitle {
      margin: 0 0 24px;
      font-size: 14px;
      color: var(--muted);
      line-height: 1.5;
    }
    label {
      display: block;
      font-size: 13px;
      font-weight: 500;
      margin-bottom: 8px;
      color: var(--muted);
    }
    input[type="password"] {
      width: 100%;
      padding: 12px 14px;
      border-radius: 10px;
      border: 1px solid var(--border);
      background: var(--bg-input);
      color: var(--text);
      font-family: 'JetBrains Mono', monospace;
      font-size: 14px;
      outline: none;
      transition: border-color 0.15s ease;
    }
    input[type="password"]:focus {
      border-color: var(--accent);
    }
    button {
      margin-top: 18px;
      width: 100%;
      padding: 12px 18px;
      border-radius: 10px;
      border: none;
      background: var(--accent);
      color: var(--accent-ink);
      font-family: inherit;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.15s ease;
    }
    button:hover { background: var(--accent-hover); }
    button:disabled { opacity: 0.6; cursor: not-allowed; }
    .error {
      margin-top: 14px;
      font-size: 13px;
      color: var(--danger);
      min-height: 18px;
    }
    .foot {
      margin-top: 22px;
      padding-top: 18px;
      border-top: 1px solid var(--border);
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 12px;
      color: var(--muted);
    }
    .theme-btn {
      margin: 0;
      width: auto;
      padding: 6px 12px;
      border-radius: 8px;
      background: var(--bg-input);
      color: var(--text);
      border: 1px solid var(--border);
      font-size: 12px;
      font-weight: 500;
    }
    .theme-btn:hover { background: var(--border); }
  </style>
</head>
<body>
  <div class="panel" id="loginPanel">
    <div class="brand">
      <div class="mark">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3z"/>
          <path d="M9 12h6"/>
          <path d="M9 8h6"/>
          <path d="M9 16v-8"/>
        </svg>
      </div>
      <h1>FURYANS</h1>
    </div>
    <p class="subtitle">Enter the Control Centre password configured in your spreadsheet Settings tab (cell B3).</p>
    <form onsubmit="handleLogin(event)">
      <label for="passwordInput">Access password</label>
      <input id="passwordInput" type="password" placeholder="Enter password" autocomplete="current-password" required />
      <button type="submit" id="submitBtn">Sign in</button>
      <div class="error" id="errorMsg"></div>
    </form>
    <div class="foot">
      <span>Control Centre</span>
      <button type="button" class="theme-btn" id="themeBtn" onclick="toggleTheme()">Light mode</button>
    </div>
  </div>

  <script>
    (function initTheme() {
      var saved = localStorage.getItem('tornOS_theme') || 'dark';
      document.documentElement.setAttribute('data-theme', saved);
      document.getElementById('themeBtn').textContent = saved === 'dark' ? 'Light mode' : 'Dark mode';
    })();

    function toggleTheme() {
      var cur = document.documentElement.getAttribute('data-theme');
      var next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('tornOS_theme', next);
      document.getElementById('themeBtn').textContent = next === 'dark' ? 'Light mode' : 'Dark mode';
    }

    function handleLogin(e) {
      e.preventDefault();
      var pw = document.getElementById('passwordInput').value;
      var btn = document.getElementById('submitBtn');
      var err = document.getElementById('errorMsg');
      err.textContent = '';
      btn.disabled = true;
      btn.textContent = 'Verifying...';

      google.script.run
        .withSuccessHandler(function(html) {
          document.open();
          document.write(html);
          document.close();
        })
        .withFailureHandler(function(error) {
          err.textContent = error && error.message ? error.message : 'Incorrect password.';
          btn.disabled = false;
          btn.textContent = 'Sign in';
        })
        .verifyPassword(pw);
    }
  </script>
</body>
</html>`;
}

export function generateDashboardHtml(): string {
  const quickLinksMarkup = QUICK_LINK_GROUPS.map(
    (g) => `
      <div class="ql-group">
        <div class="ql-title">${g.title}</div>
        <div class="ql-actions">
          <a href="${g.backendUrl}" target="_blank" rel="noopener noreferrer" class="ql-btn">Sheet</a>
          <a href="${g.websiteUrl}" target="_blank" rel="noopener noreferrer" class="ql-btn">Website</a>
        </div>
      </div>`
  ).join('\n');

  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <base target="_top">
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>FURYANS Control Centre</title>
  <link rel="icon" type="image/gif" href="https://i.postimg.cc/J0cZcfxH/compressed-500k-200x275-(1).gif">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    :root[data-theme="dark"] {
      --bg-canvas: #020617;
      --bg-surface: #0f172a;
      --bg-subtle: #111c32;
      --bg-hover: #1e293b;
      --border: #1e293b;
      --border-strong: #334155;
      --text: #f1f5f9;
      --muted: #94a3b8;
      --accent: #38bdf8;
      --accent-hover: #0ea5e9;
      --accent-ink: #020617;
      --green: #34d399;
      --red: #f87171;
      --amber: #fbbf24;
      --blue: #60a5fa;
      --violet: #a78bfa;
      --danger-bg: rgba(239, 68, 68, 0.08);
      --bar-track: #1e293b;
      --grid-line: #1e293b;
    }
    :root[data-theme="light"] {
      --bg-canvas: #f8fafc;
      --bg-surface: #ffffff;
      --bg-subtle: #f1f5f9;
      --bg-hover: #e2e8f0;
      --border: #e2e8f0;
      --border-strong: #cbd5e1;
      --text: #0f172a;
      --muted: #64748b;
      --accent: #0284c7;
      --accent-hover: #0369a1;
      --accent-ink: #ffffff;
      --green: #059669;
      --red: #dc2626;
      --amber: #d97706;
      --blue: #2563eb;
      --violet: #7c3aed;
      --danger-bg: rgba(220, 38, 38, 0.06);
      --bar-track: #e2e8f0;
      --grid-line: #e2e8f0;
    }

    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: var(--bg-canvas);
      color: var(--text);
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      font-size: 14px;
      line-height: 1.5;
      overflow-x: hidden;
    }
    .mono { font-family: 'JetBrains Mono', ui-monospace, monospace; font-variant-numeric: tabular-nums; }
    .num { font-variant-numeric: tabular-nums; }

    .layout { display: flex; min-height: 100vh; }

    /* Sidebar */
    .sidebar {
      width: 248px;
      flex-shrink: 0;
      background: var(--bg-surface);
      border-right: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      position: sticky;
      top: 0;
      height: 100vh;
    }
    .brand {
      height: 64px;
      padding: 0 20px;
      display: flex;
      align-items: center;
      gap: 10px;
      border-bottom: 1px solid var(--border);
      font-size: 17px;
      font-weight: 700;
      letter-spacing: -0.02em;
    }
    .brand-icon {
      width: 30px;
      height: 30px;
      border-radius: 8px;
      background: var(--bg-subtle);
      border: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--accent);
    }
    .nav {
      flex: 1;
      padding: 16px 12px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .nav-btn {
      width: 100%;
      text-align: left;
      padding: 10px 12px;
      border-radius: 8px;
      border: none;
      background: transparent;
      color: var(--muted);
      font-family: inherit;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      white-space: nowrap;
      transition: background 0.15s, color 0.15s;
    }
    .nav-btn:hover { background: var(--bg-subtle); color: var(--text); }
    .nav-btn.active { background: var(--bg-subtle); color: var(--accent); font-weight: 600; }
    .sidebar-foot {
      padding: 14px 12px;
      border-top: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .theme-btn {
      width: 100%;
      padding: 9px 12px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: var(--bg-subtle);
      color: var(--text);
      font-family: inherit;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      text-align: center;
    }
    .theme-btn:hover { background: var(--bg-hover); }

    /* Main Column */
    .main { flex: 1; min-width: 0; display: flex; flex-direction: column; }
    .topbar {
      height: 64px;
      background: var(--bg-surface);
      border-bottom: 1px solid var(--border);
      padding: 0 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      position: sticky;
      top: 0;
      z-index: 20;
    }
    .breadcrumb {
      font-size: 14px;
      color: var(--muted);
      white-space: nowrap;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .breadcrumb b { color: var(--text); font-weight: 600; }
    .top-actions { display: flex; align-items: center; gap: 16px; flex-shrink: 0; }
    .meta-inline {
      font-size: 12px;
      color: var(--muted);
      white-space: nowrap;
    }
    .btn-primary {
      background: var(--accent);
      color: var(--accent-ink);
      border: none;
      padding: 8px 16px;
      border-radius: 8px;
      font-family: inherit;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      transition: background 0.15s;
    }
    .btn-primary:hover { background: var(--accent-hover); }
    .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
    .mobile-menu-btn {
      display: none;
      background: transparent;
      border: 1px solid var(--border);
      color: var(--text);
      padding: 6px 10px;
      border-radius: 8px;
      cursor: pointer;
      font-size: 13px;
    }

    .content { padding: 24px; max-width: 1320px; width: 100%; margin: 0 auto; }

    /* KPI Strip */
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 16px;
      margin-bottom: 20px;
    }
    .kpi {
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 18px 20px;
    }
    .kpi-label { font-size: 12px; color: var(--muted); font-weight: 500; margin-bottom: 6px; }
    .kpi-value { font-size: 22px; font-weight: 700; letter-spacing: -0.02em; }
    .kpi-sub { font-size: 12px; color: var(--muted); margin-top: 4px; }

    /* Grid & Cards */
    .grid-2 {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 20px;
    }
    .card {
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 20px 22px;
      display: flex;
      flex-direction: column;
    }
    .card-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-bottom: 12px;
      margin-bottom: 12px;
      border-bottom: 1px solid var(--border);
    }
    .card-title { font-size: 15px; font-weight: 600; color: var(--text); margin: 0; }
    .card-note { font-size: 12px; color: var(--muted); }

    .row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      padding: 8px 0;
      border-bottom: 1px solid var(--border);
    }
    .row:last-child { border-bottom: none; padding-bottom: 0; }
    .row-label { color: var(--muted); font-size: 13px; }
    .row-val { font-weight: 600; font-size: 13px; text-align: right; }
    .row-total { padding-top: 12px; margin-top: 4px; border-top: 1px solid var(--border-strong); border-bottom: none; }

    /* Progress Bars */
    .vital { margin-bottom: 12px; }
    .vital:last-of-type { margin-bottom: 0; }
    .vital-head { display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 5px; }
    .bar-track { height: 8px; background: var(--bar-track); border-radius: 999px; overflow: hidden; }
    .bar-fill { height: 100%; border-radius: 999px; transition: width 0.4s ease; }

    .cd-row {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
      margin-top: 16px;
      padding-top: 14px;
      border-top: 1px solid var(--border);
    }
    .cd-item { display: flex; flex-direction: column; gap: 2px; }
    .cd-label { font-size: 12px; color: var(--muted); }
    .cd-val { font-size: 14px; font-weight: 600; }

    /* Quick Links */
    .ql-group { padding: 10px 0; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    .ql-group:last-child { border-bottom: none; padding-bottom: 0; }
    .ql-title { font-size: 13px; font-weight: 600; }
    .ql-actions { display: flex; gap: 8px; }
    .ql-btn {
      padding: 6px 12px;
      border-radius: 7px;
      border: 1px solid var(--border);
      background: var(--bg-subtle);
      color: var(--text);
      text-decoration: none;
      font-size: 12px;
      font-weight: 500;
      transition: border-color 0.15s, color 0.15s;
    }
    .ql-btn:hover { border-color: var(--accent); color: var(--accent); }

    /* Tables */
    .table-tools { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between; margin-bottom: 14px; }
    .search-input {
      background: var(--bg-subtle);
      border: 1px solid var(--border);
      color: var(--text);
      border-radius: 8px;
      padding: 8px 12px;
      font-size: 13px;
      min-width: 220px;
      outline: none;
    }
    .search-input:focus { border-color: var(--accent); }
    .seg { display: inline-flex; gap: 4px; background: var(--bg-subtle); padding: 3px; border-radius: 8px; }
    .seg button {
      border: none;
      background: transparent;
      color: var(--muted);
      padding: 5px 11px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
      font-family: inherit;
    }
    .seg button.active { background: var(--bg-surface); color: var(--text); }

    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th {
      text-align: left;
      padding: 10px 12px;
      color: var(--muted);
      font-weight: 500;
      border-bottom: 1px solid var(--border-strong);
      white-space: nowrap;
    }
    th.r, td.r { text-align: right; }
    td { padding: 10px 12px; border-bottom: 1px solid var(--border); white-space: nowrap; }
    tbody tr:hover { background: var(--bg-subtle); }
    tr.summary-row td { background: var(--bg-subtle); font-weight: 600; border-bottom: 1px solid var(--border-strong); }
    tr.row-inactive { background: var(--danger-bg); }

    /* Colors */
    .c-green { color: var(--green); }
    .c-red { color: var(--red); }
    .c-amber { color: var(--amber); }
    .c-muted { color: var(--muted); }
    .c-accent { color: var(--accent); }
    .bg-green { background: #10b981; }
    .bg-red { background: #ef4444; }
    .bg-amber { background: #f59e0b; }
    .bg-blue { background: #3b82f6; }
    .bg-violet { background: #8b5cf6; }

    /* Textarea */
    textarea {
      width: 100%;
      min-height: 110px;
      background: var(--bg-subtle);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 12px 14px;
      font-family: 'JetBrains Mono', monospace;
      font-size: 12.5px;
      resize: vertical;
      outline: none;
    }
    textarea:focus { border-color: var(--accent); }

    .chart-box {
      margin-top: 20px;
      padding-top: 20px;
      border-top: 1px solid var(--border);
    }

    @media (max-width: 1024px) {
      .kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .grid-2 { grid-template-columns: 1fr; }
    }
    @media (max-width: 768px) {
      .sidebar { position: fixed; left: -260px; z-index: 40; transition: left 0.2s ease; }
      .sidebar.open { left: 0; }
      .mobile-menu-btn { display: inline-flex; }
      .meta-inline.hide-sm { display: none; }
      .kpi-grid { grid-template-columns: 1fr; }
      .content { padding: 16px; }
    }
  </style>
</head>
<body>
  <div class="layout">
    <aside class="sidebar" id="sidebar">
      <div class="brand">
        <div class="brand-icon">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3z"/>
            <path d="M9 12h6"/><path d="M9 8h6"/><path d="M9 16v-8"/>
          </svg>
        </div>
        <span>FURYANS</span>
      </div>
      <nav class="nav">
        <button id="nav-overview" class="nav-btn active" onclick="switchTab('overview')">Overview</button>
        <button id="nav-roster" class="nav-btn" onclick="switchTab('roster')">Employee Roster</button>
        <button id="nav-history" class="nav-btn" onclick="switchTab('history')">Company History</button>
        <button id="nav-halloween" class="nav-btn" onclick="switchTab('halloween')">Halloween Tracker</button>
      </nav>
      <div class="sidebar-foot">
        <button class="theme-btn" id="themeToggleBtn" onclick="toggleTheme()">Light mode</button>
      </div>
    </aside>

    <div class="main">
      <header class="topbar">
        <div class="breadcrumb">
          <button class="mobile-menu-btn" onclick="toggleSidebar()">Menu</button>
          <span>FURYANS</span>
          <span>/</span>
          <b id="pageTitle">Overview</b>
        </div>
        <div class="top-actions">
          <span class="meta-inline hide-sm mono" id="utc-clock">UTC --:--:--</span>
          <span class="meta-inline hide-sm" id="syncMeta">Last sync: <span id="lastSync">-</span></span>
          <button class="btn-primary" id="syncBtn" onclick="refresh()">Sync API</button>
        </div>
      </header>

      <main class="content">
        <div id="statusBanner" style="font-size:12px; color:var(--muted); margin-bottom:14px;">Loading data...</div>

        <!-- OVERVIEW TAB -->
        <section id="tab-overview">
          <div class="kpi-grid">
            <div class="kpi">
              <div class="kpi-label">Total Networth</div>
              <div class="kpi-value mono c-green" id="kpiNetworth">$0</div>
              <div class="kpi-sub">Personal &amp; invested assets</div>
            </div>
            <div class="kpi">
              <div class="kpi-label">Safe Company Vault (-7d)</div>
              <div class="kpi-value mono" id="kpiSafeFunds">$0</div>
              <div class="kpi-sub">Total vault: <span class="mono" id="kpiTotalFunds">$0</span></div>
            </div>
            <div class="kpi">
              <div class="kpi-label">Daily Net Profit</div>
              <div class="kpi-value mono" id="kpiProfit">$0</div>
              <div class="kpi-sub">Revenue: <span class="mono" id="kpiIncome">$0</span></div>
            </div>
            <div class="kpi">
              <div class="kpi-label">Stock Remaining</div>
              <div class="kpi-value mono" id="kpiStock">0</div>
              <div class="kpi-sub" id="kpiStockDelta">Sold today: 0</div>
            </div>
          </div>

          <div class="grid-2">
            <div class="card">
              <div class="card-head">
                <h2 class="card-title">Company Finance</h2>
                <span class="card-note">Director view</span>
              </div>
              <div class="row"><span class="row-label">Total vault</span><span class="row-val mono" id="compFunds">-</span></div>
              <div class="row"><span class="row-label">Safe vault (-7d costs)</span><span class="row-val mono c-green" id="compSafeFunds">-</span></div>
              <div class="row"><span class="row-label">Daily gross revenue</span><span class="row-val mono c-green" id="compIncome">-</span></div>
              <div class="row"><span class="row-label">Employee wages</span><span class="row-val mono c-red" id="compWages">-</span></div>
              <div class="row"><span class="row-label">Employee efficiency</span><span class="row-val mono" id="compTotalEff">-</span></div>
              <div class="row"><span class="row-label">Advertising cost</span><span class="row-val mono c-amber" id="compAdvert">-</span></div>
              <div class="row row-total"><span class="row-label" style="color:var(--text);font-weight:600;">Net profit</span><span class="row-val mono" id="compProfit">-</span></div>
              <div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--border);display:flex;justify-content:space-between;font-size:12px;color:var(--muted);">
                <span>Efficiency <b class="mono" style="color:var(--text)" id="compEfficiency">0%</b></span>
                <span>Popularity <b class="mono" style="color:var(--text)" id="compPopularity">0%</b></span>
                <span>Item price <b class="mono c-green" id="compPrice">$0</b></span>
              </div>
              <div class="bar-track" style="margin-top:8px;height:26px;border-radius:6px;position:relative;background:#7c3aed;">
                <div id="stockRemaining" class="mono" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:600;color:#ffffff;">In Stock: 0 | Sold: 0</div>
              </div>
            </div>

            <div class="card">
              <div class="card-head">
                <h2 class="card-title">Banking &amp; Networth</h2>
                <span class="card-note">Live snapshot</span>
              </div>
              <div class="row"><span class="row-label">Wallet cash</span><span class="row-val mono" id="nwWallet">-</span></div>
              <div class="row"><span class="row-label">Property vault</span><span class="row-val mono" id="nwVault">-</span></div>
              <div class="row"><span class="row-label">City bank</span><span class="row-val mono" id="nwBank">-</span></div>
              <div class="row"><span class="row-label">Items</span><span class="row-val mono" id="nwItems">-</span></div>
              <div class="row"><span class="row-label">Properties (market)</span><span class="row-val mono" id="nwProps">-</span></div>
              <div class="row"><span class="row-label">Stock market</span><span class="row-val mono" id="nwStock">-</span></div>
              <div class="row row-total"><span class="row-label" style="color:var(--text);font-weight:600;">Total networth</span><span class="row-val mono c-green" id="netWorth">-</span></div>
            </div>

            <div class="card">
              <div class="card-head">
                <h2 class="card-title">Vitals &amp; Cooldowns</h2>
                <span class="card-note" id="profileStatus">-</span>
              </div>
              <div class="vital">
                <div class="vital-head"><span>Energy</span><span class="mono" id="energyText">0 / 0</span></div>
                <div class="bar-track"><div id="energyBar" class="bar-fill bg-green" style="width:0%;"></div></div>
              </div>
              <div class="vital">
                <div class="vital-head"><span>Nerve</span><span class="mono" id="nerveText">0 / 0</span></div>
                <div class="bar-track"><div id="nerveBar" class="bar-fill bg-red" style="width:0%;"></div></div>
              </div>
              <div class="vital">
                <div class="vital-head"><span>Happy</span><span class="mono" id="happyText">0 / 0</span></div>
                <div class="bar-track"><div id="happyBar" class="bar-fill bg-amber" style="width:0%;"></div></div>
              </div>
              <div class="vital">
                <div class="vital-head"><span>Life</span><span class="mono" id="lifeText">0 / 0</span></div>
                <div class="bar-track"><div id="lifeBar" class="bar-fill bg-blue" style="width:0%;"></div></div>
              </div>
              <div class="cd-row">
                <div class="cd-item"><span class="cd-label">Medical</span><span class="cd-val mono" id="cdMedical">Ready</span></div>
                <div class="cd-item"><span class="cd-label">Drug</span><span class="cd-val mono" id="cdDrug">Ready</span></div>
                <div class="cd-item"><span class="cd-label">Booster</span><span class="cd-val mono" id="cdBooster">Ready</span></div>
              </div>
            </div>

            <div class="card">
              <div class="card-head">
                <h2 class="card-title">Profile &amp; Faction</h2>
                <span class="card-note mono" id="profileId">-</span>
              </div>
              <div class="row"><span class="row-label">Name</span><span class="row-val" id="name">-</span></div>
              <div class="row"><span class="row-label">Company</span><span class="row-val" id="company">-</span></div>
              <div class="row"><span class="row-label">Company rank</span><span class="row-val" id="companyPosition">-</span></div>
              <div class="row"><span class="row-label">Faction</span><span class="row-val" id="faction">-</span></div>
              <div class="row"><span class="row-label">Faction rank</span><span class="row-val" id="factionPosition">-</span></div>
              <div class="row"><span class="row-label">Total respect</span><span class="row-val mono c-green" id="factRespect">-</span></div>
              <div class="row"><span class="row-label">Members</span><span class="row-val mono" id="factMembers">-</span></div>
            </div>

            <div class="card" style="grid-column: 1 / -1;">
              <div class="card-head">
                <h2 class="card-title">Quick Links</h2>
                <span class="card-note">Spreadsheets &amp; deployments</span>
              </div>
              ${quickLinksMarkup}
            </div>
          </div>
        </section>

        <!-- ROSTER TAB -->
        <section id="tab-roster" class="card" style="display:none;">
          <div class="card-head">
            <h2 class="card-title">Employee Roster</h2>
            <span class="card-note" id="rosterCount">0 employees</span>
          </div>
          <div class="table-tools">
            <input type="text" class="search-input" id="rosterSearch" placeholder="Search name, ID, or position..." oninput="renderRoster()" />
            <div class="seg" id="rosterFilters">
              <button class="active" onclick="setRosterFilter('all', this)">All</button>
              <button onclick="setRosterFilter('active', this)">Active</button>
              <button onclick="setRosterFilter('inactive', this)">Inactive</button>
              <button onclick="setRosterFilter('addicted', this)">Addicted</button>
            </div>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Position</th>
                  <th class="r">Days</th>
                  <th class="r">Daily Wage</th>
                  <th class="r">Eff.</th>
                  <th class="r">Addict.</th>
                  <th class="r">Inact.</th>
                  <th class="r">Last Action</th>
                </tr>
              </thead>
              <tbody id="rosterBody">
                <tr><td colspan="8" class="c-muted">Loading roster...</td></tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- HISTORY TAB -->
        <section id="tab-history" class="card" style="display:none;">
          <div class="card-head">
            <h2 class="card-title">Company History</h2>
            <div class="seg" id="chartModeSeg">
              <button class="active" onclick="setChartMode('line', this)">Line</button>
              <button onclick="setChartMode('bar', this)">Bar</button>
            </div>
          </div>
          <div class="table-wrap" style="max-height:420px; overflow-y:auto;">
            <table>
              <thead id="historyThead">
                <tr>
                  <th>Month</th>
                  <th class="r">Total Income</th>
                  <th class="r">Total Profit</th>
                  <th class="r">Days</th>
                  <th class="r">Avg Daily Income</th>
                  <th class="r">Avg Daily Profit</th>
                </tr>
              </thead>
              <tbody id="historyTbody">
                <tr><td colspan="6" class="c-muted">Loading history...</td></tr>
              </tbody>
            </table>
          </div>
          <div class="chart-box">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
              <span style="font-size:13px;font-weight:600;">Monthly Income &amp; Net Profit</span>
              <span style="font-size:12px;color:var(--muted);">
                <span style="color:#10b981;">■</span> Income &nbsp;·&nbsp; <span style="color:#38bdf8;">■</span> Profit
              </span>
            </div>
            <div id="svgChartHost" style="width:100%;height:320px;"></div>
          </div>
        </section>

        <!-- HALLOWEEN TAB -->
        <section id="tab-halloween" class="card" style="display:none;">
          <div class="card-head">
            <h2 class="card-title">Halloween Exchange Tracker</h2>
            <span class="mono c-green" style="font-size:15px;font-weight:700;" id="halloweenGrandTotalDisplay">$0.00</span>
          </div>
          <p style="font-size:13px;color:var(--muted);margin:0 0 10px;">
            Paste Torn exchange text (e.g. <code>You exchanged your 177 treats and received 10x Bag of Candy Kisses, 9 x Lollipop...</code>).
          </p>
          <textarea id="halloweenPasteInput" placeholder="Paste exchange text here..."></textarea>
          <div style="display:flex;align-items:center;gap:12px;margin:12px 0 20px;">
            <button class="btn-primary" onclick="submitHalloweenData()">Save Items</button>
            <span id="halloweenStatus" style="font-size:13px;color:var(--muted);"></span>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Item</th>
                  <th class="r">Value</th>
                  <th class="r">Total</th>
                  <th class="r">Amount</th>
                </tr>
              </thead>
              <tbody id="halloweenTbody">
                <tr><td colspan="4" class="c-muted">Loading items...</td></tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  </div>

  <script>
    var cachedRoster = [];
    var rosterFilter = 'all';
    var cachedHistory = [];
    var chartMode = 'line';
    var todaysStock = null;
    var yesterdaysStock = null;
    var todaysSold = 0;
    var hasAutoSyncedToday = false;

    function fmtMoney(num, dec) {
      var v = Number(num) || 0;
      var abs = Math.abs(v);
      var s = abs.toLocaleString(undefined, { minimumFractionDigits: dec || 0, maximumFractionDigits: dec || 0 });
      return v < 0 ? '-$' + s : '$' + s;
    }

    function fmtTime(sec) {
      if (!sec || sec <= 0) return 'Ready';
      var h = String(Math.floor(sec / 3600)).padStart(2, '0');
      var m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
      var s = String(Math.floor(sec % 60)).padStart(2, '0');
      return h + ':' + m + ':' + s;
    }

    function setText(id, val) {
      var el = document.getElementById(id);
      if (el) el.textContent = val;
    }

    function initTheme() {
      var saved = localStorage.getItem('tornOS_theme') || 'dark';
      document.documentElement.setAttribute('data-theme', saved);
      setText('themeToggleBtn', saved === 'dark' ? 'Light mode' : 'Dark mode');
    }

    function toggleTheme() {
      var cur = document.documentElement.getAttribute('data-theme');
      var next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('tornOS_theme', next);
      setText('themeToggleBtn', next === 'dark' ? 'Light mode' : 'Dark mode');
      if (cachedHistory.length) drawHistoryChart(cachedHistory);
    }

    function toggleSidebar() {
      document.getElementById('sidebar').classList.toggle('open');
    }

    function switchTab(id) {
      var tabs = { overview: 'Overview', roster: 'Employee Roster', history: 'Company History', halloween: 'Halloween Tracker' };
      Object.keys(tabs).forEach(function(k) {
        document.getElementById('tab-' + k).style.display = k === id ? 'block' : 'none';
        document.getElementById('nav-' + k).className = k === id ? 'nav-btn active' : 'nav-btn';
      });
      setText('pageTitle', tabs[id]);
      document.getElementById('sidebar').classList.remove('open');
      if (id === 'history' && cachedHistory.length) drawHistoryChart(cachedHistory);
      if (id === 'halloween') loadHalloweenTable();
    }

    function startUTCClock() {
      function tick() {
        var now = new Date();
        var h = now.getUTCHours(), m = now.getUTCMinutes(), s = now.getUTCSeconds();
        setText('utc-clock', 'UTC ' + String(h).padStart(2,'0') + ':' + String(m).padStart(2,'0') + ':' + String(s).padStart(2,'0'));
        if (h === 18 && m === 15 && !hasAutoSyncedToday) {
          hasAutoSyncedToday = true;
          setText('statusBanner', 'Auto-syncing daily archive...');
          load();
        }
        if (h === 0 && m === 0) hasAutoSyncedToday = false;
      }
      tick();
      setInterval(tick, 1000);
    }

    function updateStockDisplay() {
      if (todaysStock === null) return;
      setText('kpiStock', todaysStock.toLocaleString());
      var diffHtml = '';
      if (yesterdaysStock !== null) {
        var diff = todaysStock - yesterdaysStock;
        if (diff > 0) diffHtml = ' <span style="color:#6ee7b7;margin-left:4px;">▲ +' + diff.toLocaleString() + '</span>';
        else if (diff < 0) diffHtml = ' <span style="color:#fda4af;margin-left:4px;">▼ ' + diff.toLocaleString() + '</span>';
        else diffHtml = ' <span style="color:#e2e8f0;margin-left:4px;">• 0</span>';
      }
      document.getElementById('kpiStockDelta').innerHTML = 'Sold: ' + todaysSold.toLocaleString();
      document.getElementById('stockRemaining').innerHTML = 'In Stock: <b>' + todaysStock.toLocaleString() + '</b>' + diffHtml + '<span style="opacity:0.5;margin:0 8px;">|</span>Sold: <b>' + todaysSold.toLocaleString() + '</b>';
    }

    function render(data) {
      setText('lastSync', data.lastSync || 'Never');
      setText('name', data.name || '-');
      setText('profileId', 'ID ' + (data.id || '-'));
      setText('profileStatus', data.status || '-');
      setText('company', data.company || 'None');
      setText('companyPosition', data.companyPosition || '-');
      setText('faction', data.faction || 'None');
      setText('factionPosition', data.factionPosition || '-');
      setText('factRespect', Number(data.factRespect || 0).toLocaleString());
      setText('factMembers', (data.factMembers || 0) + ' / ' + (data.factCapacity || 0));

      [['energy', data.energy, data.energyMax], ['nerve', data.nerve, data.nerveMax], ['happy', data.happy, data.happyMax], ['life', data.life, data.lifeMax]].forEach(function(v) {
        var pct = v[2] > 0 ? Math.min(100, (v[1] / v[2]) * 100) : 0;
        document.getElementById(v[0] + 'Bar').style.width = pct + '%';
        setText(v[0] + 'Text', Number(v[1] || 0).toLocaleString() + ' / ' + Number(v[2] || 0).toLocaleString());
      });

      [['cdMedical', data.cdMedical], ['cdDrug', data.cdDrug], ['cdBooster', data.cdBooster]].forEach(function(c) {
        var el = document.getElementById(c[0]);
        el.textContent = fmtTime(c[1]);
        el.className = 'cd-val mono ' + (c[1] > 0 ? 'c-red' : 'c-green');
      });

      setText('nwWallet', fmtMoney(data.nwWallet));
      setText('nwVault', fmtMoney(data.nwVault));
      setText('nwBank', fmtMoney(data.nwBank));
      setText('nwItems', fmtMoney(data.nwItems));
      setText('nwProps', fmtMoney(data.nwProps));
      setText('nwStock', fmtMoney(data.nwStock));
      setText('netWorth', fmtMoney(data.netWorth));
      setText('kpiNetworth', fmtMoney(data.netWorth));

      setText('compFunds', fmtMoney(data.compFunds));
      setText('kpiTotalFunds', fmtMoney(data.compFunds));
      var sf = document.getElementById('compSafeFunds');
      sf.textContent = fmtMoney(data.compSafeFunds);
      sf.className = 'row-val mono ' + (data.compSafeFunds < 0 ? 'c-red' : 'c-green');
      var ksf = document.getElementById('kpiSafeFunds');
      ksf.textContent = fmtMoney(data.compSafeFunds);
      ksf.className = 'kpi-value mono ' + (data.compSafeFunds < 0 ? 'c-red' : '');

      setText('compIncome', fmtMoney(data.compIncome));
      setText('kpiIncome', fmtMoney(data.compIncome));
      setText('compWages', fmtMoney(data.compWages));
      setText('compAdvert', fmtMoney(data.compAdvert));

      var pEl = document.getElementById('compProfit');
      pEl.textContent = fmtMoney(data.compProfit);
      pEl.className = 'row-val mono ' + (data.compProfit < 0 ? 'c-red' : 'c-green');
      var kpEl = document.getElementById('kpiProfit');
      kpEl.textContent = fmtMoney(data.compProfit);
      kpEl.className = 'kpi-value mono ' + (data.compProfit < 0 ? 'c-red' : 'c-green');

      setText('compEfficiency', (data.compEfficiency || 0) + '%');
      setText('compPopularity', (data.compPopularity || 0) + '%');
      setText('compPrice', fmtMoney(data.compItemPrice));

      todaysStock = Number(data.compStockRemaining) || 0;
      todaysSold = Number(data.compStockSold) || 0;
      updateStockDisplay();

      cachedRoster = data.roster || [];
      setText('rosterCount', cachedRoster.length + ' employees');
      renderRoster();

      var sumEff = 0, sumAdd = 0, sumInact = 0;
      cachedRoster.forEach(function(e) {
        sumEff += Number(e.eff) || 0;
        sumAdd += Math.abs(Number(e.addiction) || 0);
        sumInact += Math.abs(Number(e.inact) || 0);
      });
      var netEff = sumEff - sumAdd - sumInact;
      document.getElementById('compTotalEff').innerHTML =
        '<span class="c-muted" style="font-weight:400;">' + sumEff + ' raw - ' + sumAdd + ' add - ' + sumInact + ' inact = </span><span class="c-green">' + netEff + '</span>';

      setText('statusBanner', 'Data synced successfully.');
    }

    function setRosterFilter(f, btn) {
      rosterFilter = f;
      document.querySelectorAll('#rosterFilters button').forEach(function(b) { b.className = ''; });
      btn.className = 'active';
      renderRoster();
    }

    function renderRoster() {
      var tbody = document.getElementById('rosterBody');
      var q = (document.getElementById('rosterSearch').value || '').toLowerCase();
      var filtered = cachedRoster.filter(function(emp) {
        var inact = (emp.lastAction || '').toLowerCase().includes('day') || (emp.lastAction || '').toLowerCase().includes('offline');
        var add = Math.abs(emp.addiction || 0) > 0;
        if (rosterFilter === 'active' && inact) return false;
        if (rosterFilter === 'inactive' && !inact) return false;
        if (rosterFilter === 'addicted' && !add) return false;
        if (q && !(emp.name.toLowerCase().includes(q) || String(emp.id).includes(q) || emp.position.toLowerCase().includes(q))) return false;
        return true;
      });

      if (!filtered.length) {
        tbody.innerHTML = '<tr><td colspan="8" class="c-muted">No matching employees found.</td></tr>';
        return;
      }

      var sumWage = 0, sumEff = 0, sumAdd = 0, sumInact = 0;
      var rowsHtml = filtered.map(function(e) {
        var inactive = (e.lastAction || '').toLowerCase().includes('day') || (e.lastAction || '').toLowerCase().includes('offline');
        var addicted = Math.abs(e.addiction || 0) > 0;
        var penInact = (e.inact || 0) < 0;
        sumWage += Number(e.wage) || 0;
        sumEff += Number(e.eff) || 0;
        sumAdd += Math.abs(Number(e.addiction) || 0);
        sumInact += Math.abs(Number(e.inact) || 0);
        return '<tr class="' + (inactive ? 'row-inactive' : '') + '">' +
          '<td><b>' + e.name + '</b> <span class="c-muted mono">[' + e.id + ']</span></td>' +
          '<td>' + e.position + '</td>' +
          '<td class="r mono">' + e.days + '</td>' +
          '<td class="r mono">' + fmtMoney(e.wage) + '</td>' +
          '<td class="r mono ' + (e.eff < 100 ? 'c-red' : 'c-green') + '"><b>' + e.eff + '</b></td>' +
          '<td class="r mono ' + (addicted ? 'c-amber' : 'c-muted') + '">' + (addicted ? '-' + Math.abs(e.addiction) : '0') + '</td>' +
          '<td class="r mono ' + (penInact ? 'c-red' : 'c-muted') + '">' + (penInact ? e.inact : '0') + '</td>' +
          '<td class="r ' + (inactive ? 'c-red' : 'c-muted') + '">' + e.lastAction + (inactive ? ' (Inactive)' : '') + '</td>' +
          '</tr>';
      }).join('');

      var netEff = sumEff - sumAdd - sumInact;
      var totalHtml = '<tr class="summary-row">' +
        '<td colspan="3" class="r">Totals (' + filtered.length + ')</td>' +
        '<td class="r mono">' + fmtMoney(sumWage) + '</td>' +
        '<td class="r mono"><span class="c-green">' + netEff + '</span> <span class="c-muted" style="font-weight:400;font-size:11px;">(raw ' + sumEff + ')</span></td>' +
        '<td class="r mono ' + (sumAdd ? 'c-amber' : 'c-muted') + '">' + (sumAdd ? '-' + sumAdd : '0') + '</td>' +
        '<td class="r mono ' + (sumInact ? 'c-red' : 'c-muted') + '">' + (sumInact ? '-' + sumInact : '0') + '</td>' +
        '<td></td></tr>';

      tbody.innerHTML = totalHtml + rowsHtml;
    }

    function parseSheetDate(val) {
      var s = String(val || '').trim();
      var uk = s.match(/^(\\d{1,2})[\\/\\-](\\d{1,2})[\\/\\-](\\d{2,4})/);
      if (uk) {
        var yr = parseInt(uk[3], 10);
        if (yr < 100) yr += 2000;
        return new Date(yr, parseInt(uk[2], 10) - 1, parseInt(uk[1], 10));
      }
      var d = new Date(s);
      return isNaN(d.getTime()) ? null : d;
    }

    function parseNum(v) {
      return Number(String(v || '').replace(/[^0-9.\\-]/g, '')) || 0;
    }

    function loadCompanyHistory() {
      google.script.run
        .withSuccessHandler(function(response) {
          var tbody = document.getElementById('historyTbody');
          if (!response || response.error) {
            tbody.innerHTML = '<tr><td colspan="6" class="c-red">Error: ' + (response ? response.error : 'Unknown') + '</td></tr>';
            return;
          }
          var rows = (response.data || []).slice(1);
          if (!rows.length) {
            tbody.innerHTML = '<tr><td colspan="6" class="c-muted">No daily history rows yet.</td></tr>';
            return;
          }
          var monthly = {}, validStock = [];
          rows.forEach(function(r) {
            var d = parseSheetDate(r[17]);
            if (!d) return;
            var key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
            if (!monthly[key]) {
              monthly[key] = {
                month: d.toLocaleString('default', { month: 'long', year: 'numeric' }),
                short: d.toLocaleString('default', { month: 'short', year: '2-digit' }),
                totalIncome: 0, totalProfit: 0, days: 0,
                t: new Date(d.getFullYear(), d.getMonth(), 1).getTime()
              };
            }
            monthly[key].totalIncome += parseNum(r[5]);
            monthly[key].totalProfit += parseNum(r[8]);
            monthly[key].days += 1;
            if (r[13] !== undefined && r[13] !== '') validStock.push({ t: d.getTime(), s: parseNum(r[13]) });
          });

          if (validStock.length >= 2) {
            validStock.sort(function(a, b) { return a.t - b.t; });
            todaysStock = validStock[validStock.length - 1].s;
            yesterdaysStock = validStock[validStock.length - 2].s;
            updateStockDisplay();
          }

          var chron = Object.keys(monthly).map(function(k) { return monthly[k]; }).sort(function(a, b) { return a.t - b.t; });
          cachedHistory = chron;
          var rev = chron.slice().reverse();

          var gInc = 0, gProf = 0, gDays = 0;
          var body = rev.map(function(m) {
            gInc += m.totalIncome; gProf += m.totalProfit; gDays += m.days;
            var aInc = m.totalIncome / m.days, aProf = m.totalProfit / m.days;
            return '<tr>' +
              '<td><b>' + m.month + '</b></td>' +
              '<td class="r mono">' + fmtMoney(m.totalIncome) + '</td>' +
              '<td class="r mono ' + (m.totalProfit < 0 ? 'c-red' : 'c-green') + '">' + fmtMoney(m.totalProfit) + '</td>' +
              '<td class="r mono">' + m.days + '</td>' +
              '<td class="r mono c-muted">' + fmtMoney(aInc) + '</td>' +
              '<td class="r mono ' + (aProf < 0 ? 'c-red' : 'c-green') + '">' + fmtMoney(aProf) + '</td>' +
              '</tr>';
          }).join('');

          var tRow = '<tr class="summary-row">' +
            '<td>All-Time Totals</td>' +
            '<td class="r mono">' + fmtMoney(gInc) + '</td>' +
            '<td class="r mono ' + (gProf < 0 ? 'c-red' : 'c-green') + '">' + fmtMoney(gProf) + '</td>' +
            '<td class="r mono">' + gDays + '</td>' +
            '<td class="r mono">' + fmtMoney(gDays ? gInc / gDays : 0) + '</td>' +
            '<td class="r mono ' + (gProf < 0 ? 'c-red' : 'c-green') + '">' + fmtMoney(gDays ? gProf / gDays : 0) + '</td>' +
            '</tr>';
          tbody.innerHTML = tRow + body;

          if (document.getElementById('tab-history').style.display !== 'none') drawHistoryChart(chron);
        })
        .withFailureHandler(function(err) {
          document.getElementById('historyTbody').innerHTML = '<tr><td colspan="6" class="c-red">' + err.message + '</td></tr>';
        })
        .getCompanyHistoryData();
    }

    function setChartMode(mode, btn) {
      chartMode = mode;
      document.querySelectorAll('#chartModeSeg button').forEach(function(b) { b.className = ''; });
      btn.className = 'active';
      if (cachedHistory.length) drawHistoryChart(cachedHistory);
    }

    function drawHistoryChart(data) {
      var host = document.getElementById('svgChartHost');
      if (!host || !data.length) return;
      var w = 960, h = 300, pl = 74, pr = 20, pt = 18, pb = 38;
      var maxVal = 1;
      data.forEach(function(d) { maxVal = Math.max(maxVal, d.totalIncome, d.totalProfit); });
      var minVal = Math.min(0, Math.min.apply(null, data.map(function(d) { return d.totalProfit; })));
      var range = (maxVal - minVal) || 1;
      var cw = w - pl - pr, ch = h - pt - pb;

      function xPos(i) { return data.length === 1 ? pl + cw / 2 : pl + (i / (data.length - 1)) * cw; }
      function yPos(v) { return pt + ch - ((v - minVal) / range) * ch; }

      var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      var gridColor = isDark ? '#1e293b' : '#e2e8f0';
      var textColor = isDark ? '#94a3b8' : '#64748b';

      var svg = '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;height:100%;">';
      for (var g = 0; g <= 4; g++) {
        var val = minVal + (range * g / 4);
        var gy = yPos(val);
        svg += '<line x1="' + pl + '" y1="' + gy + '" x2="' + (w - pr) + '" y2="' + gy + '" stroke="' + gridColor + '" stroke-width="1"/>';
        svg += '<text x="' + (pl - 10) + '" y="' + (gy + 4) + '" text-anchor="end" font-size="11" fill="' + textColor + '" font-family="JetBrains Mono, monospace">' + '$' + Math.round(val / 1000000) + 'M</text>';
      }

      if (chartMode === 'line') {
        var incPts = data.map(function(d, i) { return xPos(i) + ',' + yPos(d.totalIncome); }).join(' ');
        var proPts = data.map(function(d, i) { return xPos(i) + ',' + yPos(d.totalProfit); }).join(' ');
        svg += '<polyline fill="none" stroke="#10b981" stroke-width="2.5" points="' + incPts + '"/>';
        svg += '<polyline fill="none" stroke="#38bdf8" stroke-width="2.5" points="' + proPts + '"/>';
        data.forEach(function(d, i) {
          svg += '<circle cx="' + xPos(i) + '" cy="' + yPos(d.totalIncome) + '" r="4" fill="#10b981"/>';
          svg += '<circle cx="' + xPos(i) + '" cy="' + yPos(d.totalProfit) + '" r="4" fill="#38bdf8"/>';
        });
      } else {
        var bw = Math.max(8, Math.min(28, cw / data.length / 2.6));
        data.forEach(function(d, i) {
          var cx = data.length === 1 ? pl + cw / 2 : pl + (i + 0.5) * (cw / data.length);
          var y0 = yPos(0);
          var yi = yPos(d.totalIncome), yp = yPos(d.totalProfit);
          svg += '<rect x="' + (cx - bw - 1) + '" y="' + Math.min(yi, y0) + '" width="' + bw + '" height="' + Math.abs(y0 - yi) + '" rx="3" fill="#10b981"/>';
          svg += '<rect x="' + (cx + 1) + '" y="' + Math.min(yp, y0) + '" width="' + bw + '" height="' + Math.abs(y0 - yp) + '" rx="3" fill="#38bdf8"/>';
        });
      }

      data.forEach(function(d, i) {
        var lx = chartMode === 'bar' ? (pl + (i + 0.5) * (cw / data.length)) : xPos(i);
        svg += '<text x="' + lx + '" y="' + (h - 12) + '" text-anchor="middle" font-size="11" fill="' + textColor + '">' + d.short + '</text>';
      });
      svg += '</svg>';
      host.innerHTML = svg;
    }

    function submitHalloweenData() {
      var text = document.getElementById('halloweenPasteInput').value;
      var status = document.getElementById('halloweenStatus');
      if (!text.trim()) {
        status.textContent = 'Please paste exchange text first.';
        status.className = 'c-red';
        return;
      }
      status.textContent = 'Saving...';
      status.className = 'c-muted';
      google.script.run
        .withSuccessHandler(function(res) {
          status.textContent = 'Saved ' + res.count + ' items.';
          status.className = 'c-green';
          document.getElementById('halloweenPasteInput').value = '';
          loadHalloweenTable();
        })
        .withFailureHandler(function(err) {
          status.textContent = 'Error: ' + err.message;
          status.className = 'c-red';
        })
        .saveHalloweenData(text);
    }

    function loadHalloweenTable() {
      var tbody = document.getElementById('halloweenTbody');
      tbody.innerHTML = '<tr><td colspan="4" class="c-muted">Loading items...</td></tr>';
      google.script.run
        .withSuccessHandler(function(result) {
          var rows = result.rows || [];
          setText('halloweenGrandTotalDisplay', fmtMoney(result.grandTotal || 0, 2));
          if (!rows.length) {
            tbody.innerHTML = '<tr><td colspan="4" class="c-muted">No items recorded yet.</td></tr>';
            return;
          }
          tbody.innerHTML = rows.map(function(r) {
            return '<tr>' +
              '<td><b>' + r.item + '</b></td>' +
              '<td class="r mono">' + (r.value ? fmtMoney(r.value, 2) : '-') + '</td>' +
              '<td class="r mono c-green"><b>' + (r.total ? fmtMoney(r.total, 2) : '-') + '</b></td>' +
              '<td class="r mono">' + Number(r.amount || 0).toLocaleString() + '</td>' +
              '</tr>';
          }).join('');
        })
        .withFailureHandler(function(err) {
          tbody.innerHTML = '<tr><td colspan="4" class="c-red">' + err.message + '</td></tr>';
        })
        .getHalloweenData();
    }

    function showError(err) {
      var b = document.getElementById('statusBanner');
      b.textContent = 'Error: ' + (err && err.message ? err.message : 'Unable to load data.');
      b.style.color = 'var(--red)';
      var btn = document.getElementById('syncBtn');
      btn.disabled = false;
      btn.textContent = 'Sync API';
    }

    function load() {
      setText('statusBanner', 'Fetching spreadsheet data...');
      google.script.run.withSuccessHandler(function(d) {
        render(d);
        var btn = document.getElementById('syncBtn');
        btn.disabled = false;
        btn.textContent = 'Sync API';
      }).withFailureHandler(showError).getDashboardData();
      loadCompanyHistory();
    }

    function refresh() {
      var btn = document.getElementById('syncBtn');
      btn.disabled = true;
      btn.textContent = 'Syncing...';
      setText('statusBanner', 'Calling Torn API and updating sheets...');
      google.script.run.withSuccessHandler(load).withFailureHandler(showError).updateAllTornData();
    }

    window.onload = function() {
      initTheme();
      load();
      startUTCClock();
    };
  </script>
</body>
</html>`;
}
