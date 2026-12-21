import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** An icon from styles/icons/icons.svg. Decorative: the button or text beside it says what it is. */
@Component({
  selector: 'sg-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `<svg class="icon" [class]="extra()" aria-hidden="true" focusable="false">
    <use [attr.href]="'icons.svg#' + name()"></use>
  </svg>`,
})
export class Icon {
  readonly name = input.required<string>();
  readonly extra = input('');
}
