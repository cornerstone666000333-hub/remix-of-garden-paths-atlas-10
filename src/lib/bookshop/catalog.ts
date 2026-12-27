import { queryOptions } from '@tanstack/react-query';
import { notFound } from '@tanstack/react-router';
import { createBookshopReader, type BrowseOptions } from './catalog-reader';
import { getBooksFn, getBookFn } from './catalog.functions';
const browserCatalog = createBookshopReader(async <T,>(path: string, signal?: AbortSignal) => {
  const response = await fetch(path, { headers: { Accept: 'application/json' }, ...(signal ? { signal } : {}) });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error('The book catalog could not be read');
  return await response.json() as T;
}, { cache: true });
export const booksQueryOptions = ({ collection, page = 1, q = '', seller = '', sort = 'title' }: BrowseOptions) => queryOptions({
  // Flat key of plain values, so the same listing is always found in the cache however the options were built.
  queryKey: ['bookshop', 'browse', collection, page, q, seller, sort] as const,
  queryFn: ({ signal }) => import.meta.env.SSR ? getBooksFn({ data: { collection, page, q, seller, sort } }) : browserCatalog.browse({ collection, page, q, seller, sort }, signal),
  staleTime: Infinity,
});
export const bookQueryOptions = (id: string) => queryOptions({
  queryKey: ['bookshop', 'book', id],
  queryFn: async ({ signal }) => {
    const book = await (import.meta.env.SSR ? getBookFn({ data: { id } }) : browserCatalog.readBook(id, signal));
    if (!book) throw notFound();
    return book;
  },
  staleTime: Infinity,
});
export async function quickSearchBooks(q: string) { return browserCatalog.browse({ collection: 'all', q: q.slice(0, 200), limit: 8 }); }
