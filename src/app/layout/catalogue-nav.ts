import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CATALOGUES, type CataloguePage } from '../data/catalogue';

/** The list beside the Components and Charts pages. Only the group you are in is open. */
@Component({
  selector: 'sg-catalogue-nav',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  host: { class: 'sticky toc' },
  template: `
    <nav class="stack-tight stack" [attr.aria-label]="catalogue().title">
      <a
        class="nav-link"
        [routerLink]="['/', page()]"
        [attr.aria-current]="current() ? null : 'page'"
        >All {{ catalogue().title.toLowerCase() }}</a
      >
      @for (g of catalogue().groups; track g.slug) {
        <a
          class="nav-link"
          [routerLink]="['/', page(), g.slug]"
          [attr.aria-current]="g.slug === current() ? 'page' : null"
          >{{ g.name }}</a
        >
        @if (g.slug === current()) {
          <ul class="toc-items" role="list">
            @for (e of g.items; track e.id) {
              <li>
                <a [routerLink]="['/', page(), g.slug]" [fragment]="e.id">{{ e.name }}</a>
              </li>
            }
          </ul>
        }
      }
    </nav>
  `,
})
export class CatalogueNav {
  readonly page = input.required<CataloguePage>();
  /** The slug of the open group. */
  readonly current = input<string>();
  protected readonly catalogue = computed(() => CATALOGUES[this.page()]);
}
