import { createFileRoute, Link } from '@tanstack/react-router';
import { pageMeta } from '@/lib/site';
export const Route = createFileRoute('/radio/about')({ staticData: { sitemap: true }, head: () => pageMeta({ path: '/radio/about', title: 'About Fresh Radio — Fresh Radio', description: 'Browse live radio stations by country, language and genre.' }), component: InformationPage });
function InformationPage() { return <section className="mx-auto max-w-3xl px-4 py-10"><h1 className="text-3xl font-bold">About Fresh Radio</h1><p className="mt-5 text-muted-foreground">Browse live radio stations by country, language and genre.</p><Link to="/radio" className="mt-6 inline-block text-primary">Explore Fresh Radio</Link></section>; }
