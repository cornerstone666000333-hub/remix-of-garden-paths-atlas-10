import { AdBanner } from '@/components/ad-banner';
import { useEffect, useLayoutEffect, useRef, useState, type SyntheticEvent, type TouchEvent } from 'react';
import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { homepageShelves, homepageClassNames } from '@/data/homepage-shelves';
import repairCSS from '@/styles/import-repairs.css?raw';
import capturedCssUrl from '@/styles/captured.css?url';
import { useRouteStylesheets } from '@/lib/route-stylesheets';

import { bookshopClassKey, GLASS_SHELF_URL, bookshopManifest, bookshopCategories } from '@/data/bookshop';
import bookshopLeftDoor from '@/assets/bookshop-green-door-left.webp.asset.json';
import bookshopRightDoor from '@/assets/bookshop-green-door-right.webp.asset.json';
import bookshopArrow from '@/assets/bookshop-yellow-entry-arrow.png.asset.json';

export function LibraryHomepage({ bookshop = false }: { bookshop?: boolean }) {
  useRouteStylesheets([capturedCssUrl]);
  const [doorOpen, setDoorOpen] = useState(false);
  const [doorSettled, setDoorSettled] = useState(false);
  const opened = useRef(false);
  // Match SSR on the first render, then restore before the browser paints client navigation.
  useLayoutEffect(() => {
    try {
      if (sessionStorage.getItem(bookshop ? 'bookshop-door-open' : 'library-door-open') === '1') {
        opened.current = true;
        setDoorOpen(true);
        setDoorSettled(true);
      }
    } catch { /* Storage may be unavailable. */ }
    document.documentElement.dataset['freshReady'] = 'true';
  }, []);
  useEffect(() => {
    if (!doorOpen || doorSettled) return;
    const delay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 2000;
    const timer = window.setTimeout(() => setDoorSettled(true), delay);
    return () => window.clearTimeout(timer);
  }, [doorOpen, doorSettled]);
  const openDoor = (event: SyntheticEvent<HTMLElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (opened.current) return;
    opened.current = true;
    setDoorOpen(true);
    try { sessionStorage.setItem(bookshop ? 'bookshop-door-open' : 'library-door-open', '1'); } catch { /* Storage unavailable. */ }
    const audio = document.getElementById('audiocracker');
    if (audio instanceof HTMLAudioElement) {
      audio.removeAttribute('data-early-played');
      void audio.play().catch(() => {});
    }
  };
  const absorbTouch = (event: TouchEvent<HTMLElement>) => event.stopPropagation();
  const doorState = `${doorOpen ? ' door-open' : ''}${doorSettled ? ' door-settled' : ''}`;
  const doorProps = {
    variant: 'source' as const, size: 'source' as const,
    'aria-label': bookshop ? 'Open bookshop' : 'Open library', tabIndex: doorOpen ? -1 : 0,
    'aria-hidden': doorSettled,
    onClick: openDoor, onTouchStart: absorbTouch, onTouchMove: absorbTouch, onTouchEnd: openDoor,
  };
  return <><div className={`library-homepage${bookshop ? ' bookshop-homepage' : ''}`}>
    <style>{repairCSS}</style>
    <Button {...doorProps} className={`leftcurtain${doorState}`}>
      <img src={bookshop ? bookshopLeftDoor.url : "https://pub-7b75faf17883423fb426cb533f205a42.r2.dev/media/05202c7a-1caf-4280-9631-fe59ca4f1e68/7c2eea45ca9862de.webp"} alt="" width={648} height={2256} fetchPriority="high" decoding="async" />
    </Button>
    <Button {...doorProps} className={`rightcurtain${doorState}`}>
      <img src={bookshop ? bookshopRightDoor.url : "https://pub-7b75faf17883423fb426cb533f205a42.r2.dev/media/44ecd231-8c10-412a-8c5c-30cdc919adcf/d52f1d3e4b7ea8ab.webp"} alt="" width={648} height={2256} fetchPriority="high" decoding="async" />
    </Button>
    <Button {...doorProps} className={`rope${doorState}`}>
      <b className="door-instruction">Tap on the door to enter</b>
      <img className="door-arrow" src={bookshop ? bookshopArrow.url : "https://pub-7b75faf17883423fb426cb533f205a42.r2.dev/media/25714b73-7540-4491-a16a-bf60a923c976/243d7d09dd033233.webp"} alt="" width={bookshop ? 100 : 70} height={bookshop ? 243 : undefined} decoding="async" />
    </Button>
    <div className="container">
      <p className="homepage-instruction">Choose one class from the shelf to continue.</p>
      <div className="page-wrapper" inert={!doorOpen} suppressHydrationWarning>
        {[homepageShelves, homepageShelves.flat().reduce<typeof homepageShelves>((rows, book, index) => {
          if (index % 6 === 0) rows.push([book]);
          else rows[rows.length - 1]?.push(book);
          return rows;
        }, [])].map((shelves, layoutIndex) => <div className={`shelf-layout ${layoutIndex === 0 ? 'shelf-layout-compact' : 'shelf-layout-wide'}`} key={layoutIndex}>
        {shelves.map((shelf, shelfIndex) => <span className="shelf-row" key={shelfIndex}>
          <div className="bookshelf">
            <div className="covers">
              {shelf.map(([href, src]) => <div className="thumb book-1" key={href}>
                <Link to={bookshop ? "/bookshop/$" : "/$"} params={{ _splat: bookshop ? bookshopClassKey(href ?? '') : (href ?? '').replace(/^\//, '') }} preload={false} aria-label={`Open ${homepageClassNames[href ?? '']} ${bookshop ? 'bookshop' : 'resources'}`}>
                  <img src={src} alt={homepageClassNames[href ?? '']} width="1654" height="2339" decoding="async" />
                </Link>
              </div>)}
            </div>
            <img className="shelf-img" src={bookshop ? GLASS_SHELF_URL : "https://pub-7b75faf17883423fb426cb533f205a42.r2.dev/media/d6b9cd8e-7c3a-4252-bba6-23116b3f56e3/36bc42cbc31e7907.webp"} alt="" width="1000" height="96" decoding="async" />
          </div>
        </span>)}
        </div>)}
      </div>
      {doorSettled && !bookshop && <AdBanner placement="catalog" identity="library-home" />}
    </div>
  </div>
  <section className="library-intro" aria-labelledby="library-intro-title">
    <h1 id="library-intro-title">{bookshop ? "Fresh Teacher's Bookshop" : "Fresh Teacher's Platform"}</h1>
    <p>{bookshop ? "Browse seller catalog books from Nursery to Tertiary, plus general reading, faith books and stationery. View supplied prices and contact the seller to confirm availability. Checkout is not available on this site." : "Explore free lesson notes, past papers, schemes of work and holiday packages for Ugandan nursery, primary and secondary schools, from Baby Class to Senior Six. Choose a class from the shelves to find teaching and revision resources."}</p>
    {bookshop && <nav aria-label="Browse Bookshop categories">{bookshopCategories.map(category => <Link key={category.id} to="/bookshop/$" params={{ _splat: `category/${category.id}` }}>{category.name}</Link>)}</nav>}
    <nav aria-label="Explore Fresh Teacher sections">
      {bookshop && <><Link to="/bookshop/$" params={{ _splat: 'search' }}>Browse all {bookshopManifest.total.toLocaleString()} listings</Link><Link to="/library">Free Library</Link></>}
      <Link to="/radio">Fresh Radio</Link>
      <Link to="/freshflix">Fresh TV</Link>
      <Link to="/games">Fresh Games</Link>
    </nav>
  </section></>;
}
