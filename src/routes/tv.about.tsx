import { createFileRoute, Link } from '@tanstack/react-router';
import { pageMeta } from '@/lib/site';
export const Route = createFileRoute('/tv/about')({ staticData: { sitemap: true }, head: () => pageMeta({ path: '/tv/about', title: 'About Fresh TV — Fresh TV', description: 'Browse live television channels by country and category.' }), component: InformationPage });
function InformationPage() { return <section className="mx-auto max-w-3xl px-4 py-10"><h1 className="text-3xl font-bold">About Fresh TV</h1><p className="mt-5 text-muted-foreground">Browse live television channels by country and category.</p><Link to="/tv" className="mt-6 inline-block text-primary">Explore Fresh TV</Link></section>; }
