/** Made-up figures for the example dashboard, the report and the Components page. */
export const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export const VISITORS = [
  28400, 27100, 31900, 33800, 32600, 36200, 35100, 33700, 39800, 41600, 42900, 48210,
];
export const VISITORS_BEFORE = [
  24100, 25600, 26900, 28800, 30200, 29700, 27400, 28900, 32800, 34100, 36700, 38900,
];
export const SIGN_UPS = [610, 588, 702, 741, 735, 846, 802, 779, 958, 1012, 1067, 1199];
export const SIGN_UPS_BEFORE = [520, 541, 560, 602, 655, 640, 588, 621, 730, 768, 822, 871];
/** Hours until the first reply. */
export const REPLY = [5.1, 5.4, 4.8, 4.6, 4.7, 4.1, 4.3, 4.4, 3.6, 3.3, 3.0, 3.2];
export const REPLY_BEFORE = [6.2, 6.0, 6.1, 5.8, 5.9, 5.5, 5.7, 5.6, 5.2, 5.3, 5.0, 4.9];
/** People who said they were satisfied, in percent. */
export const HAPPY = [86, 85, 87, 88, 87, 89, 88, 88, 90, 91, 92, 91];
export const HAPPY_BEFORE = [82, 83, 82, 84, 85, 84, 85, 86, 85, 86, 87, 86];
export const SOLVED = [310, 298, 342, 356, 361, 388, 372, 365, 421, 446, 468, 493];
export const FOLLOW_UP = [122, 131, 118, 109, 114, 98, 104, 101, 87, 82, 74, 79];

/** Each channel's visitors by month. Together they make VISITORS. */
export const CHANNELS: { name: string; visits: number[]; before: number[] }[] = split([
  { name: 'Search', from: 0.44, to: 0.41 },
  { name: 'Direct', from: 0.27, to: 0.22 },
  { name: 'Email', from: 0.12, to: 0.21 },
  { name: 'Social', from: 0.12, to: 0.09 },
  { name: 'Partner sites', from: 0.05, to: 0.07 },
]);

function split(shares: { name: string; from: number; to: number }[]) {
  const of = (total: number, i: number, s: { from: number; to: number }) =>
    Math.round(total * (s.from + ((s.to - s.from) * i) / 11));
  return shares.map((s) => ({
    name: s.name,
    visits: VISITORS.map((v, i) => of(v, i, s)),
    before: VISITORS_BEFORE.map((v, i) => of(v, i, { from: s.from, to: s.from })),
  }));
}

export const sum = (values: readonly number[]) => values.reduce((a, b) => a + b, 0);
export const mean = (values: readonly number[]) => sum(values) / values.length;

/** Visitors so far this year, then a forecast from August, with how sure it is. */
export const FORECAST = [
  28400, 27100, 31900, 33800, 32600, 36200, 35100, 36400, 38200, 40100, 41800, 43900,
];
export const FORECAST_LOW = [
  null,
  null,
  null,
  null,
  null,
  null,
  35100,
  34900,
  35600,
  36200,
  36700,
  37400,
];
export const FORECAST_HIGH = [
  null,
  null,
  null,
  null,
  null,
  null,
  35100,
  37900,
  40800,
  44000,
  46900,
  50400,
];

/** Seconds for each page to load. */
export const PAGES = ['Home', 'Search', 'Article', 'Contact', 'Account'];
export const LOAD_BEFORE = [3.1, 4.2, 2.4, 1.9, 3.6];
export const LOAD_AFTER = [1.4, 2.0, 1.5, 2.1, 1.8];

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const HOURS = [
  '8am',
  '9am',
  '10am',
  '11am',
  '12pm',
  '1pm',
  '2pm',
  '3pm',
  '4pm',
  '5pm',
  '6pm',
  '7pm',
];
/** Visits in each hour of each day. */
export const VISITS = [
  [42, 88, 121, 134, 96, 71, 92, 98, 84, 66, 41, 28],
  [39, 95, 138, 149, 103, 78, 101, 106, 91, 70, 44, 31],
  [45, 91, 127, 141, 99, 80, 97, 103, 88, 72, 47, 33],
  [41, 86, 119, 132, 94, 75, 90, 95, 82, 64, 45, 36],
  [36, 74, 102, 110, 81, 62, 70, 68, 52, 40, 30, 22],
  [9, 18, 31, 40, 44, 41, 38, 33, 27, 21, 16, 12],
  [7, 14, 26, 35, 39, 42, 45, 43, 38, 34, 29, 20],
];

/** Ideas scored from 0 to 10. */
export const IDEAS = [
  { name: 'Better search', x: 3, y: 9 },
  { name: 'Saved lists', x: 2, y: 6.4 },
  { name: 'New app', x: 9, y: 8.4 },
  { name: 'Live chat', x: 6.6, y: 6.6 },
  { name: 'New icons', x: 1.6, y: 2.2 },
  { name: 'Print styles', x: 3.6, y: 3.4 },
  { name: 'Own video player', x: 8.4, y: 2.4 },
];

export const SYSTEMS = [
  'Website',
  'Accounts',
  'Search',
  'Content',
  'Email',
  'Payments',
  'Reports',
  'Images',
  'Sign-in',
  'Newsletter',
];
export const SYSTEM_LINKS: [string, string][] = [
  ['Website', 'Accounts'],
  ['Website', 'Search'],
  ['Website', 'Content'],
  ['Website', 'Payments'],
  ['Website', 'Reports'],
  ['Accounts', 'Sign-in'],
  ['Accounts', 'Email'],
  ['Payments', 'Email'],
  ['Payments', 'Reports'],
  ['Search', 'Content'],
  ['Content', 'Images'],
  ['Email', 'Newsletter'],
];
