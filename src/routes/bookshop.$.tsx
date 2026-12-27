import { createFileRoute, notFound, Link, type ErrorComponentProps } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { BookshopClass, BookshopDetails, BookshopListing, type ShopFilters } from '@/components/bookshop-pages';
import { bookshopClasses, bookshopCategories } from '@/data/bookshop';
import { booksQueryOptions, bookQueryOptions } from '@/lib/bookshop/catalog';
import { pageMeta } from '@/lib/site';
function descriptor(splat: string, search: ShopFilters) {
  const [first, second, extra] = splat.replace(/\/+$/, '').split('/');
  if (extra) throw notFound();
  if (first === 'item' && second && /^[a-zA-Z0-9-]+$/.test(second)) return { kind: 'item' as const, title: 'Book details', id: second };
  if (first === 'search' && !second) return { kind: 'listing' as const, title: 'Search the Bookshop', categoryFilter: true, collection: bookshopCategories.some(item => item.id === search.category) ? `category/${search.category}` : 'all' };
  const category = bookshopCategories.find(item => item.id === second);
  if (first === 'category' && category) return { kind: 'listing' as const, title: category.name, collection: `category/${category.id}` };
  const level = bookshopClasses.find(item => item.id === first);
  if (!level) throw notFound();
  if (!second) return { kind: 'class' as const, title: level.name, level };
  if (!category) throw notFound();
  return { kind: 'listing' as const, title: `${level.name} ${category.name}`, collection: `class/${level.id}/${category.id}`, level };
}
export const Route = createFileRoute('/bookshop/$')({
  staticData: { sitemap: false },
  validateSearch: (raw: Record<string, unknown>): ShopFilters => ({
    ...(typeof raw['q'] === 'string' ? { q: raw['q'].slice(0, 200) } : {}),
    ...(typeof raw['sort'] === 'string' ? { sort: raw['sort'] === 'title-desc' ? 'title-desc' : 'title' } : {}),
    ...(typeof raw['layout'] === 'string' ? { layout: raw['layout'] } : {}),
    ...(typeof raw['seller'] === 'string' && /^[a-z0-9]*$/.test(raw['seller']) ? { seller: raw['seller'] } : {}),
    ...(typeof raw['category'] === 'string' ? { category: raw['category'] } : {}),
    ...(Number.isFinite(Number(raw['page'])) && raw['page'] !== null && raw['page'] !== '' && typeof raw['page'] !== 'boolean' ? { page: Math.max(1, Math.trunc(Number(raw['page']))) } : {}),
  }),
  loaderDeps: ({ search }) => ({ q: search.q ?? '', sort: search.sort ?? 'title', seller: search.seller ?? '', category: search.category ?? '', page: search.page ?? 1 }),
  loader: async ({ params, deps, context, cause }) => {
    const data = descriptor(params._splat ?? '', deps);
    if (data.kind === 'item') { const book = await context.queryClient.ensureQueryData(bookQueryOptions(data.id)); return { ...data, title: book.title, image: book.thumbnail }; }
    if (data.kind === 'listing') {
      const books = context.queryClient.ensureQueryData(booksQueryOptions({ collection: data.collection, ...deps }));
      // A filter change on an open listing must not swap the page for the loading screen: the search box would lose what is being typed.
      if (import.meta.env.SSR || cause !== 'stay') await books; else books.catch(() => undefined);
    }
    return data;
  },
  head: ({ loaderData, params }) => pageMeta({ path: `/bookshop/${params._splat}`, title: `${loaderData?.title ?? 'Bookshop'} | Fresh Teacher's Bookshop`, description: 'Browse seller catalog books, covers and prices. Confirm availability with the seller; checkout is not available on this site.', ...(loaderData && 'image' in loaderData && loaderData.image ? { image: loaderData.image } : {}) }),
  pendingComponent: () => <div className="bookshop-page" role="status">Loading books…</div>,
  notFoundComponent: () => <div className="bookshop-page"><h1>Bookshop page not found</h1><Link to="/bookshop">Return to Bookshop</Link></div>,
  errorComponent: ({ error }: ErrorComponentProps) => <div className="bookshop-page"><h1>The Bookshop could not load</h1><p>{error instanceof Error ? 'Please return and try again.' : 'Please try again.'}</p><Link to="/bookshop">Return to Bookshop</Link></div>,
  component: ShopPage,
});
function ShopPage() {
  const data = Route.useLoaderData();
  if (data.kind === 'class') return <BookshopClass level={data.level} />;
  if (data.kind === 'item') return <Details id={data.id} />;
  return <Listing title={data.title} collection={data.collection} categoryFilter={'categoryFilter' in data} {...('level' in data && data.level ? { classId: data.level.id } : {})} />;
}
function Details({ id }: { id: string }) { const { data } = useSuspenseQuery(bookQueryOptions(id)); return <BookshopDetails book={data} />; }
function Listing({ title, collection, categoryFilter, classId }: { title: string; collection: string; categoryFilter: boolean; classId?: string }) {
  const search = Route.useSearch();
  const deps = Route.useLoaderDeps();
  const navigate = Route.useNavigate();
  const { data, isPlaceholderData } = useQuery({ ...booksQueryOptions({ collection, ...deps }), placeholderData: (previous, query) => query?.queryKey[2] === collection ? previous : undefined, throwOnError: true });
  // Cached searches answer within a few milliseconds; only a real wait replaces the cards with the loading note.
  const [waiting, setWaiting] = useState(false);
  useEffect(() => {
    if (!isPlaceholderData) { setWaiting(false); return; }
    const timer = setTimeout(() => setWaiting(true), 400);
    return () => clearTimeout(timer);
  }, [isPlaceholderData]);
  return <BookshopListing title={title} data={data} loading={isPlaceholderData && waiting} showCategoryFilter={categoryFilter} {...(classId ? { classId } : {})} filters={search} onChange={value => { void navigate({ to: '.', search: previous => ({ ...previous, ...value }), replace: !('page' in value) || value.page === 1 }); }} />;
}
