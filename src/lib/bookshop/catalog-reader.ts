import { bookshopManifest, type ShopBook } from '@/data/bookshop';
export type CatalogPage = { items: ShopBook[]; total: number; page: number; totalPages: number };
export type BrowseOptions = { collection: string; page?: number; q?: string; seller?: string; sort?: string; limit?: number };
/** id, title, author, class ids, category, price, currency, cover address, highest price when it is a range. */
export type SearchRow = [string, string, string, string[], string, number | null, string, string?, number?];
export type JsonReader = <T>(path: string, signal?: AbortSignal) => Promise<T | null>;
export const DATA_ROOT = '/bookshop/data';
type Indexed = { row: SearchRow; text: string; seller: string };
const searchText = (row: SearchRow) => `${row[1]} ${row[2]}`.toLocaleLowerCase();
function matcher(collection: string, query: string) {
  const words = query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
  const [kind, id, category] = collection.split('/');
  return (row: SearchRow, text: () => string) => {
    if (kind === 'class' && !(row[3].includes(id ?? '') && (!category || row[4] === category))) return false;
    if (kind === 'category' && row[4] !== id) return false;
    if (!words.length) return true;
    const value = text();
    return words.every(word => value.includes(word));
  };
}
export function filterSearchRows(rows: SearchRow[], collection: string, query: string) {
  const matches = matcher(collection, query);
  return rows.filter(row => matches(row, () => searchText(row)));
}
// One formatter and one collator for the whole session: creating them per card or per comparison is slow on low-end phones.
const priceNumber = new Intl.NumberFormat('en-UG', { maximumFractionDigits: 2 });
const titleOrder = new Intl.Collator();
export function formatPrice(book: Pick<ShopBook, 'price' | 'priceMax' | 'currency'>) {
  if (typeof book.price !== 'number' || book.price <= 0) return 'Price not supplied';
  return `${book.currency} ${priceNumber.format(book.price)}${typeof book.priceMax === 'number' && book.priceMax > book.price ? `–${priceNumber.format(book.priceMax)}` : ''}`;
}
function toCard({ row, seller }: Indexed): ShopBook {
  const price = row[5];
  return { id: row[0], title: row[1], ...(row[2] ? { author: row[2] } : {}), classIds: row[3], categoryId: row[4], seller, currency: row[6], thumbnail: row[7] ?? '', ...(typeof price === 'number' ? { price, priceMax: row[8] ?? price } : {}) };
}
/**
 * `cache` keeps each seller's search index and the latest filtered result in memory, so typing, sorting and
 * paging never download or sort the index twice. Use it in the browser only; server memory is shared.
 */
export function createBookshopReader(readJson: JsonReader, { cache = false }: { cache?: boolean } = {}) {
  const indexes = new Map<string, Promise<Indexed[]>>();
  let latest: { key: string; rows: Indexed[] } | undefined;
  async function loadIndex(seller: string) {
    const rows = await readJson<SearchRow[]>(`${DATA_ROOT}/search/${seller}.json`);
    if (!rows) throw new Error('Book search is unavailable');
    return rows.map(row => ({ row, text: searchText(row), seller }));
  }
  function readIndex(seller: string) {
    if (!cache) return loadIndex(seller);
    let pending = indexes.get(seller);
    if (!pending) {
      pending = loadIndex(seller);
      indexes.set(seller, pending);
      pending.catch(() => { indexes.delete(seller); });
    }
    return pending;
  }
  async function filtered(collection: string, q: string, seller: string, sort: string) {
    const key = JSON.stringify([collection, q, seller, sort]);
    if (latest?.key === key) return latest.rows;
    const sellers = seller ? bookshopManifest.sellers.filter(item => item.id === seller) : bookshopManifest.sellers;
    const matches = matcher(collection, q);
    const rows: Indexed[] = [];
    for (let offset = 0; offset < sellers.length; offset += 5) {
      const batches = await Promise.all(sellers.slice(offset, offset + 5).map(item => readIndex(item.id)));
      for (const batch of batches) for (const item of batch) if (matches(item.row, () => item.text)) rows.push(item);
    }
    const direction = sort === 'title-desc' ? -1 : 1;
    rows.sort((a, b) => direction * titleOrder.compare(a.row[1], b.row[1]));
    if (cache) latest = { key, rows };
    return rows;
  }
  async function browse(options: BrowseOptions, signal?: AbortSignal): Promise<CatalogPage> {
    const { collection, q = '', seller = '', sort = 'title' } = options;
    const total = (bookshopManifest.collections as Record<string, number>)[collection] ?? 0;
    const pageSize = Math.max(1, Math.min(bookshopManifest.pageSize, options.limit ?? bookshopManifest.pageSize));
    const requestedPage = Math.max(1, Math.trunc(options.page ?? 1));
    if (!q.trim() && !seller && sort === 'title' && pageSize === bookshopManifest.pageSize) {
      const page = Math.min(requestedPage, Math.max(1, Math.ceil(total / pageSize)));
      if (!total) return { items: [], total: 0, page, totalPages: 0 };
      const result = await readJson<CatalogPage>(`${DATA_ROOT}/browse/${collection}/${page}.json`, signal);
      if (!result) throw new Error('Book catalog is unavailable');
      return result;
    }
    // The index download is never cancelled: the next search needs the same file, so stopping it would waste the data already paid for.
    const rows = await filtered(collection, q, seller, sort);
    const totalPages = Math.ceil(rows.length / pageSize);
    const page = Math.min(requestedPage, Math.max(1, totalPages));
    return { items: rows.slice((page - 1) * pageSize, page * pageSize).map(toCard), total: rows.length, page, totalPages };
  }
  return { browse, readBook: async (id: string, signal?: AbortSignal) => (await readJson<Record<string, ShopBook>>(`${DATA_ROOT}/books/${id.slice(0, 3)}.json`, signal))?.[id] ?? null };
}
