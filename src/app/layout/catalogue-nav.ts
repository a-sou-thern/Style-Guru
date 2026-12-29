import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CATALOGUES, type CataloguePage } from '../data/catalogue';

/** The list beside the Components, Shop, Content and Charts pages. Only the group you are in is open. */
@Component({
  selector: 'sg-catalogue-nav',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  host: { class: 'sticky toc' },
  template: `
    <nav class="side-nav" [attr.aria-label]="catalogue().title">
      <ul class="side-nav-list" role="list">
        <li>
          <a
            class="side-nav-link"
            [routerLink]="['/', page()]"
            [attr.aria-current]="current() ? null : 'page'"
            >All {{ catalogue().title.toLowerCase() }}</a
          >
        </li>
        @for (g of catalogue().groups; track g.slug) {
          <li>
            <a
              class="side-nav-link"
              [routerLink]="['/', page(), g.slug]"
              [attr.aria-current]="g.slug === current() ? 'page' : null"
              >{{ g.name }}</a
            >
            <div class="side-nav-sub">
              <ul class="side-nav-list" role="list">
                @for (e of g.items; track e.id) {
                  <li>
                    <a
                      class="side-nav-link"
                      [routerLink]="['/', page(), g.slug]"
                      [fragment]="e.id"
                      >{{ e.name }}</a
                    >
                  </li>
                }
              </ul>
            </div>
          </li>
        }
      </ul>
    </nav>
  `,
})
export class CatalogueNav {
  readonly page = input.required<CataloguePage>();
  /** The slug of the open group. */
  readonly current = input<string>();
  protected readonly catalogue = computed(() => CATALOGUES[this.page()]);
}
