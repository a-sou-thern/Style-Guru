import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { ThemeEditor, type Scale } from './theme-editor';
import { FONTS } from './theme-files';

interface Slider {
  key: string;
  name: string;
  min: number;
  max: number;
  step: number;
  unit: '%' | 'px';
}

const SLIDERS: Record<string, Slider[]> = {
  type: [{ key: 'scale-type', name: 'Text size', min: 85, max: 125, step: 5, unit: '%' }],
  space: [{ key: 'scale-space', name: 'Space', min: 50, max: 150, step: 10, unit: '%' }],
  shape: [
    { key: '--radius-control', name: 'Button corners', min: 0, max: 28, step: 1, unit: 'px' },
    { key: '--radius-surface', name: 'Card corners', min: 0, max: 32, step: 1, unit: 'px' },
    { key: '--border-width', name: 'Line width', min: 1, max: 3, step: 1, unit: 'px' },
  ],
  motion: [
    { key: 'scale-motion', name: 'Time each move takes', min: 50, max: 200, step: 10, unit: '%' },
  ],
};
const FONT_FIELDS = [
  { key: '--font-text', name: 'Text font' },
  { key: '--font-display', name: 'Heading font' },
  { key: '--font-numeric', name: 'Number font' },
];

/** The few controls that matter most in one section of Foundations. */
@Component({
  selector: 'sg-main-values',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (section() === 'type') {
      @for (f of fontFields; track f.key) {
        <div class="field">
          <label class="label" [for]="'edit' + f.key">{{ f.name }}</label>
          <select class="select" [id]="'edit' + f.key" (change)="setFont(f.key, $event)">
            @for (font of fonts; track font.name) {
              <option [value]="font.stack" [selected]="sameFont(font.stack, f.key)">
                {{ font.name }}
              </option>
            }
          </select>
        </div>
      }
    }
    @for (s of sliders(); track s.key) {
      <div class="field">
        <div class="range-head">
          <label class="label" [for]="'edit' + s.key">{{ s.name }}</label>
          <output [attr.for]="'edit' + s.key">{{ amount(s) }}{{ s.unit }}</output>
        </div>
        <input
          class="range"
          type="range"
          [id]="'edit' + s.key"
          [min]="s.min"
          [max]="s.max"
          [step]="s.step"
          [value]="amount(s)"
          [attr.aria-valuetext]="amount(s) + s.unit"
          (input)="slide(s, $event)"
        />
      </div>
    }
  `,
  host: { class: 'main-values' },
})
export class MainValues {
  private readonly editor = inject(ThemeEditor);
  readonly section = input.required<'type' | 'space' | 'shape' | 'motion'>();
  protected readonly sliders = computed(() => SLIDERS[this.section()]);
  protected readonly fontFields = FONT_FIELDS;
  protected readonly fonts = FONTS;

  protected amount(s: Slider): number {
    return s.unit === '%'
      ? Math.round(this.editor.scale(s.key as Scale) * 100)
      : parseFloat(this.editor.values()[s.key]);
  }

  protected slide(s: Slider, event: Event): void {
    const n = (event.target as HTMLInputElement).valueAsNumber;
    this.editor.set(s.key, s.unit === '%' ? String(n / 100) : `${n}px`);
  }

  protected sameFont(stack: string, key: string): boolean {
    return this.editor.values()[key].split(',')[0] === stack.split(',')[0];
  }

  protected setFont(key: string, event: Event): void {
    this.editor.set(key, (event.target as HTMLSelectElement).value);
  }
}
