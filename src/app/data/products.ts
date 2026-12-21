/** Sample products for the showcase shop. Made up: names, prices and reviews are examples only. */
export type ArtKind =
  'radio' | 'speaker' | 'lamp' | 'kettle' | 'clock' | 'chair' | 'headphones' | 'shirt';

export interface Finish {
  name: string;
  /** Product data, not a theme colour: the colour of the thing itself. */
  hex: string;
}

export interface Product {
  id: string;
  name: string;
  category: 'Audio' | 'Home' | 'Kitchen' | 'Wear';
  art: ArtKind;
  price: number;
  was?: number;
  badge?: 'New' | 'Sale';
  rating: number;
  reviews: number;
  stock: number;
  finishes: Finish[];
  sizes?: { label: string; available: boolean }[];
  summary: string;
  details: string[];
}

const ash: Finish = { name: 'Ash', hex: '#e8e6e1' };
const graphite: Finish = { name: 'Graphite', hex: '#3b3b3b' };
const oak: Finish = { name: 'Oak', hex: '#c9a77c' };
const moss: Finish = { name: 'Moss', hex: '#7b8467' };
const clay: Finish = { name: 'Clay', hex: '#c4896b' };

export const PRODUCTS: Product[] = [
  {
    id: 'model-one-radio',
    name: 'Model One radio',
    category: 'Audio',
    art: 'radio',
    price: 189,
    badge: 'New',
    rating: 4.5,
    reviews: 128,
    stock: 24,
    finishes: [ash, graphite, clay],
    summary: 'A table radio with one dial and one switch. FM, DAB+ and Bluetooth.',
    details: ['FM, DAB+ and Bluetooth 5.3', '20 hour battery', 'Recycled aluminium grille'],
  },
  {
    id: 'column-speaker',
    name: 'Column speaker',
    category: 'Audio',
    art: 'speaker',
    price: 640,
    was: 800,
    badge: 'Sale',
    rating: 5,
    reviews: 42,
    stock: 3,
    finishes: [graphite, oak, ash],
    summary: 'A tall speaker that fills a room from a corner. Wool front, oak base.',
    details: ['360° sound', 'Wi-Fi and AirPlay 2', 'Wool fabric front, solid oak base'],
  },
  {
    id: 'task-lamp',
    name: 'Task lamp',
    category: 'Home',
    art: 'lamp',
    price: 145,
    rating: 4,
    reviews: 87,
    stock: 40,
    finishes: [ash, graphite, moss],
    summary: 'A desk lamp with one hinge and a warm, dimmable light.',
    details: ['Warm 2700K light', 'Touch dimmer', 'Steel arm, cast iron base'],
  },
  {
    id: 'pour-kettle',
    name: 'Pour kettle',
    category: 'Kitchen',
    art: 'kettle',
    price: 95,
    rating: 4.5,
    reviews: 214,
    stock: 0,
    finishes: [ash, graphite],
    summary: 'A one-litre kettle with a slow, precise spout for pour-over coffee.',
    details: ['1 litre', 'Set the temperature to the degree', 'Keeps warm for 30 minutes'],
  },
  {
    id: 'station-clock',
    name: 'Station clock',
    category: 'Home',
    art: 'clock',
    price: 120,
    was: 150,
    badge: 'Sale',
    rating: 4.5,
    reviews: 63,
    stock: 12,
    finishes: [ash, graphite],
    summary: 'A silent wall clock with a sweeping second hand.',
    details: ['30 cm across', 'Silent sweep movement', 'Powder-coated steel'],
  },
  {
    id: 'lounge-chair',
    name: 'Lounge chair',
    category: 'Home',
    art: 'chair',
    price: 1290,
    rating: 5,
    reviews: 19,
    stock: 5,
    finishes: [oak, graphite, moss],
    summary: 'A low chair in steam-bent oak with a wool seat.',
    details: ['Steam-bent oak', 'Wool seat, removable cover', 'Made to order in 4 weeks'],
  },
  {
    id: 'studio-headphones',
    name: 'Studio headphones',
    category: 'Audio',
    art: 'headphones',
    price: 349,
    badge: 'New',
    rating: 4,
    reviews: 156,
    stock: 30,
    finishes: [graphite, ash, clay],
    summary: 'Closed-back headphones with leather ear cushions and noise cancelling.',
    details: ['Active noise cancelling', '40 hour battery', 'Replaceable leather cushions'],
  },
  {
    id: 'wool-overshirt',
    name: 'Wool overshirt',
    category: 'Wear',
    art: 'shirt',
    price: 160,
    rating: 4.5,
    reviews: 97,
    stock: 18,
    finishes: [moss, graphite, clay],
    sizes: [
      { label: 'XS', available: true },
      { label: 'S', available: true },
      { label: 'M', available: true },
      { label: 'L', available: false },
      { label: 'XL', available: true },
    ],
    summary: 'A heavy wool shirt to wear as a light jacket.',
    details: ['100% merino wool', 'Corozo buttons', 'Machine wash cold'],
  },
];

export const findProduct = (id: string): Product | undefined => PRODUCTS.find((p) => p.id === id);

export const money = (n: number): string =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(n);
