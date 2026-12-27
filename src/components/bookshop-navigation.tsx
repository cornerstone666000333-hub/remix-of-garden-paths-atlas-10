import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { BookOpen, Home, Menu, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { WoodenTopBar } from '@/components/navigation/wooden-top-bar';
import { ThemeToggle } from '@/components/navigation/theme-toggle';
import { BrandSlogan } from '@/components/shared/brand-slogan';
import { SearchShortcut } from '@/components/navigation/search-shortcut';
import { SearchDialog } from '@/components/navigation/search-dialog';
import { bookshopClasses, bookshopCategories, sellerName } from '@/data/bookshop';
import { quickSearchBooks } from '@/lib/bookshop/catalog';
import { formatPrice } from '@/lib/bookshop/catalog-reader';

export function BookshopBar({ triggerRef, menuExpanded, onToggleMenu }: { triggerRef: RefObject<HTMLButtonElement | null>; menuExpanded: boolean; onToggleMenu: () => void }) {
  const [open, setOpen] = useState(false);
  const searchTrigger = useRef<HTMLButtonElement>(null);
  const navigate = useNavigate();
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable], [role="dialog"]')) return;
      if ((event.key.toLowerCase() === 'k' && (event.ctrlKey || event.metaKey)) || (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey)) { event.preventDefault(); setOpen(true); }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);
  const search = useCallback(async (query: string) => {
    const result = await quickSearchBooks(query);
    return { total: result.total, items: result.items.slice(0, 8).map(book => ({ id: book.id, title: book.title, detail: `${formatPrice(book)} · ${sellerName(book.seller)}`, icon: <BookOpen />, select: () => { void navigate({ to: '/bookshop/$', params: { _splat: `item/${book.id}` } }); } })) };
  }, [navigate]);
  return <><WoodenTopBar menu={<Button ref={triggerRef} variant="source" size="source" className="library-icon-control" aria-label="Toggle class menu" aria-controls="library-navigation" aria-expanded={menuExpanded} onClick={onToggleMenu}><Menu /></Button>}
    brand={<Button asChild variant="source" size="source" className="library-brand"><Link to="/bookshop"><span>FRESH TEACHER'S BOOKSHOP</span><BrandSlogan className="library-brand-caption" /></Link></Button>}
    actions={<><Button ref={searchTrigger} variant="source" size="source" className="library-icon-control library-search-control" aria-label="Search the bookshop" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}><Search /><SearchShortcut /></Button><ThemeToggle /></>} />
    <SearchDialog open={open} onOpenChange={setOpen} triggerRef={searchTrigger} title="Search the Bookshop" placeholder="Search books…" inputLabel="Search bookshop books" resultLabel="Books" historyKey="bookshop-recent-searches" popular={['Textbook', 'Atlas', 'Dictionary', 'Bible', 'Reader']} search={search} emptyHint="Try a class or book type." onViewAll={query => { void navigate({ to: '/bookshop/$', params: { _splat: 'search' }, search: { q: query } }); }} />
  </>;
}

export function BookshopDrawer({ mobileOpen, pathname, onClose, onCloseAndFocus, onNavigate }: { mobileOpen: boolean; pathname: string; onClose: () => void; onCloseAndFocus: () => void; onNavigate: () => void }) {
  return <>{mobileOpen && <Button variant="source" size="source" className="library-menu-backdrop" aria-label="Close class menu" onClick={onClose} />}
    <aside id="library-navigation" className="library-sidenav" aria-label="Class navigation"><div className="library-sidenav-heading"><span>Bookshop</span><Button variant="source" size="source" className="library-mobile-close library-icon-control" aria-label="Close class menu" onClick={onCloseAndFocus}><X /></Button></div>
      <nav aria-label="Bookshop navigation"><Link to="/bookshop" className="library-menu-control library-menu-home" onClick={onNavigate}><Home /><span>Bookshop home</span></Link>
        <Link to="/bookshop/$" params={{ _splat: 'search' }} className="library-menu-control" onClick={onNavigate}><Search /><span>All books & sellers</span></Link>
        {bookshopCategories.map(category => <Link key={category.id} to="/bookshop/$" params={{ _splat: `category/${category.id}` }} className="library-menu-control" onClick={onNavigate}><BookOpen /><span>{category.name}</span></Link>)}
        {bookshopClasses.map(level => <Link key={level.id} to="/bookshop/$" params={{ _splat: level.id }} className={`library-menu-control ${pathname === `/bookshop/${level.id}` ? 'library-menu-active' : ''}`} onClick={onNavigate}><BookOpen /><span>{level.name}</span></Link>)}
      </nav></aside></>;
}
