/** Every chart comes in three sizes. The theme sets what they measure (--chart-s, -m and -l). */
export type ChartSize = 's' | 'm' | 'l';

/** Whether a rise is good news. 'none' shows the direction without judging it. */
export type GoodWhen = 'up' | 'down' | 'none';

/** How to write numbers: the options of Intl.NumberFormat, such as { style: 'currency', currency: 'GBP' }. */
export type NumberFormat = Intl.NumberFormatOptions;

/** One line, or one colour of bar. */
export interface ChartSeries {
  name: string;
  /** One value for each label. Use null where there is no reading: the line breaks, the bar is left out. */
  values: readonly (number | null)[];
  /** Draws it in grey, as something to compare against: last year, the plan, the average. */
  compare?: boolean;
  /**
   * Which of the five chart colours to use. Colours follow the order of the series unless you set
   * this. Set it when a filter can hide a series, so the others keep their colours.
   */
  color?: 1 | 2 | 3 | 4 | 5;
}

/** A range round a line, one low and one high for each label. */
export interface ChartBand {
  name: string;
  low: readonly (number | null)[];
  high: readonly (number | null)[];
}

/** One part of a whole. */
export interface SharePart {
  name: string;
  value: number;
  /** Draws it in grey: "Other", "Not known". */
  compare?: boolean;
  /** Which chart colour to use, if not the next one. */
  color?: 1 | 2 | 3 | 4 | 5;
}

/** One dot on a quadrant chart. */
export interface QuadrantPoint {
  name: string;
  x: number;
  y: number;
}

/** A fixed line across the chart, such as a target or a limit. */
export interface ChartReference {
  name: string;
  value: number;
}
