import type { QuickLinkGroup } from '../types';

export const SPREADSHEET_ID = '1uY52KzW2FCT8PigKBkodyddQfWqTcj8eDoyx0MKGWPs';

export const DEFAULT_APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycby6YxH_GpHHJ7YTEUTD56SKY0x3j3LEBSMMQjvTabhvpG9wSnsu1E6huhNGh52nmS8hcg/exec';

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
    websiteUrl: DEFAULT_APPS_SCRIPT_URL,
  },
];
