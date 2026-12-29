import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { THEMES, Theme, type ThemeName } from '../shared/theme';
import { Icon } from '../shared/icon';

/** The showcase's own control: switch theme and light/dark. Not part of a shop. */
@Component({
  selector: 'sg-theme-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon],
  host: { class: 'theme-picker' },
  template: `
    <select class="select input-s" aria-label="Theme" (change)="pick($event)">
      @for (t of themes; track t.id) {
        <option [value]="t.id" [selected]="theme.theme() === t.id">
          {{ t.name }}{{ theme.edits()[t.id] ? ', edited' : '' }}
        </option>
      }
    </select>
    <button
      type="button"
      class="icon-button icon-button-expand keep-compact"
      (click)="theme.toggleMode()"
      [attr.aria-pressed]="theme.mode() === 'dark'"
    >
      <sg-icon [name]="theme.mode() === 'dark' ? 'moon' : 'sun'" />
      <span class="icon-button-label">Dark mode</span>
    </button>
  `,
})
export class ThemePicker {
  protected readonly theme = inject(Theme);
  protected readonly themes = THEMES;

  protected pick(event: Event): void {
    this.theme.theme.set((event.target as HTMLSelectElement).value as ThemeName);
  }
}
