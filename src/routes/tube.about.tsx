import { createFileRoute, Link } from '@tanstack/react-router';
import { pageMeta } from '@/lib/site';
export const Route = createFileRoute('/tube/about')({ staticData: { sitemap: true }, head: () => pageMeta({ path: '/tube/about', title: 'About FreshTube — FreshTube', description: 'Browse educational videos by class, subject and topic.' }), component: InformationPage });
function InformationPage() { return <section className="mx-auto max-w-3xl px-4 py-10"><h1 className="text-3xl font-bold">About FreshTube</h1><p className="mt-5 text-muted-foreground">Browse educational videos by class, subject and topic.</p><Link to="/tube" className="mt-6 inline-block text-primary">Explore FreshTube</Link></section>; }
