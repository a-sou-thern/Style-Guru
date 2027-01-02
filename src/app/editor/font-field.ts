import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  ElementRef,
  computed,
  inject,
  input,
  type OnDestroy,
  signal,
  viewChild,
} from '@angular/core';
import { ThemeEditor } from './theme-editor';
import { FONT_KINDS, FONTS, type Font } from './theme-files';

const first = (stack: string) => stack.split(',')[0];
const ORDER = FONT_KINDS.flatMap((k) => k.fonts);

/**
 * Chooses a font from a list where each one is drawn in itself. Moving through the list tries the
 * font on the page; Enter or a click keeps it, and Escape or a click elsewhere puts the old one back.
 */
@Component({
  selector: 'sg-font-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="label" [id]="id() + '-label'">{{ name() }}</span>
    <button
      #button
      class="select font-button"
      type="button"
      role="combobox"
      aria-haspopup="listbox"
      [id]="id()"
      [style.font-family]="chosen().stack"
      [attr.aria-labelledby]="id() + '-label'"
      [attr.aria-expanded]="open()"
      [attr.aria-controls]="id() + '-list'"
      [attr.aria-activedescendant]="open() ? optionId(active()) : null"
      (click)="open() ? close() : show()"
      (keydown)="onKey($event)"
      (blur)="close()"
    >
      {{ chosen().name }}
    </button>
    @if (open()) {
      <!-- Pressing the list must not take the focus from the button. -->
      <div
        class="font-list"
        role="listbox"
        tabindex="-1"
        [id]="id() + '-list'"
        [attr.aria-labelledby]="id() + '-label'"
        (mousedown)="$event.preventDefault()"
      >
        @for (kind of kinds; track kind.name) {
          <div role="group" [attr.aria-label]="kind.name">
            <div class="font-kind label muted" aria-hidden="true">{{ kind.name }}</div>
            @for (font of kind.fonts; track font.name) {
              <!-- eslint-disable-next-line @angular-eslint/template/click-events-have-key-events, @angular-eslint/template/interactive-supports-focus -- the button takes the keys -->
              <div
                class="font-option"
                role="option"
                [id]="optionId(font)"
                [class.is-active]="font === active()"
                [attr.aria-selected]="font === chosen()"
                [style.font-family]="font.stack"
                (mousemove)="try(font)"
                (click)="keep(font)"
              >
                <span class="font-name">{{ font.name }}</span>
                <span class="font-sample" aria-hidden="true">{{ sample() }}</span>
              </div>
            }
          </div>
        }
      </div>
    }
  `,
  host: { class: 'field font-field' },
})
export class FontField implements OnDestroy {
  private readonly editor = inject(ThemeEditor);
  private readonly doc = inject(DOCUMENT);
  private readonly button = viewChild.required<ElementRef<HTMLButtonElement>>('button');
  /** The font token this sets. */
  readonly token = input.required<string>();
  readonly name = input.required<string>();
  readonly sample = input.required<string>();
  protected readonly id = computed(() => 'edit' + this.token());
  protected readonly kinds = FONT_KINDS;
  protected readonly open = signal(false);
  protected readonly chosen = computed(() => {
    const stack = this.editor.values()[this.token()];
    return (
      FONTS.find((f) => first(f.stack) === first(stack)) ?? {
        name: first(stack).replaceAll("'", ''),
        stack,
      }
    );
  });
  protected readonly active = signal<Font>(ORDER[0]);
  private typed = '';
  private typedAt = 0;

  ngOnDestroy(): void {
    this.wear(null);
  }

  protected optionId(font: Font): string {
    return `${this.id()}-${font.name.toLowerCase().replaceAll(' ', '-')}`;
  }

  protected show(): void {
    this.typed = '';
    this.active.set(this.chosen());
    this.open.set(true);
    this.reveal();
    setTimeout(() =>
      this.doc.getElementById(this.id() + '-list')?.scrollIntoView({ block: 'nearest' }),
    );
  }

  protected close(): void {
    if (!this.open()) return;
    this.open.set(false);
    this.wear(null);
  }

  /** Shows a font on the page without choosing it. */
  protected try(font: Font): void {
    if (font === this.active()) return;
    this.active.set(font);
    // Wait for the file, so the page changes once and this field can hold its place.
    const ready = this.doc.fonts?.load(`1em ${first(font.stack)}`) ?? Promise.resolve();
    ready
      .catch(() => undefined)
      .then(() => {
        if (this.open() && font === this.active()) this.wear(font.stack);
      });
  }

  protected keep(font: Font): void {
    this.open.set(false);
    if (font !== this.chosen()) this.editor.set(this.token(), font.stack);
    this.wear(null);
  }

  protected onKey(event: KeyboardEvent): void {
    const at = ORDER.indexOf(this.active());
    const to: Record<string, number> = {
      ArrowDown: Math.min(at + 1, ORDER.length - 1),
      ArrowUp: Math.max(at - 1, 0),
      Home: 0,
      End: ORDER.length - 1,
    };
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (!this.open()) {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      this.show();
    } else if (event.key in to) {
      this.try(ORDER[to[event.key]]);
      this.reveal();
    } else if (event.key === 'Enter' || event.key === ' ') {
      this.keep(this.active());
    } else if (event.key === 'Escape') {
      this.close();
    } else if (event.key.length === 1) {
      this.find(event);
    } else {
      return;
    }
    event.preventDefault();
  }

  /** Typing the start of a name goes to it. */
  private find({ key, timeStamp }: KeyboardEvent): void {
    this.typed = timeStamp - this.typedAt < 700 ? this.typed + key : key;
    this.typedAt = timeStamp;
    const font = ORDER.find((f) => f.name.toLowerCase().startsWith(this.typed.toLowerCase()));
    if (!font) return;
    this.try(font);
    this.reveal();
  }

  /** Puts a font on the page, keeping this field still while the text around it changes size. */
  private wear(stack: string | null): void {
    const { documentElement: root, defaultView: view } = this.doc;
    if (!stack && !root.style.getPropertyValue(this.token())) return;
    const button = this.button().nativeElement;
    const before = button.getBoundingClientRect().top;
    root.style.overflowAnchor = 'none';
    if (stack) root.style.setProperty(this.token(), stack);
    else root.style.removeProperty(this.token());
    const moved = button.getBoundingClientRect().top - before;
    if (moved) view?.scrollBy({ top: moved, behavior: 'instant' });
    if (!stack) root.style.overflowAnchor = '';
  }

  /** Scrolls the list, not the page, to the font in use. */
  private reveal(): void {
    setTimeout(() => {
      const option = this.doc.getElementById(this.optionId(this.active()));
      const list = option?.closest('.font-list');
      if (!option || !list) return;
      const [o, l] = [option.getBoundingClientRect(), list.getBoundingClientRect()];
      // Leave room for the name of the kind above the first font.
      if (o.top - o.height < l.top) list.scrollTop += o.top - o.height - l.top;
      else if (o.bottom > l.bottom) list.scrollTop += o.bottom - l.bottom;
    });
  }
}
