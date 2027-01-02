import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  computed,
  inject,
  output,
  signal,
} from '@angular/core';
import { Icon } from '../shared/icon';
import { Theme } from '../shared/theme';
import { ThemeEditor } from './theme-editor';

/**
 * Stays at the foot of the window while editing: undo, reset, theme files in and out, and the same
 * Done as the button at the top. It wears the theme's other mode so it stands apart from the page.
 */
@Component({
  selector: 'sg-edit-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon],
  template: `
    <div class="container edit-bar-inner">
      <div class="edit-state" role="status">
        <b>Editing {{ editor.name() }}</b> {{ editor.changes() }}
        @if (editor.problems(); as low) {
          @if (low.length) {
            <span class="edit-bar-low"
              ><sg-icon name="alert" />{{
                low.length === 1 ? '1 colour is' : low.length + ' colours are'
              }}
              hard to read</span
            >
          }
        }
      </div>
      <div class="button-row">
        <button
          class="icon-button icon-button-expand"
          type="button"
          [disabled]="!editor.canUndo()"
          (click)="editor.undo()"
        >
          <sg-icon name="return" /><span class="icon-button-label">Undo</span>
        </button>
        <button
          class="icon-button icon-button-expand"
          type="button"
          [disabled]="!editor.count()"
          (click)="editor.resetAll()"
        >
          <sg-icon name="refresh" /><span class="icon-button-label">Reset all</span>
        </button>
        <button class="icon-button icon-button-expand" type="button" (click)="picker.click()">
          <sg-icon name="upload" /><span class="icon-button-label">Open a file</span>
        </button>
        <input
          #picker
          hidden
          type="file"
          accept=".css,text/css"
          aria-label="Theme file"
          (change)="open(picker)"
        />
      </div>
      <form (submit)="download($event)">
        <label class="sr-only" for="theme-name">Theme name</label>
        <div class="input-group">
          <input
            class="input input-s"
            id="theme-name"
            placeholder="Theme name"
            spellcheck="false"
            autocomplete="off"
            [value]="name()"
            [attr.aria-invalid]="!!error()"
            aria-describedby="edit-bar-note"
            (input)="rename($event)"
          />
          <button class="button button-s button-outline" type="submit">
            <sg-icon name="download" extra="icon-lead" /> Download
          </button>
        </div>
      </form>
      <button class="button button-s edit-bar-done" type="button" (click)="done.emit()">
        <sg-icon name="check" extra="icon-lead" /> Done
      </button>
      <p
        id="edit-bar-note"
        class="small"
        [class.field-error]="error()"
        aria-live="polite"
        [textContent]="error() || note()"
      ></p>
    </div>
  `,
  host: {
    id: 'edit-bar',
    class: 'edit-bar',
    role: 'region',
    'aria-label': 'Editing tools',
    '[attr.data-theme]': 'theme.theme()',
    '[attr.data-mode]': 'other()',
  },
})
export class EditBar {
  protected readonly editor = inject(ThemeEditor);
  protected readonly theme = inject(Theme);
  readonly done = output();
  protected readonly other = computed(() => (this.theme.mode() === 'dark' ? 'light' : 'dark'));
  private readonly doc = inject(DOCUMENT);
  protected readonly name = signal('my-theme');
  protected readonly note = signal('');
  protected readonly error = signal('');

  protected rename(event: Event): void {
    this.name.set((event.target as HTMLInputElement).value);
    this.error.set('');
  }

  protected async open(picker: HTMLInputElement): Promise<void> {
    const chosen = picker.files?.[0];
    if (!chosen) return;
    this.error.set('');
    this.note.set(this.editor.open(await chosen.text()));
    // So the same file can be opened again after a change.
    picker.value = '';
  }

  protected download(event: Event): void {
    event.preventDefault();
    const name = this.name().trim().toLowerCase().replace(/\s+/g, '-');
    if (!/^[a-z][a-z0-9-]*$/.test(name)) {
      this.error.set('Start the name with a letter, then use letters, numbers and hyphens.');
      return;
    }
    const url = URL.createObjectURL(new Blob([this.editor.download(name)], { type: 'text/css' }));
    const link = this.doc.createElement('a');
    link.href = url;
    link.download = `${name}.css`;
    link.click();
    URL.revokeObjectURL(url);
    this.note.set(`Downloaded ${name}.css.`);
  }
}
