import { useEffect, useRef, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, BookOpen, Globe, Languages, LibraryBig, BookHeart, Search, LayoutGrid, List } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { bookshopClasses, bookshopCategories, collectionCount, bookshopManifest, sellerName, type ShopBook } from '@/data/bookshop';
import { formatPrice, type CatalogPage } from '@/lib/bookshop/catalog-reader';
const icons = [BookOpen, Globe, Languages, BookHeart, LibraryBig];
export function CatalogNotice() { return <p className="bookshop-notice" role="note">Seller catalog listings. Prices and availability are as supplied; confirm current details with the seller. Checkout and delivery through this site are not available yet.</p>; }
export function BookshopClass({ level }: { level: { id: string; name: string } }) {
  return <div className="class-sections bookshop-page"><Link to="/bookshop" className="class-sections__back"><ArrowLeft size={16} /> Bookshop</Link><h1>{level.name}</h1><CatalogNotice /><section className="class-sections__section" aria-labelledby="shop-categories"><h2 id="shop-categories">Choose a book category</h2><ul className="class-sections__grid">
    {bookshopCategories.map((category, index) => { const Icon = icons[index] ?? BookOpen; const count = collectionCount(`class/${level.id}/${category.id}`); return <li key={category.id}><Link to="/bookshop/$" params={{ _splat: `${level.id}/${category.id}` }} className="class-sections__card" data-tone={category.tone}><span className="class-sections__icon"><Icon size={28} /></span><span className="class-sections__name">{category.name}</span><span className="class-sections__count">{count.toLocaleString()} {count === 1 ? 'listing' : 'listings'}</span></Link></li>; })}
  </ul></section></div>;
}
function BookCover({ book, priority = false }: { book: ShopBook; priority?: boolean }) {
  if (!book.thumbnail) return <div className="bookshop-cover bookshop-cover--empty" data-category={book.categoryId}><BookOpen size={36} aria-hidden="true" /><strong>{book.title}</strong><span>Cover not supplied</span></div>;
  return <div className="bookshop-cover" data-category={book.categoryId}><span className="bookshop-cover-placeholder" aria-hidden="true"><BookOpen size={30} /><strong>{book.title}</strong></span><img src={book.thumbnail} alt={book.title} width={260} height={340} decoding="async" loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} onError={event => { event.currentTarget.hidden = true; }} /></div>;
}
/** Keeps typing local and reports the text only after a pause, so each letter does not start a new search. */
function SearchBox({ value, onCommit }: { value: string; onCommit: (value: string) => void }) {
  const [text, setText] = useState(value);
  const reported = useRef(value);
  const commit = useRef(onCommit);
  useEffect(() => { commit.current = onCommit; });
  useEffect(() => { if (value !== reported.current) { reported.current = value; setText(value); } }, [value]);
  useEffect(() => {
    if (text === reported.current) return;
    const timer = setTimeout(() => { reported.current = text; commit.current(text); }, 350);
    return () => clearTimeout(timer);
  }, [text]);
  return <input aria-label="Search these books" type="search" placeholder="Search titles or authors…" value={text} maxLength={200} onChange={event => setText(event.target.value)} />;
}
const stockLabels: Record<string, string> = { IN_STOCK: 'In stock (seller catalog)', OUT_OF_STOCK: 'Out of stock (seller catalog)', NOT_CONFIRMED: 'Not confirmed', PRE_ORDER: 'Pre-order (seller catalog)' };
export type ShopFilters = { q?: string; sort?: string; layout?: string; seller?: string; category?: string; page?: number };
export function BookshopListing({ title, data, loading = false, showCategoryFilter = false, classId, filters, onChange }: { title: string; data: CatalogPage | undefined; loading?: boolean; showCategoryFilter?: boolean; classId?: string; filters: ShopFilters; onChange: (value: ShopFilters) => void }) {
  const { q = '', sort = 'title', layout = 'grid', seller = '', category = '' } = filters;
  return <div className="bookshop-page"><Link to={classId ? '/bookshop/$' : '/bookshop'} {...(classId ? { params: { _splat: classId } } : {})} className="class-sections__back"><ArrowLeft size={16} /> {classId ? 'Back to class' : 'Bookshop'}</Link><h1>{title}</h1><CatalogNotice />
    <div className="dg-search"><Search size={20} /><SearchBox value={q} onCommit={value => onChange({ q: value, page: 1 })} /></div>
    <div className="dg-toolbar"><div className="dg-toolbar-row"><p className="dg-count">{data ? `${data.total.toLocaleString()} ${data.total === 1 ? 'listing' : 'listings'}` : '\u00a0'}</p><div className="dg-layout-toggle"><Button variant="source" size="source" aria-label="Grid view" aria-pressed={layout !== 'list'} onClick={() => onChange({ layout: 'grid' })}><LayoutGrid /></Button><Button variant="source" size="source" aria-label="List view" aria-pressed={layout === 'list'} onClick={() => onChange({ layout: 'list' })}><List /></Button></div></div>
      <div className="bookshop-filters"><DropdownMenu><DropdownMenuTrigger asChild><Button variant="source" size="source" className="dg-chip">Seller: {seller ? sellerName(seller) : 'All sellers'}</Button></DropdownMenuTrigger><DropdownMenuContent><DropdownMenuItem onSelect={() => onChange({ seller: '', page: 1 })}>All sellers</DropdownMenuItem>{bookshopManifest.sellers.map(item => <DropdownMenuItem key={item.id} onSelect={() => onChange({ seller: item.id, page: 1 })}>{item.name}</DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>
      {showCategoryFilter && <DropdownMenu><DropdownMenuTrigger asChild><Button variant="source" size="source" className="dg-chip">Category: {bookshopCategories.find(item => item.id === category)?.name ?? 'All categories'}</Button></DropdownMenuTrigger><DropdownMenuContent><DropdownMenuItem onSelect={() => onChange({ category: '', page: 1 })}>All categories</DropdownMenuItem>{bookshopCategories.map(item => <DropdownMenuItem key={item.id} onSelect={() => onChange({ category: item.id, page: 1 })}>{item.name}</DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>}
      <DropdownMenu><DropdownMenuTrigger asChild><Button variant="source" size="source" className="dg-chip">Sort: {sort === 'title-desc' ? 'Z–A' : 'A–Z'}</Button></DropdownMenuTrigger><DropdownMenuContent><DropdownMenuItem onSelect={() => onChange({ sort: 'title', page: 1 })}>Title A–Z</DropdownMenuItem><DropdownMenuItem onSelect={() => onChange({ sort: 'title-desc', page: 1 })}>Title Z–A</DropdownMenuItem></DropdownMenuContent></DropdownMenu></div></div>
    {loading || !data ? <p role="status">Loading books…</p> : data.items.length ? <><div className={`dg-cards ${layout === 'list' ? 'dg-list' : 'dg-grid'}`}>{data.items.map((book, index) => <article className="dg-card" key={book.id}><Link to="/bookshop/$" params={{ _splat: `item/${book.id}` }} className="bookshop-cover-link" aria-label={`View ${book.title}`}><BookCover book={book} priority={index === 0} /></Link><div className="bookshop-card-body"><h2><Link to="/bookshop/$" params={{ _splat: `item/${book.id}` }}>{book.title}</Link></h2>{book.author && <p>{book.author}</p>}<strong>{formatPrice(book)}</strong><p>{sellerName(book.seller)}</p><Link to="/bookshop/$" params={{ _splat: `item/${book.id}` }} className="dg-chip">View details</Link></div></article>)}</div><nav aria-label="Bookshop pages" className="bookshop-pagination"><Button variant="source" size="source" disabled={data.page <= 1} onClick={() => onChange({ page: data.page - 1 })}>Previous page</Button><span>Page {data.page} of {data.totalPages}</span><Button variant="source" size="source" disabled={data.page >= data.totalPages} onClick={() => onChange({ page: data.page + 1 })}>Next page</Button></nav></> : <p role="status">No books match your search. Try another title or seller.</p>}
  </div>;
}
export function BookshopDetails({ book }: { book: ShopBook }) {
  const levelNames = book.classIds.map(id => bookshopClasses.find(item => item.id === id)?.name ?? id);
  const category = bookshopCategories.find(item => item.id === book.categoryId);
  return <div className="bookshop-page"><Link to="/bookshop/$" params={{ _splat: book.classIds[0] ? `${book.classIds[0]}/${book.categoryId}` : `category/${book.categoryId}` }} className="class-sections__back"><ArrowLeft size={16} /> Back to {category?.name ?? 'books'}</Link><CatalogNotice /><article className="bookshop-details"><BookCover book={book} priority /><div><h1>{book.title}</h1>{book.description && <p className="bookshop-description">{book.description}</p>}<dl><dt>Seller</dt><dd>{sellerName(book.seller)}</dd><dt>Class</dt><dd>{levelNames.join(', ') || 'Not class-specific'}</dd><dt>Category</dt><dd>{category?.name ?? book.categoryId}</dd><dt>Price</dt><dd>{formatPrice(book)}</dd><dt>Availability</dt><dd>{stockLabels[book.stockStatus ?? ''] ?? book.stockStatus?.replaceAll('_', ' ') ?? 'Not supplied'}</dd>{([['Author', book.author], ['Publisher', book.publisher], ['ISBN', book.isbn13], ['Format', book.format], ['Language', book.language], ['Published year', book.publishedYear], ['Pages', book.pages]] as const).filter(([, value]) => value !== undefined && value !== '').map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}{book.options?.length ? <><dt>Seller options</dt><dd><ul>{book.options.map((option, index) => <li key={index}>{option.name}: {option.terms.join(', ')}</li>)}</ul></dd></> : null}</dl>{book.sourceUrl && <Button asChild variant="source" size="source"><a href={book.sourceUrl} target="_blank" rel="noopener noreferrer">View seller listing</a></Button>}<p>Payments, softcopy sales and delivery are not handled by this site.</p></div></article></div>;
}
