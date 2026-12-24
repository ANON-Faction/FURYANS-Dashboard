import type {
  DailyHistoryRow,
  DashboardData,
  HalloweenPayload,
} from '../types';

interface ApiEnvelope {
  ok?: boolean;
  error?: string;
  token?: string;
  expiresIn?: number;
  unauthorized?: boolean;
  dashboard?: DashboardData;
  history?: { data?: string[][]; error?: string };
  halloween?: HalloweenPayload;
  result?: { success?: boolean; count?: number };
}

export class UnauthorizedError extends Error {
  constructor(message = 'Session expired. Please sign in again.') {
    super(message);
    this.name = 'UnauthorizedError';
  }
}

function parseSheetNumber(value: unknown): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  const cleaned = String(value ?? '').replace(/[^0-9.-]/g, '');
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * Converts the 2D display array from Code.gs getCompanyHistoryData()
 * into typed DailyHistoryRow objects using column positions:
 * 5: Daily Income, 6: Daily Wages, 7: Daily Advert, 8: Daily Profit,
 * 9: Popularity, 10: Efficiency, 11: Stock Sold, 12: Stock Produced,
 * 13: Stock Remaining, 17: Timestamp/Date.
 */
export function parseHistorySheetRows(
  raw?: { data?: string[][]; error?: string }
): DailyHistoryRow[] {
  if (!raw || raw.error || !Array.isArray(raw.data) || raw.data.length < 2) {
    return [];
  }

  return raw.data
    .slice(1)
    .filter((row) => Array.isArray(row) && row[17] && String(row[17]).trim() !== '')
    .map((row) => ({
      date: String(row[17] ?? '').trim(),
      income: parseSheetNumber(row[5]),
      wages: parseSheetNumber(row[6]),
      advert: parseSheetNumber(row[7]),
      profit: parseSheetNumber(row[8]),
      popularity: parseSheetNumber(row[9]),
      efficiency: parseSheetNumber(row[10]),
      stockSold: parseSheetNumber(row[11]),
      stockProduced: parseSheetNumber(row[12]),
      stockRemaining: parseSheetNumber(row[13]),
    }));
}

async function callAppsScript(
  apiUrl: string,
  payload: Record<string, unknown>
): Promise<ApiEnvelope> {
  const trimmedUrl = apiUrl.trim();
  if (!trimmedUrl) {
    throw new Error('Authentication service unavailable.');
  }

  let response: Response;
  try {
    // Use text/plain to prevent CORS preflight OPTIONS requests on Google Apps Script
    response = await fetch(trimmedUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
      redirect: 'follow',
    });
  } catch {
    throw new Error('Unable to reach the server. Please try again.');
  }

  const text = await response.text();
  let parsed: ApiEnvelope;

  try {
    parsed = JSON.parse(text) as ApiEnvelope;
  } catch {
    throw new Error('Authentication service unavailable. Please check deployment access.');
  }

  if (!parsed.ok) {
    if (parsed.unauthorized) {
      throw new UnauthorizedError(parsed.error || 'Session expired. Please sign in again.');
    }
    throw new Error(parsed.error || 'Request failed.');
  }

  return parsed;
}

export async function loginWithPassword(
  apiUrl: string,
  password: string
): Promise<{ token: string; expiresIn: number }> {
  const res = await callAppsScript(apiUrl, { action: 'login', pw: password });
  if (!res.token) {
    throw new Error('Server did not issue a session token.');
  }
  return {
    token: res.token,
    expiresIn: res.expiresIn ?? 1800,
  };
}

export async function logoutSession(apiUrl: string, token: string): Promise<void> {
  try {
    await callAppsScript(apiUrl, { action: 'logout', token });
  } catch {
    // Always clear local session even if server logout fails
  }
}

export async function fetchAllData(
  apiUrl: string,
  token: string
): Promise<{
  dashboard: DashboardData;
  historyRows: DailyHistoryRow[];
  historyError: string | null;
  halloween: HalloweenPayload;
}> {
  const res = await callAppsScript(apiUrl, { action: 'all', token });

  if (!res.dashboard) {
    throw new Error('Dashboard data unavailable.');
  }

  return {
    dashboard: res.dashboard,
    historyRows: parseHistorySheetRows(res.history),
    historyError: res.history?.error || null,
    halloween: res.halloween || { rows: [], grandTotal: 0 },
  };
}

export async function syncTornAndFetch(
  apiUrl: string,
  token: string
): Promise<{
  dashboard: DashboardData;
  historyRows: DailyHistoryRow[];
  historyError: string | null;
}> {
  const res = await callAppsScript(apiUrl, { action: 'sync', token });

  if (!res.dashboard) {
    throw new Error('Sync completed but no dashboard data was returned.');
  }

  return {
    dashboard: res.dashboard,
    historyRows: parseHistorySheetRows(res.history),
    historyError: res.history?.error || null,
  };
}

export async function saveHalloweenExchange(
  apiUrl: string,
  token: string,
  rawInput: string
): Promise<{ count: number; halloween: HalloweenPayload }> {
  const res = await callAppsScript(apiUrl, {
    action: 'saveHalloween',
    token,
    rawInput,
  });

  return {
    count: res.result?.count ?? 0,
    halloween: res.halloween || { rows: [], grandTotal: 0 },
  };
}
