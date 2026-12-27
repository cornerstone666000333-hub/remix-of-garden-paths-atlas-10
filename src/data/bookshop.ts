/** Immutable seller catalog metadata; listing files are read on demand. */
import manifest from './bookshop-manifest.json';
export const bookshopManifest = manifest;
export const sellerName = (id: string) => manifest.sellers.find(seller => seller.id === id)?.name ?? id;
export const collectionCount = (key: string) => (manifest.collections as Record<string, number>)[key] ?? 0;
export const GLASS_SHELF_URL = 'https://raw.githubusercontent.com/Fresh-Teacher/Assets/main/public/local-media/ffe78770-4c83-4be7-8699-bd44f1e62547/7897d91f-shelf_glass.webp';
export const bookshopClasses = [
  { id: 'baby', name: 'Baby Class' }, { id: 'middle', name: 'Middle Class' }, { id: 'top', name: 'Top Class' },
  { id: 'p1', name: 'Primary One' }, { id: 'p2', name: 'Primary Two' }, { id: 'p3', name: 'Primary Three' },
  { id: 'p4', name: 'Primary Four' }, { id: 'p5', name: 'Primary Five' }, { id: 'p6', name: 'Primary Six' }, { id: 'p7', name: 'Primary Seven' },
  { id: 's1', name: 'Senior One' }, { id: 's2', name: 'Senior Two' }, { id: 's3', name: 'Senior Three' },
  { id: 's4', name: 'Senior Four' }, { id: 's5', name: 'Senior Five' }, { id: 's6', name: 'Senior Six' },
  { id: 'tertiary', name: 'Tertiary' },
];
export const bookshopCategories = [
  { id: 'textbooks', name: 'Textbooks', singular: 'Learning Textbook', tone: 'blue' },
  { id: 'atlases', name: 'Atlases', singular: 'World Atlas', tone: 'green' },
  { id: 'dictionaries', name: 'Dictionaries', singular: 'English Dictionary', tone: 'amber' },
  { id: 'bibles', name: 'Bibles', singular: 'Study Bible', tone: 'violet' },
  { id: 'storybooks', name: 'Storybooks', singular: 'Storybook', tone: 'rose' },
  { id: 'general', name: 'General Books', singular: 'Book', tone: 'blue' },
  { id: 'reference', name: 'Reference Books', singular: 'Reference Book', tone: 'green' },
  { id: 'faith', name: 'Faith & Religion', singular: 'Faith Book', tone: 'violet' },
  { id: 'stationery', name: 'Stationery', singular: 'Stationery', tone: 'amber' },
];
export type ShopBook = {
  id: string; title: string; classIds: string[]; categoryId: string; seller: string;
  thumbnail?: string; description?: string; price?: number | null; priceMax?: number | null;
  currency: string; stockStatus?: string; sourceUrl?: string; author?: string; publisher?: string;
  isbn13?: string; format?: string; language?: string; publishedYear?: number | string;
  pages?: number | string; options?: { name: string; terms: string[] }[]; productType?: string;
};
export const bookshopClassKey = (href: string) => href === '/more/tertiary' ? 'tertiary' : href.replace(/^\//, '').replace(/\.html$/, '');
export function bookshopPaths() {
  // Export hubs only. Individual listings use the shared Pages 404 app shell,
  // just like entertainment details; 30,392 HTML pages exceed the export budget.
  return ['/bookshop', '/bookshop/search', '/library', ...bookshopCategories.map(category => `/bookshop/category/${category.id}`), ...bookshopClasses.flatMap(level => [`/bookshop/${level.id}`, ...bookshopCategories.map(category => `/bookshop/${level.id}/${category.id}`)])];
}
