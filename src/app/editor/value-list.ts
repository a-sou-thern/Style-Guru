import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import contract from '../../../styles/tokens.json';
import { ThemeEditor } from './theme-editor';
import { FONTS, keywords, type Token } from './theme-files';

/** Every value of some token groups, to change one at a time. Folded away until it's wanted. */
@Component({
  selector: 'sg-value-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <details class="value-list">
      <summary class="label">{{ title() }} ({{ tokens().length }})</summary>
      <ul role="list">
        @for (t of tokens(); track t.name) {
          <li class="value-row">
            <label [for]="'value' + t.name">
              <span class="small">{{ t.use }}</span>
              <code class="muted">{{ t.name }}</code>
            </label>
            <div class="stack-tight stack">
              @if (options(t); as list) {
                <select
                  class="select input-s"
                  [id]="'value' + t.name"
                  (change)="change(t.name, $event)"
                >
                  @for (o of list; track o.value) {
                    <option [value]="o.value" [selected]="o.value === values()[t.name]">
                      {{ o.name }}
                    </option>
                  }
                </select>
              } @else {
                <input
                  class="input input-s"
                  spellcheck="false"
                  autocomplete="off"
                  [id]="'value' + t.name"
                  [value]="values()[t.name]"
                  [attr.aria-invalid]="bad() === t.name"
                  [attr.aria-describedby]="bad() === t.name ? 'error' + t.name : null"
                  (change)="change(t.name, $event)"
                />
              }
              @if (bad() === t.name) {
                <p class="field-error" [id]="'error' + t.name">
                  Not a value this can use. It was {{ values()[t.name] }}
                </p>
              }
              @if (editor.isChosen(t.name)) {
                <button
                  class="button button-link small"
                  type="button"
                  (click)="bad.set(''); editor.reset(t.name)"
                >
                  Reset<span class="sr-only"> {{ t.use }}</span>
                </button>
              }
            </div>
          </li>
        }
      </ul>
    </details>
  `,
})
export class ValueList {
  protected readonly editor = inject(ThemeEditor);
  readonly title = input.required<string>();
  /** The start of each token group's name in styles/tokens.json. */
  readonly groups = input.required<string[]>();
  protected readonly values = this.editor.values;
  protected readonly bad = signal('');
  protected readonly tokens = computed<Token[]>(() =>
    contract.groups
      .filter((g) => this.groups().some((name) => g.name.startsWith(name)))
      .flatMap((g) => g.tokens),
  );

  protected options(t: Token): { name: string; value: string }[] | null {
    const own = this.values()[t.name];
    if (t.type === 'keyword') return keywords(t.name).map((k) => ({ name: k, value: k }));
    if (t.type !== 'font') return null;
    const first = own.split(',')[0];
    return FONTS.map((f) => ({
      name: f.name,
      value: f.stack.split(',')[0] === first ? own : f.stack,
    }));
  }

  protected change(token: string, event: Event): void {
    const value = (event.target as HTMLInputElement | HTMLSelectElement).value;
    this.bad.set(this.editor.set(token, value) ? '' : token);
  }
}
