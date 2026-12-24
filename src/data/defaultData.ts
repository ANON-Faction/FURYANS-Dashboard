import type {
  DailyHistoryRow,
  DashboardData,
  HalloweenItemRow,
  QuickLinkGroup,
} from '../types';

/**
 * Exact quick links carried over from the user's FURYANS Dashboard.html
 */
export const QUICK_LINK_GROUPS: QuickLinkGroup[] = [
  {
    title: 'AA Main',
    backendUrl:
      'https://docs.google.com/spreadsheets/d/1CjP4-tsqIRz4cAVIJJTuGDe5XkGd8HKLvjC-mwAInWM/edit?gid=276645807#gid=276645807',
    websiteUrl:
      'https://script.google.com/macros/s/AKfycbyi6bQY75e1Yb2lE-5R2ParXMbkvHwaSna42QcqzkTLJpGnTuOZHXHB1p5g88WhoxjIzg/exec',
  },
  {
    title: 'Player Hub',
    backendUrl:
      'https://docs.google.com/spreadsheets/d/1QlP9a5xQwU792o1ZQAX7-LizcCyyHn5gpoNIAIbQzGc/edit?gid=305617656#gid=305617656',
    websiteUrl:
      'https://script.google.com/macros/s/AKfycbw9H9eA5kn5f1hs7GAAeSb6MqZ19cs3UIhQsWoSvwSve8-jdTj0BmuNKPUyWX4KxWHH3g/exec',
  },
  {
    title: 'FURYANS Dashboard',
    backendUrl:
      'https://docs.google.com/spreadsheets/d/1uY52KzW2FCT8PigKBkodyddQfWqTcj8eDoyx0MKGWPs/edit?gid=793343621#gid=793343621',
    websiteUrl:
      'https://script.google.com/macros/s/AKfycby6YxH_GpHHJ7YTEUTD56SKY0x3j3LEBSMMQjvTabhvpG9wSnsu1E6huhNGh52nmS8hcg/exec',
  },
];

export const SPREADSHEET_ID = '1uY52KzW2FCT8PigKBkodyddQfWqTcj8eDoyx0MKGWPs';

/**
 * Sample preview dataset reflecting the exact schema returned by getDashboardData()
 * in the user's Google Apps Script backend. Used only for browser design preview.
 */
export const PREVIEW_DASHBOARD_DATA: DashboardData = {
  lastSync: 'Dec 23, 18:15:02',
  name: 'FURYAN_Commander',
  id: '2481920',
  level: 74,
  status: 'Okay',
  energy: 145,
  energyMax: 150,
  nerve: 62,
  nerveMax: 85,
  happy: 4920,
  happyMax: 5025,
  life: 6410,
  lifeMax: 6410,
  cdDrug: 14280,
  cdMedical: 0,
  cdBooster: 3180,

  company: 'Furyan Logistics Ltd',
  companyPosition: 'Director',
  compFunds: 184500000,
  compSafeFunds: 142150000,
  compIncome: 19450000,
  compWages: 4850000,
  compAdvert: 1200000,
  compProfit: 13400000,
  compPopularity: 98,
  compEfficiency: 96,
  compStockSold: 8140,
  compStockProduced: 8520,
  compStockRemaining: 24680,
  compItemPrice: 2390,

  faction: 'FURYANS',
  factionPosition: 'Co-Leader',
  factRespect: 2841950,
  factMembers: 46,
  factCapacity: 50,

  nwWallet: 18450000,
  nwBank: 2000000000,
  nwVault: 412500000,
  nwItems: 348200000,
  nwProps: 1650000000,
  nwStock: 1285000000,
  netWorth: 5714150000,

  roster: [
    {
      name: 'Valkyrie_IX',
      id: '2710482',
      position: 'Accountant',
      days: 412,
      wage: 550000,
      eff: 142,
      addiction: 0,
      inact: 0,
      lastAction: '14 minutes ago',
    },
    {
      name: 'IronJack',
      id: '2649110',
      position: 'Manager',
      days: 389,
      wage: 620000,
      eff: 158,
      addiction: -2,
      inact: 0,
      lastAction: '3 minutes ago',
    },
    {
      name: 'NovaDrift',
      id: '2812394',
      position: 'Marketer',
      days: 224,
      wage: 475000,
      eff: 129,
      addiction: 0,
      inact: 0,
      lastAction: '1 hour ago',
    },
    {
      name: 'Kestrel_',
      id: '2904411',
      position: 'Salesperson',
      days: 175,
      wage: 425000,
      eff: 118,
      addiction: -5,
      inact: 0,
      lastAction: '2 hours ago',
    },
    {
      name: 'ObsidianRay',
      id: '2531188',
      position: 'Salesperson',
      days: 310,
      wage: 450000,
      eff: 136,
      addiction: 0,
      inact: 0,
      lastAction: '42 minutes ago',
    },
    {
      name: 'Greyhound77',
      id: '3019822',
      position: 'Trainee',
      days: 29,
      wage: 310000,
      eff: 94,
      addiction: -3,
      inact: -12,
      lastAction: '2 days ago',
    },
    {
      name: 'SableFox',
      id: '2788501',
      position: 'Trainer',
      days: 268,
      wage: 510000,
      eff: 147,
      addiction: 0,
      inact: 0,
      lastAction: '8 minutes ago',
    },
    {
      name: 'CinderWolf',
      id: '2619044',
      position: 'Technician',
      days: 342,
      wage: 500000,
      eff: 139,
      addiction: 0,
      inact: 0,
      lastAction: '26 minutes ago',
    },
    {
      name: 'Riftwalker',
      id: '2847719',
      position: 'Technician',
      days: 144,
      wage: 460000,
      eff: 121,
      addiction: 0,
      inact: -4,
      lastAction: 'Offline 1 day',
    },
    {
      name: 'TorqueMax',
      id: '2590013',
      position: 'Worker',
      days: 291,
      wage: 550000,
      eff: 134,
      addiction: 0,
      inact: 0,
      lastAction: '5 minutes ago',
    },
  ],
};

export const PREVIEW_HISTORY_ROWS: DailyHistoryRow[] = [
  // July 2026
  { date: '2026-07-05', income: 16200000, wages: 4700000, advert: 1100000, profit: 10400000, stockSold: 6820, stockProduced: 7100, stockRemaining: 19400, efficiency: 92, popularity: 91 },
  { date: '2026-07-14', income: 16850000, wages: 4700000, advert: 1100000, profit: 11050000, stockSold: 7050, stockProduced: 7250, stockRemaining: 19600, efficiency: 93, popularity: 92 },
  { date: '2026-07-26', income: 17100000, wages: 4700000, advert: 1100000, profit: 11300000, stockSold: 7140, stockProduced: 7400, stockRemaining: 19860, efficiency: 93, popularity: 93 },
  // August 2026
  { date: '2026-08-06', income: 17420000, wages: 4750000, advert: 1150000, profit: 11520000, stockSold: 7310, stockProduced: 7500, stockRemaining: 20450, efficiency: 94, popularity: 94 },
  { date: '2026-08-18', income: 17890000, wages: 4750000, advert: 1150000, profit: 11990000, stockSold: 7480, stockProduced: 7680, stockRemaining: 20920, efficiency: 94, popularity: 94 },
  { date: '2026-08-29', income: 18050000, wages: 4750000, advert: 1150000, profit: 12150000, stockSold: 7540, stockProduced: 7800, stockRemaining: 21180, efficiency: 95, popularity: 95 },
  // September 2026
  { date: '2026-09-07', income: 17900000, wages: 4800000, advert: 1150000, profit: 11950000, stockSold: 7460, stockProduced: 7700, stockRemaining: 21620, efficiency: 94, popularity: 95 },
  { date: '2026-09-19', income: 18340000, wages: 4800000, advert: 1150000, profit: 12390000, stockSold: 7660, stockProduced: 7900, stockRemaining: 22100, efficiency: 95, popularity: 96 },
  { date: '2026-09-28', income: 18610000, wages: 4800000, advert: 1150000, profit: 12660000, stockSold: 7790, stockProduced: 8050, stockRemaining: 22360, efficiency: 95, popularity: 96 },
  // October 2026
  { date: '2026-10-08', income: 18750000, wages: 4820000, advert: 1200000, profit: 12730000, stockSold: 7840, stockProduced: 8150, stockRemaining: 22670, efficiency: 95, popularity: 97 },
  { date: '2026-10-18', income: 19120000, wages: 4820000, advert: 1200000, profit: 13100000, stockSold: 7990, stockProduced: 8300, stockRemaining: 23080, efficiency: 96, popularity: 97 },
  { date: '2026-10-29', income: 18480000, wages: 4820000, advert: 1200000, profit: 12460000, stockSold: 7730, stockProduced: 7950, stockRemaining: 23300, efficiency: 95, popularity: 96 },
  // November 2026
  { date: '2026-11-05', income: 18980000, wages: 4850000, advert: 1200000, profit: 12930000, stockSold: 7940, stockProduced: 8250, stockRemaining: 23610, efficiency: 96, popularity: 97 },
  { date: '2026-11-16', income: 19240000, wages: 4850000, advert: 1200000, profit: 13190000, stockSold: 8050, stockProduced: 8340, stockRemaining: 23900, efficiency: 96, popularity: 98 },
  { date: '2026-11-27', income: 19380000, wages: 4850000, advert: 1200000, profit: 13330000, stockSold: 8100, stockProduced: 8420, stockRemaining: 24220, efficiency: 96, popularity: 98 },
  // December 2026
  { date: '2026-12-10', income: 19090000, wages: 4850000, advert: 1200000, profit: 13040000, stockSold: 7980, stockProduced: 8260, stockRemaining: 24300, efficiency: 96, popularity: 98 },
  { date: '2026-12-22', income: 19210000, wages: 4850000, advert: 1200000, profit: 13160000, stockSold: 8040, stockProduced: 8400, stockRemaining: 24300, efficiency: 96, popularity: 98 },
  { date: '2026-12-23', income: 19450000, wages: 4850000, advert: 1200000, profit: 13400000, stockSold: 8140, stockProduced: 8520, stockRemaining: 24680, efficiency: 96, popularity: 98 },
];

export const PREVIEW_HALLOWEEN_ROWS: HalloweenItemRow[] = [
  { item: 'Bag of Candy Kisses', value: 42500, amount: 28, batches: [10, 18] },
  { item: 'Bag of Tootsie Rolls', value: 38000, amount: 19, batches: [9, 10] },
  { item: 'Box of Chocolate Bars', value: 51000, amount: 14, batches: [6, 8] },
  { item: 'Lollipop', value: 18500, amount: 42, batches: [20, 22] },
  { item: 'Bottle of Mistletoe Madness', value: 685000, amount: 2, batches: [2] },
  { item: 'Feathery Hotel Coupon', value: 14250000, amount: 1, batches: [1] },
];
