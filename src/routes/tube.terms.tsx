import { createFileRoute, Link } from '@tanstack/react-router';
import { pageMeta } from '@/lib/site';
export const Route = createFileRoute('/tube/terms')({ staticData: { sitemap: true }, head: () => pageMeta({ path: '/tube/terms', title: 'Terms of Use — FreshTube', description: 'FreshTube is part of Fresh Teacher’s Platform. Read the platform terms of use for details.' }), component: InformationPage });
function InformationPage() { return <section className="mx-auto max-w-3xl px-4 py-10"><h1 className="text-3xl font-bold">Terms of Use</h1><p className="mt-5 text-muted-foreground">FreshTube is part of Fresh Teacher’s Platform. Read the platform terms of use for details.</p><Link to="/terms" className="mt-6 inline-block text-primary">Read platform terms of use</Link></section>; }
