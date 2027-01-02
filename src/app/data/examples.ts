/**
 * The component catalogue: each entry is plain HTML that uses only Style-Guru classes. The
 * Interface, Content and Shop pages show it live and print the same HTML to copy. Interactive bits use data-demo
 * attributes, which the page wires up for the demo; a real site does that in its own components.
 */
export type ChartDemoName =
  | 'metric'
  | 'sparkline'
  | 'line'
  | 'line-several'
  | 'bar'
  | 'bar-across'
  | 'ring'
  | 'data-table'
  | 'range'
  | 'before-after'
  | 'share'
  | 'heatmap'
  | 'quadrant'
  | 'nodes';

export interface Example {
  id: string;
  name: string;
  group:
    | 'Buttons'
    | 'Forms'
    | 'Menus'
    | 'Page links'
    | 'Messages'
    | 'Progress'
    | 'Pop-ups'
    | 'Headings and cards'
    | 'Articles and guides'
    | 'Icons'
    | 'Products'
    | 'Bag and checkout'
    | 'Key figures'
    | 'Trends'
    | 'Comparisons'
    | 'Relationships';
  note: string;
  /** The code to copy: HTML, or an Angular template for an example that has a demo. */
  html: string;
  /** The code to copy, where it isn't all of the HTML. */
  code?: string;
  /** Shown by the ChartDemo component instead of as plain HTML. */
  demo?: ChartDemoName;
}

const i = (name: string, extra = '') =>
  `<svg class="icon${extra ? ' ' + extra : ''}" aria-hidden="true"><use href="icons.svg#${name}"></use></svg>`;

/** Icons with their names, and the code for one of them. */
const icons = (names: string) => ({
  html: `<ul class="icon-grid" role="list">${names
    .split(' ')
    .map((name) => `<li>${i(name)}<code class="small">${name}</code></li>`)
    .join('')}</ul>`,
  code: `<!-- Change the name after # for another icon. -->\n${i(names.split(' ')[0])}`,
});
const art = (h = 'var(--color-surface)') =>
  `<div style="width:100%;height:100%;background:${h}"></div>`;

export const EXAMPLES: Example[] = [
  // ---------- Buttons ----------
  {
    id: 'buttons',
    name: 'Button styles',
    group: 'Buttons',
    note: 'Hover to see the fill slide in, press to feel it give. One accent button per screen.',
    html: `<div class="button-row">
  <button class="button button-accent">Add to bag</button>
  <button class="button">Checkout ${i('arrow-right', 'icon-trail')}</button>
  <button class="button button-outline">${i('heart', 'icon-lead')} Save for later</button>
  <button class="button button-ghost">Cancel</button>
  <button class="button button-danger">Remove</button>
  <a class="button button-link" href="#buttons">View details ${i('arrow-right', 'icon-trail')}</a>
</div>`,
  },
  {
    id: 'button-sizes',
    name: 'Sizes and states',
    group: 'Buttons',
    note: 'Small 32px, medium 44px (the minimum tap target), large 56px. Click "Pay" to see loading.',
    html: `<div class="button-row">
  <button class="button button-s">Small</button>
  <button class="button">Medium</button>
  <button class="button button-l">Large</button>
  <button class="button" disabled>Disabled</button>
  <button class="button button-accent" data-demo="loading">Pay £245.00</button>
</div>
<div style="margin-top: var(--space-3); max-width: 24rem">
  <button class="button button-accent button-l button-block">${i('lock', 'icon-lead')} Pay securely</button>
</div>`,
  },
  {
    id: 'icon-buttons',
    name: 'Icon buttons',
    group: 'Buttons',
    note: 'Icons first, words on hover: hover or tab to each to see its label open out. On touch screens the label shows.',
    html: `<div class="button-row">
  <button class="icon-button icon-button-expand">${i('search')}<span class="icon-button-label">Search</span></button>
  <button class="icon-button icon-button-expand" aria-pressed="false" data-demo="toggle">${i('heart')}<span class="icon-button-label">Save</span></button>
  <button class="icon-button icon-button-expand">${i('user')}<span class="icon-button-label">Account</span></button>
  <button class="icon-button icon-button-expand">${i('bag')}<span class="icon-button-label">Bag</span><span class="count" aria-hidden="true">2</span></button>
  <button class="icon-button icon-button-filled icon-button-expand">${i('plus')}<span class="icon-button-label">Add to bag</span></button>
  <button class="icon-button icon-button-accent icon-button-round icon-button-expand">${i('arrow-right')}<span class="icon-button-label">Next</span></button>
  <button class="icon-button icon-button-expand">${i('close')}<span class="icon-button-label">Close</span></button>
  <button class="icon-button" aria-label="Share" disabled>${i('share')}</button>
</div>`,
  },
  {
    id: 'segmented',
    name: 'Segmented control',
    group: 'Buttons',
    note: 'Two to four options, one chosen.',
    html: `<div class="button-row">
<div class="segmented" role="group" aria-label="View">
  <button aria-pressed="true" data-demo="single">${i('grid')}<span class="sr-only">Grid</span></button>
  <button aria-pressed="false" data-demo="single">${i('list')}<span class="sr-only">List</span></button>
</div>
<div class="segmented" role="group" aria-label="Delivery">
  <button aria-pressed="true" data-demo="single">Delivery</button>
  <button aria-pressed="false" data-demo="single">Collect</button>
  <button aria-pressed="false" disabled>Locker</button>
</div>
</div>`,
  },

  // ---------- Forms ----------
  {
    id: 'inputs',
    name: 'Text fields',
    group: 'Forms',
    note: 'Label above, hint or error below. The border firms up on focus.',
    html: `<div class="grid">
  <div class="field">
    <label class="label" for="ex-email">Email</label>
    <input class="input" id="ex-email" type="email" placeholder="you@example.com" aria-describedby="ex-email-hint" />
    <p class="field-hint" id="ex-email-hint">We'll send your receipt here.</p>
  </div>
  <div class="field">
    <label class="label" for="ex-post">Postcode</label>
    <input class="input" id="ex-post" value="SW1A 0" aria-invalid="true" aria-describedby="ex-post-error" />
    <p class="field-error" id="ex-post-error">${i('alert')} Enter a full postcode</p>
  </div>
  <div class="field">
    <label class="label" for="ex-country">Country</label>
    <select class="select" id="ex-country"><option>United Kingdom</option><option>Ireland</option><option>France</option></select>
  </div>
  <div class="field">
    <label class="label" for="ex-note">Gift note</label>
    <textarea class="input" id="ex-note" placeholder="Optional"></textarea>
  </div>
</div>`,
  },
  {
    id: 'input-sizes',
    name: 'Text field sizes',
    group: 'Forms',
    note: 'Small 32px for dense filters, default 44px, large 56px for a main search or sign-up.',
    html: `<div class="stack">
  <div class="field">
    <label class="label" for="ex-size-s">Small</label>
    <input class="input input-s" id="ex-size-s" placeholder="Promo code" />
  </div>
  <div class="field">
    <label class="label" for="ex-size-m">Default</label>
    <input class="input" id="ex-size-m" placeholder="Email address" />
  </div>
  <div class="field">
    <label class="label" for="ex-size-l">Large</label>
    <input class="input input-l" id="ex-size-l" placeholder="Search the shop" />
  </div>
</div>`,
  },
  {
    id: 'password',
    name: 'Password field',
    group: 'Forms',
    note: 'The eye shows or hides what was typed. Its label changes to match, for screen readers.',
    html: `<div class="field" style="max-width: 24rem">
  <label class="label" for="ex-pw">Password</label>
  <div class="input-reveal">
    <input class="input" id="ex-pw" type="password" value="correct horse" autocomplete="current-password" />
    <button class="icon-button" type="button" aria-label="Show password" data-demo="reveal">${i('eye')}</button>
  </div>
  <p class="field-hint">At least 8 characters.</p>
</div>`,
  },
  {
    id: 'search',
    name: 'Search',
    group: 'Forms',
    note: 'A field with an icon in it.',
    html: `<div class="search">${i('search')}<input class="input" type="search" placeholder="Search" aria-label="Search" /></div>`,
  },
  {
    id: 'quantity',
    name: 'Quantity',
    group: 'Forms',
    note: 'Buttons for one more or one less, or type a number.',
    html: `<div class="stepper" data-demo="stepper"><button aria-label="Less" aria-disabled="true">${i('minus')}</button><input type="number" value="1" min="1" max="9" aria-label="Quantity" /><button aria-label="More">${i('plus')}</button></div>`,
  },
  {
    id: 'slider',
    name: 'Slider',
    group: 'Forms',
    note: 'For an amount where trying it matters more than typing it. The value shows as it moves.',
    html: `<div class="field" style="max-width: 24rem" data-demo="slider">
  <div class="range-head"><label class="label" for="ex-range">Text size</label><output for="ex-range">110%</output></div>
  <input class="range" id="ex-range" type="range" min="80" max="120" value="110" />
</div>`,
  },
  {
    id: 'choices',
    name: 'Checkboxes, radios and switches',
    group: 'Forms',
    note: 'Native controls in the theme, with room to tap.',
    html: `<div class="stack-tight stack">
  <label class="check"><input type="checkbox" checked /> Email me when it's back in stock</label>
  <label class="check"><input type="radio" name="ex-r" checked /> Ship to my address</label>
  <label class="check"><input type="radio" name="ex-r" /> Ship somewhere else</label>
  <label class="switch"><input type="checkbox" role="switch" checked /> Gift wrap</label>
  <label class="check"><input type="checkbox" disabled /> Engraving, sold out</label>
  <label class="switch"><input type="checkbox" role="switch" disabled /> Collect in store</label>
</div>`,
  },
  {
    id: 'options',
    name: 'Option cards',
    group: 'Forms',
    note: 'Radio choices as tiles, for delivery and payment.',
    html: `<fieldset class="field-group stack-tight stack">
  <legend class="label">Delivery</legend>
  <label class="option"><input type="radio" name="ex-d" checked /><span class="option-body"><b>Standard</b><span class="muted small">3 to 5 working days</span></span><span class="price">Free</span></label>
  <label class="option"><input type="radio" name="ex-d" /><span class="option-body"><b>Next day</b><span class="muted small">Order by 8pm</span></span><span class="price">£6.00</span></label>
  <label class="option"><input type="radio" name="ex-d" disabled /><span class="option-body"><b>Collect</b><span class="small">Not available for this order</span></span><span class="price">Free</span></label>
</fieldset>`,
  },
  {
    id: 'validation',
    name: 'Valid and invalid',
    group: 'Forms',
    note: 'A field or a choice can be right as well as wrong: a checked promo code, a quiz answer. Both say so in words, not only colour.',
    html: `<div class="stack">
  <div class="grid">
    <div class="field">
      <label class="label" for="ex-promo-ok">Promo code</label>
      <input class="input" id="ex-promo-ok" value="WINTER10" data-valid="true" aria-describedby="ex-promo-ok-msg" />
      <p class="field-success" id="ex-promo-ok-msg">${i('check-circle')} 10% off applied</p>
    </div>
    <div class="field">
      <label class="label" for="ex-promo-bad">Promo code</label>
      <input class="input" id="ex-promo-bad" value="WINTER1" aria-invalid="true" aria-describedby="ex-promo-bad-msg" />
      <p class="field-error" id="ex-promo-bad-msg">${i('alert')} That code has expired</p>
    </div>
    <div class="field">
      <label class="label" for="ex-day">Delivery day</label>
      <select class="select" id="ex-day" aria-invalid="true" aria-describedby="ex-day-msg"><option>Choose a day</option><option>Monday</option><option>Tuesday</option></select>
      <p class="field-error" id="ex-day-msg">${i('alert')} Choose a day</p>
    </div>
  </div>
  <fieldset class="field-group stack-tight stack">
    <legend class="label">Which file holds the words on the page?</legend>
    <label class="option" data-valid="true"><input type="radio" name="ex-q" checked /><span class="option-body"><b>home.json</b><span class="field-success">${i('check-circle')} Correct</span></span></label>
    <label class="option" data-valid="false"><input type="radio" name="ex-q" /><span class="option-body"><b>style.json</b><span class="field-error">${i('x-circle')} That one holds the colours</span></span></label>
  </fieldset>
</div>`,
  },
  {
    id: 'newsletter',
    name: 'Newsletter sign-up',
    group: 'Forms',
    note: 'One field, one button.',
    html: `<form class="newsletter" data-demo="form">
  <label class="label" for="ex-nl">New things, once a month</label>
  <div class="input-group"><input class="input" id="ex-nl" type="email" placeholder="Email" /><button class="button" type="submit">${i('arrow-right')}<span class="sr-only">Sign up</span></button></div>
</form>`,
  },

  // ---------- Menus ----------
  {
    id: 'nav',
    name: 'Header links',
    group: 'Menus',
    note: 'An underline draws in on hover and stays on the current page.',
    html: `<nav class="cluster" style="gap: var(--space-4)" aria-label="Example">
  <a class="nav-link" href="#nav" aria-current="page">Audio</a><a class="nav-link" href="#nav">Home</a><a class="nav-link" href="#nav">Kitchen</a><a class="nav-link" href="#nav">Wear</a>
</nav>`,
  },
  {
    id: 'mega',
    name: 'Mega menu',
    group: 'Menus',
    note: 'A full-width panel under the header: columns of links and a space for one feature. Click Audio to open it.',
    html: `<div style="min-height: 20rem"><div style="position: relative">
  <nav class="cluster" style="gap: var(--space-4)" aria-label="Example">
    <button class="nav-link" aria-expanded="true" aria-controls="ex-mega" data-demo="mega">Audio</button><a class="nav-link" href="#mega">Home</a><a class="nav-link" href="#mega">Kitchen</a>
  </nav>
  <div class="mega" id="ex-mega" data-open="true"><div class="container mega-inner">
    <div class="mega-col"><p class="label muted">Audio</p><a href="#mega">Speakers</a><a href="#mega">Radios</a><a href="#mega">Headphones</a></div>
    <div class="mega-col"><p class="label muted">Lighting</p><a href="#mega">Desk lamps</a><a href="#mega">Floor lamps</a></div>
    <div class="mega-col"><p class="label muted">Care</p><a href="#mega">Cables</a><a href="#mega">Cleaning</a></div>
    <div class="mega-col"><p class="label muted">New in</p><a href="#mega">Column speaker</a><p class="muted">Room-filling sound from a slim case.</p></div>
  </div></div>
</div></div>`,
  },
  {
    id: 'side-nav',
    name: 'Side navigation, line',
    group: 'Menus',
    note: 'For guides, help and account pages. A section opens when you are in it. Pick a page to see it.',
    html: `<div class="with-sidebar">
  <nav class="side-nav" aria-label="Line example" data-demo="side-nav">
    <ul class="side-nav-list" role="list">
      <li><a class="side-nav-link" href="#side-nav">Overview</a></li>
      <li><a class="side-nav-link" href="#side-nav">Reports</a>
        <div class="side-nav-sub"><ul class="side-nav-list" role="list">
          <li><a class="side-nav-link" href="#side-nav">This month</a></li>
          <li><a class="side-nav-link" href="#side-nav" aria-current="page">This year</a></li>
          <li><a class="side-nav-link" href="#side-nav">By channel</a></li>
        </ul></div></li>
      <li><a class="side-nav-link" href="#side-nav">People <span class="side-nav-state">4</span></a>
        <div class="side-nav-sub"><ul class="side-nav-list" role="list">
          <li><a class="side-nav-link" href="#side-nav">Everyone</a></li>
          <li><a class="side-nav-link" href="#side-nav">Teams</a></li>
        </ul></div></li>
      <li><a class="side-nav-link" aria-disabled="true">Billing <span class="side-nav-state">${i('lock')}</span></a></li>
    </ul>
  </nav>
  <div class="stack"><p class="title">The page</p><p class="muted">It sits beside its navigation, or under it on a phone.</p></div>
</div>`,
  },
  {
    id: 'side-nav-rail',
    name: 'Side navigation, rail',
    group: 'Menus',
    note: 'For apps and dashboards. Icons open out to show their names. A line under an icon marks your place in its section.',
    html: `<div class="with-sidebar">
  <nav class="side-nav side-nav-rail" aria-label="Rail example" data-demo="side-nav">
    <ul class="side-nav-list" role="list">
      <li><a class="side-nav-link" href="#side-nav-rail">${i('home')}<span class="side-nav-name">Overview</span></a></li>
      <li><a class="side-nav-link" href="#side-nav-rail">${i('chart')}<span class="side-nav-name">Reports</span></a>
        <div class="side-nav-sub"><ul class="side-nav-list" role="list">
          <li><a class="side-nav-link" href="#side-nav-rail"><span class="side-nav-name">This month</span></a></li>
          <li><a class="side-nav-link" href="#side-nav-rail" aria-current="page"><span class="side-nav-name">This year</span></a></li>
          <li><a class="side-nav-link" href="#side-nav-rail"><span class="side-nav-name">By channel</span></a></li>
        </ul></div></li>
      <li><a class="side-nav-link" href="#side-nav-rail">${i('user')}<span class="side-nav-name">People</span><span class="side-nav-state">4</span></a>
        <div class="side-nav-sub"><ul class="side-nav-list" role="list">
          <li><a class="side-nav-link" href="#side-nav-rail"><span class="side-nav-name">Everyone</span></a></li>
          <li><a class="side-nav-link" href="#side-nav-rail"><span class="side-nav-name">Teams</span></a></li>
        </ul></div></li>
      <li><a class="side-nav-link" href="#side-nav-rail">${i('settings')}<span class="side-nav-name">Settings</span></a></li>
    </ul>
    <button class="side-nav-link side-nav-pin" type="button" aria-pressed="false" data-demo="toggle">${i('chevron-right')}<span class="side-nav-name">Keep open</span></button>
  </nav>
  <div class="stack"><p class="title">The page</p><p class="muted">It doesn't move when the rail opens, unless you keep it open.</p></div>
</div>`,
  },

  // ---------- Page links ----------
  {
    id: 'breadcrumb',
    name: 'Breadcrumb',
    group: 'Page links',
    note: 'Where this page sits. The last step is the page you are on.',
    html: `<nav class="breadcrumb" aria-label="Breadcrumb"><ol><li><a href="#breadcrumb">Home</a></li><li><a href="#breadcrumb">Audio</a></li><li><a aria-current="page">Column speaker</a></li></ol></nav>`,
  },
  {
    id: 'tabs',
    name: 'Tabs',
    group: 'Page links',
    note: 'For switching between views of the same thing. The arrow keys move between them.',
    html: `<div class="tabs" role="tablist" aria-label="Product information">
  <button class="tab" role="tab" id="ex-tab-1" aria-controls="ex-panel-1" aria-selected="true" data-demo="tab">Details</button>
  <button class="tab" role="tab" id="ex-tab-2" aria-controls="ex-panel-2" aria-selected="false" tabindex="-1" data-demo="tab">Delivery</button>
  <button class="tab" role="tab" id="ex-tab-3" aria-controls="ex-panel-3" aria-selected="false" tabindex="-1" data-demo="tab">Reviews (42)</button>
  <button class="tab" role="tab" aria-selected="false" tabindex="-1" disabled>Manual</button>
</div>
<div style="padding-top: var(--space-3)">
  <p role="tabpanel" id="ex-panel-1" aria-labelledby="ex-tab-1">Recycled aluminium, made to be repaired.</p>
  <p role="tabpanel" id="ex-panel-2" aria-labelledby="ex-tab-2" hidden>Arrives in 3 to 5 working days.</p>
  <p role="tabpanel" id="ex-panel-3" aria-labelledby="ex-tab-3" hidden>4.5 out of 5 stars.</p>
</div>`,
  },
  {
    id: 'pagination',
    name: 'Pagination',
    group: 'Page links',
    note: 'Page numbers use the numeric font, so they line up.',
    html: `<nav class="pagination" aria-label="Pages">
  <a class="icon-button" href="#pagination" aria-label="Previous page">${i('arrow-left')}</a>
  <a class="page-link" href="#pagination" aria-current="page">1</a><a class="page-link" href="#pagination">2</a><a class="page-link" href="#pagination">3</a>
  <a class="icon-button" href="#pagination" aria-label="Next page">${i('arrow-right')}</a>
</nav>`,
  },
  {
    id: 'prev-next',
    name: 'Previous and next',
    group: 'Page links',
    note: 'Two big links at the end of an article, a guide or a gallery. When there is no earlier or later page, the link is shown as unavailable.',
    html: `<div class="stack">
  <nav class="prev-next" aria-label="More guides">
    <a class="prev-next-link" href="#prev-next" rel="prev"><span class="label muted">${i('arrow-left')} Previous</span><span class="prev-next-title">Choosing a lamp</span></a>
    <a class="prev-next-link prev-next-forward" href="#prev-next" rel="next"><span class="label muted">Next ${i('arrow-right')}</span><span class="prev-next-title">Caring for brass</span></a>
  </nav>
  <nav class="prev-next" aria-label="First guide">
    <span class="prev-next-link" aria-disabled="true"><span class="label muted">${i('arrow-left')} Previous</span><span class="prev-next-title">This is the first guide</span></span>
    <a class="prev-next-link prev-next-forward" href="#prev-next" rel="next"><span class="label muted">Next ${i('arrow-right')}</span><span class="prev-next-title">Choosing a lamp</span></a>
  </nav>
</div>`,
  },

  // ---------- Messages ----------
  {
    id: 'alerts',
    name: 'Alerts',
    group: 'Messages',
    note: 'A coloured edge and a light wash. Words first, colour second.',
    html: `<div class="stack-tight stack">
  <div class="alert alert-info" role="status">${i('info')}<p>Orders placed after 8pm ship the next day.</p></div>
  <div class="alert alert-success" role="status">${i('check')}<p><b>Saved.</b> Your address is updated.</p></div>
  <div class="alert alert-warning" role="status">${i('alert')}<p>Only 3 left in this colour.</p></div>
  <div class="alert alert-danger" role="alert">${i('alert')}<p>Your card was declined. Try another card.</p></div>
</div>`,
  },
  {
    id: 'toast',
    name: 'Toast',
    group: 'Messages',
    note: 'A short message that rises in and leaves by itself. Click the button to try it.',
    html: `<button class="button button-outline" data-demo="toast">${i('bag')} Add to bag</button>`,
  },
  {
    id: 'badges',
    name: 'Badges',
    group: 'Messages',
    note: 'One or two words that mark a card or a picture.',
    html: `<div class="cluster"><span class="badge">Limited</span><span class="badge badge-new">New</span><span class="badge badge-sale">Sale</span><span class="badge badge-quiet">Made to order</span></div>`,
  },
  {
    id: 'empty-state',
    name: 'Empty state',
    group: 'Messages',
    note: 'Says what is missing, and what to do next.',
    html: `<div class="empty">${i('bag')}<p class="title">Your bag is empty</p><p class="muted">Things you add will show here.</p><a class="button" href="#empty-state">Browse the shop</a></div>`,
  },

  // ---------- Progress ----------
  {
    id: 'loading',
    name: 'Loading',
    group: 'Progress',
    note: 'Grey shapes hold the place while content loads. Use the spinner when the shape is not known.',
    html: `<div class="grid">
  <div class="stack-tight stack" aria-hidden="true">
    <div class="skeleton" style="aspect-ratio: 4 / 5"></div>
    <div class="skeleton" style="height: var(--space-3); width: 70%"></div>
    <div class="skeleton" style="height: var(--space-3); width: 40%"></div>
  </div>
  <div class="empty"><span class="spinner" role="status" aria-label="Loading"></span><p class="muted small">Loading</p></div>
</div>`,
  },
  {
    id: 'progress-bar',
    name: 'Progress bar',
    group: 'Progress',
    note: 'How close something is to done. Here, how close the bag is to free delivery.',
    html: `<div class="stack-tight stack" style="max-width: 24rem">
  <p class="small">£60.00 away from free delivery</p>
  <div class="progress" role="progressbar" aria-valuenow="76" aria-valuemin="0" aria-valuemax="100" aria-label="Free delivery" style="--value: 76"></div>
</div>`,
  },
  {
    id: 'status-list',
    name: 'Status list',
    group: 'Progress',
    note: 'Where each step stands: done, current, upcoming or locked. For order tracking, checklists and roadmaps. A title can be a link.',
    html: `<ol class="status-list">
  <li class="status-item is-done"><span class="status-marker">${i('check')}</span><div class="status-body"><p class="status-title">Order placed</p><p class="status-note">Mon 12 Dec</p></div></li>
  <li class="status-item is-done"><span class="status-marker">${i('check')}</span><div class="status-body"><p class="status-title">Packed</p><p class="status-note">Tue 13 Dec</p></div></li>
  <li class="status-item" aria-current="step"><span class="status-marker">3</span><div class="status-body"><p class="status-title"><a href="#status-list">On its way</a></p><p class="status-note">Tracking updates every few hours</p></div></li>
  <li class="status-item"><span class="status-marker">4</span><div class="status-body"><p class="status-title">Delivered</p></div></li>
  <li class="status-item is-locked" aria-disabled="true"><span class="status-marker">${i('lock')}</span><div class="status-body"><p class="status-title">Leave a review</p><p class="status-note">Opens once it arrives</p></div></li>
</ol>`,
  },

  // ---------- Pop-ups ----------
  {
    id: 'drawer',
    name: 'Drawer',
    group: 'Pop-ups',
    note: 'A panel from the side, for filters, a menu or the bag. Built on the native dialog element, so focus and Escape work for free.',
    html: `<button class="button button-outline" data-demo="open" data-target="ex-drawer">Open drawer</button>
<dialog class="drawer" id="ex-drawer" aria-labelledby="ex-drawer-t">
  <div class="drawer-head"><h2 class="label" id="ex-drawer-t">Filters</h2><button class="icon-button" aria-label="Close" data-demo="close">${i('close')}</button></div>
  <div class="drawer-body stack" style="padding-block: var(--space-4)"><label class="check"><input type="checkbox" /> In stock</label><label class="check"><input type="checkbox" /> On sale</label></div>
  <div class="drawer-foot"><button class="button button-block" data-demo="close">Show 24 results</button></div>
</dialog>`,
  },
  {
    id: 'dialog',
    name: 'Dialog',
    group: 'Pop-ups',
    note: 'Asks one question before going on. Built on the native dialog element, so focus and Escape work for free.',
    html: `<button class="button button-outline" data-demo="open" data-target="ex-dialog">Open dialog</button>
<dialog class="dialog" id="ex-dialog" aria-labelledby="ex-dialog-t">
  <div class="dialog-body"><h2 class="title" id="ex-dialog-t">Remove this item?</h2><p class="muted">You can add it again later.</p>
  <div class="button-row"><button class="button button-danger" data-demo="close">Remove</button><button class="button button-ghost" data-demo="close">Keep it</button></div></div>
</dialog>`,
  },
  {
    id: 'tooltip',
    name: 'Tooltip',
    group: 'Pop-ups',
    note: 'A few words about an icon or a term, on hover or keyboard focus.',
    html: `<span class="tooltip tooltip-start" data-tip="Free returns within 30 days"><button class="icon-button" aria-label="Returns">${i('return')}</button></span>`,
  },

  // ---------- Headings and cards ----------
  {
    id: 'section-header',
    name: 'Section header',
    group: 'Headings and cards',
    note: 'A number or letter, then a title and subtitle. The marker is as tall as the two lines together, in any theme.',
    html: `<div class="stack-loose stack">
  <header class="section-header">
    <span class="section-marker">1</span>
    <div class="section-header-text">
      <h2 class="section-title">Delivery</h2>
      <p class="section-subtitle">Where should we send it?</p>
    </div>
  </header>
  <header class="section-header">
    <span class="section-marker">B</span>
    <div class="section-header-text">
      <h2 class="section-title">Forms</h2>
      <p class="section-subtitle">Fields, choices and quantities.</p>
    </div>
  </header>
</div>`,
  },
  {
    id: 'eyebrow',
    name: 'Eyebrow',
    group: 'Headings and cards',
    note: 'A short overline above a heading: a category, a date or "New". An accent square leads it, in the mono font.',
    html: `<div class="stack-tight stack">
  <p class="eyebrow">Guides</p>
  <h3>Looking after a lamp</h3>
  <p class="muted">Five minutes a year keeps the finish as it was.</p>
</div>`,
  },
  {
    id: 'content-card',
    name: 'Content cards',
    group: 'Headings and cards',
    note: 'A box for one self-contained piece: a guide, a plan, an article. Hover a link card; the other two show selected and unavailable.',
    html: `<div class="grid">
  <a class="card card-link" href="#content-card"><p class="eyebrow">Guide</p><h3 class="card-title">Looking after a lamp</h3><p class="muted">Five minutes a year keeps the finish as it was.</p><div class="card-foot"><span class="muted small">4 min read</span>${i('arrow-right')}</div></a>
  <article class="card" aria-current="true"><p class="eyebrow">Plan</p><h3 class="card-title">Care and repair</h3><p class="muted">Free servicing for five years.</p><div class="card-foot"><span class="muted small">Selected</span>${i('check')}</div></article>
  <article class="card" aria-disabled="true"><p class="eyebrow">Plan</p><h3 class="card-title">Trade account</h3><p class="muted">Opens after your third order.</p><div class="card-foot"><span class="muted small">Locked</span>${i('lock')}</div></article>
</div>`,
  },
  {
    id: 'panel',
    name: 'Panel',
    group: 'Headings and cards',
    note: 'A surface for things that belong together, such as an order summary or a chart.',
    html: `<section class="panel stack" style="max-width: 24rem">
  <h2 class="label">Summary</h2>
  <dl class="summary">
    <div><dt>Plan</dt><dd>Yearly</dd></div>
    <div class="summary-total"><dt>Total</dt><dd>£96.00</dd></div>
  </dl>
</section>`,
  },
  {
    id: 'features',
    name: 'Feature list',
    group: 'Headings and cards',
    note: 'Short facts in a row, separated by hairlines. No icon boxes.',
    html: `<ul class="features" role="list">
  <li>${i('truck')}<b>Free delivery</b><span class="muted small">On orders over £250</span></li>
  <li>${i('return')}<b>30 day returns</b><span class="muted small">Free and easy</span></li>
  <li>${i('lock')}<b>Secure checkout</b><span class="muted small">Card, Apple Pay, Klarna</span></li>
</ul>`,
  },

  // ---------- Articles and guides ----------
  {
    id: 'accordion',
    name: 'Accordion',
    group: 'Articles and guides',
    note: 'Questions and details. The accent plus is the button: it brightens on hover, turns into a minus when open, and the panel eases open where browsers allow.',
    html: `<div class="accordion">
  <details open><summary>Delivery</summary><div class="accordion-body"><p>Free on orders over £250, otherwise £6. Most orders arrive in 3 to 5 working days.</p></div></details>
  <details><summary>Returns</summary><div class="accordion-body"><p>Send it back within 30 days for a full refund.</p></div></details>
  <details><summary>Care</summary><div class="accordion-body"><p>Wipe with a dry cloth.</p></div></details>
</div>`,
  },
  {
    id: 'callout',
    name: 'Callouts',
    group: 'Articles and guides',
    note: 'A note beside the text it explains. Alerts report what just happened; callouts explain.',
    html: `<div class="stack">
  <aside class="callout"><p class="label">Note</p><p>Orders placed before 2pm leave the same day.</p></aside>
  <aside class="callout callout-info"><p class="label">Good to know</p><p>You can change the delivery address until the order ships.</p></aside>
  <aside class="callout callout-success"><p class="label">What you should see</p><p>A green tick next to your order number.</p></aside>
  <aside class="callout callout-warning"><p class="label">Before you start</p><p>Engraved items can't be returned.</p></aside>
  <aside class="callout callout-tip"><p class="label">Tip</p><p>Wipe brass with a dry cloth, never a damp one.</p></aside>
</div>`,
  },
  {
    id: 'code-block',
    name: 'Code block',
    group: 'Articles and guides',
    note: 'A file or a command, with its name and a Copy button. Diff lines show what changed, with a sign as well as a colour.',
    html: `<figure class="code-block">
  <figcaption class="code-block-head"><span class="code-block-name">src/content/home.json</span>
    <button class="button button-s button-ghost" type="button" data-demo="copy-code">${i('copy', 'icon-lead')}<span>Copy</span></button></figcaption>
  <pre class="code-block-body" tabindex="0"><code><span class="code-line">{</span><span class="code-line code-del"><span class="sr-only">Removed: </span>  "heading": "A friendly website"</span><span class="code-line code-add"><span class="sr-only">Added: </span>  "heading": "Fresh bread every morning"</span><span class="code-line">}</span></code></pre>
</figure>`,
  },
  {
    id: 'table',
    name: 'Table',
    group: 'Articles and guides',
    note: 'For specs and order history. Numbers align right.',
    html: `<table class="table">
  <thead><tr><th>Order</th><th>Date</th><th>Status</th><th class="numeric">Total</th></tr></thead>
  <tbody>
    <tr><td>#40118</td><td>12 Dec</td><td><span class="stock stock-in"><span class="dot"></span>Delivered</span></td><td class="numeric">£349.00</td></tr>
    <tr><td>#40211</td><td>19 Dec</td><td><span class="stock stock-low"><span class="dot"></span>On its way</span></td><td class="numeric">£96.00</td></tr>
  </tbody>
</table>`,
  },

  // ---------- Icons ----------
  {
    id: 'icons-getting-around',
    name: 'Getting around',
    group: 'Icons',
    note: 'Finding, opening and moving.',
    ...icons(
      'search menu close filter home grid list dots link external-link arrow-up arrow-right arrow-down arrow-left chevron-up chevron-right chevron-down chevron-left',
    ),
  },
  {
    id: 'icons-shopping',
    name: 'Shopping',
    group: 'Icons',
    note: 'Products, prices and orders.',
    ...icons(
      'bag heart star tag percent gift ruler receipt credit-card package truck return store',
    ),
  },
  {
    id: 'icons-actions',
    name: 'Actions',
    group: 'Icons',
    note: 'What a button does.',
    ...icons(
      'plus minus check edit copy share send bookmark download upload printer refresh settings trash lock eye eye-off zoom-in play',
    ),
  },
  {
    id: 'icons-information',
    name: 'Information',
    group: 'Icons',
    note: 'People, places and what is going on.',
    ...icons(
      'info help alert check-circle x-circle bell shield clock calendar map-pin globe user mail phone chat image chart table sun moon',
    ),
  },

  // ---------- Products ----------
  {
    id: 'product-cards',
    name: 'Product cards',
    group: 'Products',
    note: 'The picture leads. Hover a card: the picture eases in and the add button rises.',
    html: `<div class="grid">
  <article class="product-card">
    <div class="product-card-media">${art('var(--color-surface)')}<span class="badge badge-new">New</span>
      <button class="icon-button product-card-save" aria-label="Save Model One radio" aria-pressed="false" data-demo="toggle">${i('heart')}</button>
      <button class="icon-button icon-button-filled icon-button-expand keep-compact product-card-add">${i('plus')}<span class="icon-button-label">Add to bag</span></button>
    </div>
    <div class="product-card-body">
      <h3 class="product-card-title"><a href="#product-cards">Model One radio</a></h3>
      <p class="sr-only">3 colours</p><div class="swatches swatches-s" aria-hidden="true"><span class="swatch" style="--swatch:#e8e6e1"></span><span class="swatch" style="--swatch:#3b3b3b"></span><span class="swatch" style="--swatch:#c4896b"></span></div>
      <p class="price"><span class="price-now">£189.00</span></p>
    </div>
  </article>
  <article class="product-card">
    <div class="product-card-media">${art('var(--color-accent-soft)')}<span class="badge badge-sale">−20%</span>
      <button class="icon-button product-card-save" aria-label="Save Column speaker" aria-pressed="true" data-demo="toggle">${i('heart')}</button>
      <button class="icon-button icon-button-filled icon-button-expand keep-compact product-card-add">${i('plus')}<span class="icon-button-label">Add to bag</span></button>
    </div>
    <div class="product-card-body">
      <h3 class="product-card-title"><a href="#product-cards">Column speaker</a></h3>
      <p class="rating"><span class="stars" role="img" aria-label="5 out of 5 stars, 42 reviews" style="--rating: 5"></span><span class="muted small">(42)</span></p>
      <p class="price"><span class="price-now price-sale">£640.00</span><s class="price-was">£800.00</s></p>
    </div>
  </article>
</div>`,
  },
  {
    id: 'price-rating',
    name: 'Price, rating and stock',
    group: 'Products',
    note: 'Numbers set in the numeric font so they line up. Low stock pulses gently.',
    html: `<div class="stack">
  <p class="price price-l"><span class="price-now">£1,290.00</span></p>
  <p class="price"><span class="price-now price-sale">£96.00</span><s class="price-was">£120.00</s><span class="badge badge-sale">Save £24</span></p>
  <p class="rating"><span class="stars" role="img" aria-label="4.5 out of 5 stars, 128 reviews" style="--rating: 4.5"></span><span class="muted small">4.5 (128)</span></p>
  <div class="cluster" style="gap: var(--space-4)">
    <p class="stock stock-in"><span class="dot"></span>In stock</p>
    <p class="stock stock-low"><span class="dot"></span>Only 3 left</p>
    <p class="stock stock-out"><span class="dot"></span>Out of stock</p>
  </div>
</div>`,
  },
  {
    id: 'pickers',
    name: 'Colour and size pickers',
    group: 'Products',
    note: 'The swatch colour is product data, set on each swatch. Sold-out sizes are struck through.',
    html: `<div class="stack">
  <div class="stack-tight stack"><p class="label">Colour: <span class="muted">Moss</span></p>
    <div class="swatches" role="radiogroup" aria-label="Colour">
      <input class="swatch" type="radio" name="ex-colour" aria-label="Moss" style="--swatch:#7b8467" checked />
      <input class="swatch" type="radio" name="ex-colour" aria-label="Graphite" style="--swatch:#3b3b3b" />
      <input class="swatch" type="radio" name="ex-colour" aria-label="Clay" style="--swatch:#c4896b" />
    </div></div>
  <div class="stack-tight stack"><p class="label">Size</p>
    <div class="sizes" role="radiogroup" aria-label="Size">
      <label class="size"><input type="radio" name="ex-size" />S</label>
      <label class="size"><input type="radio" name="ex-size" checked />M</label>
      <label class="size"><input type="radio" name="ex-size" disabled />L</label>
      <label class="size"><input type="radio" name="ex-size" />XL</label>
    </div></div>
</div>`,
  },
  {
    id: 'filter-chips',
    name: 'Filter chips',
    group: 'Products',
    note: 'Press one to turn a filter on or off.',
    html: `<div class="chips">
  <button class="chip" aria-pressed="true" data-demo="toggle">Audio</button>
  <button class="chip" aria-pressed="false" data-demo="toggle">Under £200</button>
  <button class="chip" aria-pressed="false" data-demo="toggle">In stock</button>
  <button class="chip" aria-pressed="false" disabled>Pre-order</button>
  <button class="chip">Clear ${i('close')}</button>
</div>`,
  },
  {
    id: 'review',
    name: 'Reviews',
    group: 'Products',
    note: 'Quotes use the display font.',
    html: `<figure class="review">
  <p class="rating"><span class="stars" role="img" aria-label="5 out of 5 stars" style="--rating: 5"></span></p>
  <blockquote><p>"It does one thing and does it beautifully. The dial has the nicest click."</p></blockquote>
  <figcaption class="muted small">Hana, verified buyer</figcaption>
</figure>`,
  },

  // ---------- Bag and checkout ----------
  {
    id: 'cart-line',
    name: 'Cart lines',
    group: 'Bag and checkout',
    note: 'What is in the bag. The bag, the mini cart and checkout all use these.',
    html: `<ul class="cart-lines" role="list">
  <li class="cart-line">
    <div class="cart-line-media">${art()}</div>
    <div class="cart-line-info"><h3 class="cart-line-title">Wool overshirt</h3><p class="muted small">Moss · M</p></div>
    <div class="stepper stepper-s" data-demo="stepper"><button aria-label="Less" aria-disabled="true">${i('minus')}</button><input type="number" value="1" min="1" max="9" aria-label="Quantity" /><button aria-label="More">${i('plus')}</button></div>
    <p class="price"><span class="price-now">£160.00</span></p>
    <button class="icon-button" aria-label="Remove Wool overshirt">${i('trash')}</button>
  </li>
</ul>`,
  },
  {
    id: 'order-summary',
    name: 'Order summary',
    group: 'Bag and checkout',
    note: 'What it costs, with the total last and largest.',
    html: `<dl class="summary">
  <div><dt>Subtotal</dt><dd>£349.00</dd></div>
  <div><dt>Delivery</dt><dd>Free</dd></div>
  <div class="summary-total"><dt>Total</dt><dd>£349.00</dd></div>
</dl>`,
  },
  {
    id: 'promo-code',
    name: 'Promo code',
    group: 'Bag and checkout',
    note: 'A field joined to its button.',
    html: `<div class="input-group"><input class="input" placeholder="Promo code" aria-label="Promo code" /><button class="button">Apply</button></div>`,
  },
  {
    id: 'steps',
    name: 'Checkout steps',
    group: 'Bag and checkout',
    note: 'Where you are in checkout: done steps in ink, the current one in the accent.',
    html: `<ol class="steps">
  <li class="is-done">Bag</li>
  <li aria-current="step">Delivery</li>
  <li>Payment</li>
  <li>Done</li>
</ol>`,
  },

  // Charts from here on: Angular components from angular/charts (see docs/charts.md)
  // ---------- Key figures ----------
  {
    id: 'metric',
    name: 'Metric tile',
    group: 'Key figures',
    demo: 'metric',
    note: 'One number, how it changed and its trend. A word says whether the change is good, not only the colour.',
    html: `<div class="metrics">
  <sg-metric size="s" label="Open requests" [value]="37" [change]="0" since="last week" />
  <sg-metric label="Visitors" [value]="48210" [change]="12.4" since="last month" [trend]="visitors" />
  <sg-metric label="Reply time" [value]="3.2" [format]="{ style: 'unit', unit: 'hour' }"
    [change]="6.7" goodWhen="down" since="last month" [trend]="hours" />
</div>`,
  },
  {
    id: 'progress-ring',
    name: 'Progress ring',
    group: 'Key figures',
    demo: 'ring',
    note: 'How much of one goal is done. The small mark is the target.',
    html: `<sg-progress-ring size="s" label="Profile" note="4 of 5 steps" [value]="4" [max]="5" />
<sg-progress-ring label="Storage" note="18 of 25 GB" [value]="18" [max]="25" />
<sg-progress-ring size="l" label="Yearly goal" note="Target by now: 75%" [value]="68" [target]="75" />`,
  },
  {
    id: 'sparkline',
    name: 'Sparkline',
    group: 'Key figures',
    demo: 'sparkline',
    note: 'The shape of a trend, with no axes. Always next to the number it explains.',
    html: `<sg-sparkline size="s" [values]="visitors" label="Rising over twelve months" />
<sg-sparkline [values]="visitors" label="Rising over twelve months" />
<sg-sparkline size="l" [values]="visitors" label="Rising over twelve months" />`,
  },
  {
    id: 'data-table',
    name: 'Data table',
    group: 'Key figures',
    demo: 'data-table',
    note: 'Exact numbers. Press a heading to sort. The total stays last, and the headings stay put when the rows scroll.',
    html: `<sg-data-table sortable caption="Channels this month" [rows]="rows" [total]="total"
  [columns]="[
    { key: 'channel', label: 'Channel' },
    { key: 'visits', label: 'Visits', kind: 'number' },
    { key: 'change', label: 'On last month', kind: 'change' },
    { key: 'trend', label: 'Twelve months', kind: 'trend' }
  ]" />`,
  },

  // ---------- Trends ----------
  {
    id: 'line-chart',
    name: 'Line chart',
    group: 'Trends',
    demo: 'line',
    note: 'Change over time. Point, tap, or tab to it and use the arrow keys to read each value. The button swaps it for a table.',
    html: `<sg-line-chart heading="Visitors are ahead of last year" note="Visitors a month"
  labelName="Month" [labels]="months" [reference]="{ name: 'Target', value: 40000 }"
  [series]="[
    { name: 'This year', values: thisYear },
    { name: 'Last year', values: lastYear, compare: true }
  ]" />`,
  },
  {
    id: 'line-chart-sizes',
    name: 'Line chart, comparing several',
    group: 'Trends',
    demo: 'line-several',
    note: 'Up to five series, in colours that stay apart for colour-blind readers. This one is small: size="s".',
    html: `<sg-line-chart size="s" heading="Visitors by channel" note="Thousands a month" labelName="Month"
  [labels]="months"
  [series]="[
    { name: 'Search', values: search },
    { name: 'Direct', values: direct },
    { name: 'Email', values: email }
  ]" />`,
  },
  {
    id: 'range-band',
    name: 'Range band and forecast',
    group: 'Trends',
    demo: 'range',
    note: 'A line chart with a range round it: what is normal, or how sure a forecast is. The forecast is dashed.',
    html: `<sg-line-chart heading="On course for 44,000 visitors by December" note="Visitors a month"
  labelName="Month" [labels]="months" forecastFrom="Jul"
  [band]="{ name: 'Likely range', low: low, high: high }"
  [series]="[{ name: 'Visitors', values: visitors }]" />`,
  },

  // ---------- Comparisons ----------
  {
    id: 'bar-chart',
    name: 'Bar chart',
    group: 'Comparisons',
    demo: 'bar',
    note: 'Compares amounts. Stack the bars to show parts of a total. The scale always starts at zero.',
    html: `<sg-bar-chart stacked heading="Requests by outcome" note="Requests a month" labelName="Month"
  [labels]="months"
  [series]="[
    { name: 'Solved first time', values: solved },
    { name: 'Needed a follow-up', values: followUp }
  ]" />`,
  },
  {
    id: 'bar-chart-across',
    name: 'Bar chart, on its side',
    group: 'Comparisons',
    demo: 'bar-across',
    note: 'For rankings and long names. Pick out one bar and the rest go grey.',
    html: `<sg-bar-chart across values size="s" highlight="Email" heading="Email brings the most sign-ups"
  note="Sign-ups this month" labelName="Channel"
  [labels]="['Email', 'Search', 'Direct', 'Social', 'Partner sites']"
  [series]="[{ name: 'Sign-ups', values: [412, 365, 240, 118, 64] }]" />`,
  },
  {
    id: 'before-after',
    name: 'Before and after',
    group: 'Comparisons',
    demo: 'before-after',
    note: 'The gap between two readings for each item. Grey is before, colour is after.',
    html: `<sg-before-after-chart values size="s" heading="Four of five pages load faster"
  note="Seconds to load" labelName="Page" [format]="{ minimumFractionDigits: 1 }"
  [labels]="['Home', 'Search', 'Article', 'Contact', 'Account']"
  [series]="[
    { name: 'May', values: [3.1, 4.2, 2.4, 1.9, 3.6], compare: true },
    { name: 'June', values: [1.4, 2.0, 1.5, 2.1, 1.8] }
  ]" />`,
  },
  {
    id: 'share-bar',
    name: 'Share bar',
    group: 'Comparisons',
    demo: 'share',
    note: 'The parts of one whole, where you might reach for a pie. Each share is written in the key.',
    html: `<sg-share-bar heading="People take the largest share" note="Yearly budget"
  partName="Area" valueName="Budget"
  [format]="{ style: 'currency', currency: 'GBP', maximumFractionDigits: 0 }"
  [parts]="[
    { name: 'People', value: 88000 },
    { name: 'Tools', value: 54000 },
    { name: 'Advertising', value: 36000 },
    { name: 'Other', value: 22000, compare: true }
  ]" />`,
  },

  // ---------- Relationships ----------
  {
    id: 'heatmap',
    name: 'Heatmap',
    group: 'Relationships',
    demo: 'heatmap',
    note: 'A stronger colour means a higher number. For finding when or where things cluster. The arrow keys move over the grid.',
    html: `<sg-heatmap heading="Late mornings on weekdays are busiest" note="Visits an hour"
  valueName="Visits" rowName="Day" [labels]="hours" [rowLabels]="days" [values]="visits" />`,
  },
  {
    id: 'quadrant',
    name: 'Quadrant',
    group: 'Relationships',
    demo: 'quadrant',
    note: 'Ranks items on two measures. Name the corners, so the reader knows what each one means.',
    html: `<sg-quadrant-chart size="l" heading="Start with better search" note="Ideas scored from 0 to 10"
  xName="Effort" yName="Impact" pointName="Idea" highlight="Better search"
  [xRange]="[0, 10]" [yRange]="[0, 10]"
  [corners]="['Do first', 'Plan', 'Fill in', 'Leave']"
  [points]="[
    { name: 'Better search', x: 3, y: 9 },
    { name: 'New app', x: 9, y: 8.4 },
    { name: 'New icons', x: 1.6, y: 2.2 }
  ]" />`,
  },
  {
    id: 'node-graph',
    name: 'Node graph',
    group: 'Relationships',
    demo: 'nodes',
    note: 'What connects to what. Point at a node to see its links. More links make a bigger node.',
    html: `<sg-node-graph size="l" heading="How the systems connect" nodeName="System"
  [nodes]="['Website', 'Accounts', 'Sign-in', 'Email']"
  [links]="[
    ['Website', 'Accounts'],
    ['Accounts', 'Sign-in'],
    ['Accounts', 'Email']
  ]" />`,
  },
];
