import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { EXAMPLES, type Example } from './examples';

/** Each is an address too. Shop's isn't /shop, because the example shop lives there. */
export type CataloguePage = 'components' | 'shop-components' | 'content' | 'charts';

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

/** What the Components, Shop, Content and Charts pages hold. Each group has a page of its own. */
export const CATALOGUES: Record<CataloguePage, Catalogue> = {
  components: {
    title: 'Components',
    lead: 'Plain HTML and Style-Guru classes. Open one to try it and copy its code.',
    groups: [
      group('Actions', 'Buttons and the things you press.'),
      group('Forms', 'Fields, choices and quantities.'),
      group('Navigation', 'Getting around the site.'),
      group('Feedback', 'Alerts, progress, drawers and dialogs.'),
    ],
  },
  'shop-components': {
    title: 'Shop',
    lead: 'The parts that sell: plain HTML and Style-Guru classes. Open one to try it and copy its code.',
    groups: [
      group('Products', 'Cards, prices and pickers.'),
      group('Bag and checkout', 'What is in the bag, and the steps to pay.'),
    ],
  },
  content: {
    title: 'Content',
    lead: 'Words, pictures and tables, in plain HTML and Style-Guru classes. Open one to copy its code.',
    groups: [
      group('Page sections', 'Headings, cards and the blocks that make up a page.'),
      group('Reading and reference', 'Answers, notes, code, progress and tables.'),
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

/** Groups that became sections of their own. */
const MOVED: Record<string, CataloguePage> = { shop: 'shop-components', content: 'content' };

/**
 * Keeps old links working. Every example used to be on one page, so /components#buttons now goes to
 * /components/actions#buttons. Shop and Content used to be groups of
 * Components. A group that doesn't exist goes to the gallery.
 */
export function redirectFor(route: ActivatedRouteSnapshot, router: Router): UrlTree | true {
  const { queryParams, fragment } = route;
  const page = route.data['page'] as CataloguePage;
  const slug = route.params['group'] as string | undefined;
  if (slug) {
    if (CATALOGUES[page].groups.some((g) => g.slug === slug)) return true;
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
  if (!slug) return true;
  const moved = page === 'components' ? MOVED[slug] : undefined;
  return router.createUrlTree(['/', moved ?? page], { queryParams });
}
