import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import type { ReactNode } from 'react';
import { LibraryHomepage } from '@/components/library-homepage';
import { bookshopClasses } from '@/data/bookshop';

vi.mock('@tanstack/react-router', () => ({
  Link: ({ to, params, children, preload, ...props }: { to: string; params?: { _splat: string }; children: ReactNode; preload?: boolean }) =>
    <a href={to.replace('$', params?._splat ?? '')} {...props}>{children}</a>,
}));
vi.mock('@/lib/route-stylesheets', () => ({ useRouteStylesheets: () => true }));

describe('Bookshop shelf destinations', () => {
  it('links every class to one Bookshop prefix, from Nursery through Tertiary', () => {
    const html = renderToStaticMarkup(<LibraryHomepage bookshop />);
    for (const level of bookshopClasses) expect(html).toContain(`href="/bookshop/${level.id}"`);
    expect(html).not.toContain('href="/bookshop/bookshop/');
  });
  it('retains the free Library class destinations', () => {
    const html = renderToStaticMarkup(<LibraryHomepage />);
    expect(html).toContain('href="/baby.html"');
    expect(html).toContain('href="/s6.html"');
    expect(html).toContain('href="/more/tertiary"');
  });
});