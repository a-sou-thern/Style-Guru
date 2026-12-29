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
