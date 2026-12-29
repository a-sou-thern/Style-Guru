import type { NumberFormat } from './types';

const cache = new Map<string, Intl.NumberFormat>();

/** Writes a number for reading. A missing number is written as "No data". */
export function formatNumber(
  value: number | null | undefined,
  format: NumberFormat,
  locale: string,
): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return 'No data';
  const key = locale + JSON.stringify(format);
  let f = cache.get(key);
  if (!f) cache.set(key, (f = new Intl.NumberFormat(locale, format)));
  return f.format(value);
}

/** Axis numbers: in full below 10,000, then short (10K, 1.5M). One style for the whole axis. */
export function axisFormat(format: NumberFormat, ticks: readonly number[]): NumberFormat {
  const largest = Math.max(...ticks.map(Math.abs));
  const step = ticks.length > 1 ? Math.abs(ticks[1] - ticks[0]) : largest;
  if (largest >= 10_000) {
    return { ...format, notation: 'compact', minimumFractionDigits: 0, maximumFractionDigits: 1 };
  }
  // Only as many decimals as the steps need. Percent style multiplies by 100, so it needs two fewer.
  const scale = format.style === 'percent' ? step * 100 : step;
  const digits = scale >= 1 || scale === 0 ? 0 : Math.min(6, Math.ceil(-Math.log10(scale) - 1e-9));
  const whole = Number.isInteger(+scale.toFixed(6));
  return {
    ...format,
    minimumFractionDigits: 0,
    maximumFractionDigits: whole ? 0 : Math.max(1, digits),
  };
}

/** The change from one number to another, in percent. Null when there is nothing to compare with. */
export function percentChange(
  now: number | null | undefined,
  before: number | null | undefined,
): number | null {
  if (now === null || now === undefined || !before) return null;
  return ((now - before) / Math.abs(before)) * 100;
}
