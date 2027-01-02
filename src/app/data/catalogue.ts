import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { EXAMPLES, type Example } from './examples';

/** Each is an address too. Shop's isn't /shop, because the example shop lives there. */
export type CataloguePage = 'interface' | 'content' | 'shop-components' | 'charts';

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

/** What the Interface, Content, Shop and Charts pages hold. Each group has a page of its own. */
export const CATALOGUES: Record<CataloguePage, Catalogue> = {
  interface: {
    title: 'Interface',
    lead: 'The parts every site needs, in plain HTML and Style-Guru classes. Open one to try it and copy its code.',
    groups: [
      group('Buttons', 'The things you press.'),
      group('Forms', 'The things you fill in and choose.'),
      group('Menus', 'The ways into a site, across the top or down the side.'),
      group('Page links', 'Where you are, and where to go next.'),
      group('Messages', 'What just happened, and what to do about it.'),
      group('Progress', 'How far along something is.'),
      group('Pop-ups', 'What opens over the page.'),
    ],
  },
  content: {
    title: 'Content',
    lead: 'Words, cards, tables and icons, in plain HTML and Style-Guru classes. Open one to copy its code.',
    groups: [
      group('Headings and cards', 'What introduces a page and leads into it.'),
      group('Articles and guides', 'What helps people read, follow and look things up.'),
      group(
        'Icons',
        'One 24px set, drawn in the text colour. The theme sets the line weight and the line ends.',
      ),
    ],
  },
  'shop-components': {
    title: 'Shop',
    lead: 'The parts that sell, in plain HTML and Style-Guru classes. Open one to try it and copy its code.',
    groups: [
      group('Products', 'Finding, comparing and choosing.'),
      group('Bag and checkout', 'What is in the bag, and the steps to pay.'),
    ],
  },
  charts: {
    title: 'Charts',
    lead: 'Angular components that draw from your data, in three sizes. Open one to read its values and copy its code.',
    groups: [
      group('Key figures', 'Single numbers, goals and exact values.'),
      group('Trends', 'What changed, and where it is heading.'),
      group('Comparisons', 'Amounts, gaps and shares.'),
      group('Relationships', 'Where things cluster, rank and connect.'),
    ],
  },
};

/** Examples that were split up: the old name, and the part to open instead. */
const RENAMED: Record<string, string> = { overlays: 'drawer' };

/**
 * Keeps old links working. Interface used to be one page called Components, so /components#buttons
 * now goes to /interface/buttons#buttons. A group that doesn't exist goes to the gallery.
 */
export function redirectFor(route: ActivatedRouteSnapshot, router: Router): UrlTree | true {
  const { queryParams } = route;
  const page = route.data['page'] as CataloguePage;
  const moved = route.data['moved'] === true;
  const slug = route.params['group'] as string | undefined;
  const fragment = route.fragment ? (RENAMED[route.fragment] ?? route.fragment) : undefined;
  if (slug && CATALOGUES[page].groups.some((g) => g.slug === slug)) {
    return moved ? router.createUrlTree(['/', page, slug], { queryParams, fragment }) : true;
  }
  for (const [name, { groups }] of Object.entries(CATALOGUES)) {
    const home = groups.find((g) => g.items.some((e) => e.id === fragment));
    if (home) return router.createUrlTree(['/', name, home.slug], { queryParams, fragment });
  }
  return moved || slug ? router.createUrlTree(['/', page], { queryParams }) : true;
}

/** The name of a group, for the browser tab. */
export const groupName = (page: CataloguePage, slug: string): string =>
  CATALOGUES[page].groups.find((g) => g.slug === slug)?.name ?? CATALOGUES[page].title;
