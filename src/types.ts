export type TabId = 'overview' | 'stock' | 'roster' | 'history' | 'halloween';

export type ThemeMode = 'dark' | 'light';

export interface EmployeeRecord {
  name: string;
  id: string;
  position: string;
  days: number;
  wage: number;
  eff: number;
  addiction: number;
  inact: number;
  lastAction: string;
}

export interface DashboardData {
  lastSync: string;
  roster: EmployeeRecord[];
  name: string;
  id: string;
  level: number;
  status: string;

  energy: number;
  energyMax: number;
  happy: number;
  happyMax: number;
  nerve: number;
  nerveMax: number;
  life: number;
  lifeMax: number;
  cdDrug: number;
  cdMedical: number;
  cdBooster: number;

  company: string;
  companyPosition: string;
  compFunds: number;
  compSafeFunds: number;
  compIncome: number;
  compWages: number;
  compAdvert: number;
  compProfit: number;
  compPopularity: number;
  compEfficiency: number;
  compStockSold: number;
  compStockProduced: number;
  compStockRemaining: number;
  compStockCapacity?: number;
  compItemPrice: number;

  faction: string;
  factionPosition: string;
  factRespect: number;
  factMembers: number;
  factCapacity: number;

  nwWallet: number;
  nwBank: number;
  nwVault: number;
  nwItems: number;
  nwProps: number;
  nwStock: number;
  netWorth: number;
}

export interface DailyHistoryRow {
  date: string;
  income: number;
  wages: number;
  advert: number;
  profit: number;
  stockSold: number;
  stockProduced: number;
  stockRemaining: number;
  efficiency: number;
  popularity: number;
}

export interface MonthlySummary {
  month: string;
  shortLabel: string;
  totalIncome: number;
  totalProfit: number;
  days: number;
  avgIncome: number;
  avgProfit: number;
  timestamp: number;
}

export interface HalloweenItemRow {
  item: string;
  value: number;
  total: number;
  amount: number;
}

export interface HalloweenPayload {
  rows: HalloweenItemRow[];
  grandTotal: number;
}

export interface QuickLinkGroup {
  title: string;
  websiteUrl: string;
}
