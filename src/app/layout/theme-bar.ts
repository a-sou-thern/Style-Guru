import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { THEMES, Theme } from '../shared/theme';
import { Icon } from '../shared/icon';

/** The showcase's own control: switch theme and light/dark. Not part of a shop. */
@Component({
  selector: 'sg-theme-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon],
  template: `
    <div class="theme-bar container no-print">
      <span class="label muted">Theme</span>
      <div class="segmented" role="group" aria-label="Theme">
        @for (t of themes; track t.id) {
          <button
            type="button"
            [attr.aria-pressed]="theme.theme() === t.id"
            [title]="t.note"
            (click)="theme.theme.set(t.id)"
          >
            {{ t.name }}
          </button>
        }
      </div>
      <button
        type="button"
        class="icon-button icon-button-expand"
        (click)="theme.toggleMode()"
        [attr.aria-pressed]="theme.mode() === 'dark'"
      >
        <sg-icon [name]="theme.mode() === 'dark' ? 'moon' : 'sun'" />
        <span class="icon-button-label">Dark mode</span>
      </button>
    </div>
  `,
})
export class ThemeBar {
  protected readonly theme = inject(Theme);
  protected readonly themes = THEMES;
}
