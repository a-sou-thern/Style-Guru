import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { EXAMPLES, type Example } from './examples';

export type CataloguePage = 'components' | 'charts';

export interface CatalogueGroup {
  name: Example['group'];
  note: string;
  /** The last part of the group's address, such as over-time. */
  slug: string;
  items: Example[];
}
export interface Catalogue {
  title: string;
  lead: string;
  groups: CatalogueGroup[];
}

const group = (name: Example['group'], note: string): CatalogueGroup => ({
  name,
  note,
  slug: name.toLowerCase().replaceAll(' ', '-'),
  items: EXAMPLES.filter((e) => e.group === name),
});

/** What the Components and Charts pages hold. Each group has a page of its own. */
export const CATALOGUES: Record<CataloguePage, Catalogue> = {
  components: {
    title: 'Components',
    lead: 'Plain HTML and Style-Guru classes. Open one to try it and copy its code.',
    groups: [
      group('Actions', 'Buttons and the things you press.'),
      group('Forms', 'Fields, choices and quantities.'),
      group('Shop', 'Cards, prices, pickers and the bag.'),
      group('Navigation', 'Getting around the site.'),
      group('Feedback', 'Alerts, progress, drawers and dialogs.'),
      group('Content', 'Words, pictures and tables.'),
    ],
  },
  charts: {
    title: 'Charts',
    lead: 'Angular components that draw from your data, in three sizes. Open one to read its values and copy its code.',
    groups: [
      group('Numbers', 'Single figures, goals and exact values.'),
      group('Over time', 'What changed, and where it is heading.'),
      group('Side by side', 'Amounts, gaps and shares.'),
      group('Patterns and links', 'Where things cluster, rank and connect.'),
    ],
  },
};

/**
 * Keeps old links working. Every example used to be on one page, so /components#buttons now goes to
 * /components/actions#buttons. A group that doesn't exist goes to the gallery.
 */
export function redirectFor(route: ActivatedRouteSnapshot, router: Router): UrlTree | true {
  const { queryParams, fragment } = route;
  const page = route.data['page'] as CataloguePage;
  const slug = route.params['group'] as string | undefined;
  if (slug) {
    const known = CATALOGUES[page].groups.some((g) => g.slug === slug);
    return known || router.createUrlTree(['/', page], { queryParams });
  }
  for (const [name, { groups }] of Object.entries(CATALOGUES)) {
    const home = groups.find((g) => g.items.some((e) => e.id === fragment));
    if (home) {
      return router.createUrlTree(['/', name, home.slug], {
        queryParams,
        fragment: fragment ?? undefined,
      });
    }
  }
  return true;
}
