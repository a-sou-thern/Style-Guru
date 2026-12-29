import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
} from '@angular/core';
import { Icon } from '../shared/icon';
import { hex } from './colour';
import { ThemeEditor } from './theme-editor';
import { TOKENS } from './theme-files';

const NAMES: Record<string, string> = {
  bg: 'Background',
  'text muted': 'Secondary text',
  line: 'Lines',
};

/** One colour on Foundations. While editing it can be picked or typed, and says if it's readable. */
@Component({
  selector: 'sg-colour-value',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon],
  template: `
    @if (editor.editing()) {
      @if (solid()) {
        <input
          type="color"
          class="token-chip"
          [value]="value()"
          [attr.aria-label]="token() + ', pick a colour'"
          (input)="pick($event)"
        />
      } @else {
        <div class="token-chip" [style.background]="'var(' + token() + ')'"></div>
      }
      <b class="small">{{ name() }}</b>
      <input
        class="input input-s token-code"
        spellcheck="false"
        autocomplete="off"
        [value]="draft()"
        [attr.aria-label]="token() + ', colour code'"
        [attr.aria-invalid]="bad()"
        [attr.aria-describedby]="bad() ? token() + '-error' : null"
        (input)="type($event)"
        (blur)="draft.set(value())"
      />
      <code class="muted">{{ token() }}</code>
      @if (bad()) {
        <p class="field-error" [id]="token() + '-error'">Use a code like #1a2b3c</p>
      }
      @if (check(); as c) {
        <p class="token-check small" [class.is-low]="!c.ok">
          <sg-icon [name]="c.ok ? 'check' : 'alert'" />
          <span
            ><span class="numeric">{{ ratio(c.ratio) }}</span>
            {{ c.ok ? 'readable' : 'hard to read' }}</span
          >
        </p>
        @if (!c.ok) {
          <button
            class="button button-s button-outline"
            type="button"
            (click)="editor.set(token(), c.suggestion)"
          >
            Use {{ c.suggestion }}
          </button>
        }
      }
      @if (editor.isChosen(token())) {
        <button class="button button-link small" type="button" (click)="editor.reset(token())">
          Reset<span class="sr-only"> {{ name() }}</span>
        </button>
      }
    } @else {
      <div class="token-chip" [style.background]="'var(' + token() + ')'"></div>
      <code>{{ token() }}</code>
      <span class="numeric small muted">{{ value() }}</span>
      <span class="small">{{ use() }}</span>
    }
  `,
  host: { class: 'token-swatch' },
})
export class ColourValue {
  protected readonly editor = inject(ThemeEditor);
  readonly token = input.required<string>();
  protected readonly use = computed(() => TOKENS[this.token()].use);
  /** --color-accent-soft becomes "Accent soft". */
  protected readonly name = computed(() => {
    const words = this.token().replace('--color-', '').replaceAll('-', ' ');
    return NAMES[words] ?? words.charAt(0).toUpperCase() + words.slice(1);
  });
  protected readonly value = computed(() => this.editor.values()[this.token()]);
  /** The see-through backdrop can be typed, but a colour picker can't hold it. */
  protected readonly solid = computed(() => hex(this.value()) !== null);
  protected readonly check = computed(() => this.editor.checks()[this.token()]);
  /** What is in the box, which may be half typed. */
  protected readonly draft = linkedSignal(() => this.value());
  protected readonly bad = linkedSignal({ source: this.value, computation: () => false });

  /** 4.48 is under 4.5, so round down. */
  protected ratio(n: number): string {
    return `${(Math.floor(n * 10) / 10).toFixed(1)}:1`;
  }

  protected pick(event: Event): void {
    this.editor.set(this.token(), (event.target as HTMLInputElement).value);
  }

  protected type(event: Event): void {
    const text = (event.target as HTMLInputElement).value;
    const used = this.editor.set(this.token(), text);
    this.draft.set(text);
    this.bad.set(!used);
  }
}
