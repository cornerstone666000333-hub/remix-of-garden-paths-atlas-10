import { createFileRoute, Link } from '@tanstack/react-router';
import { pageMeta } from '@/lib/site';
export const Route = createFileRoute('/radio/terms')({ staticData: { sitemap: true }, head: () => pageMeta({ path: '/radio/terms', title: 'Terms of Use — Fresh Radio', description: 'Fresh Radio is part of Fresh Teacher’s Platform. Read the platform terms of use for details.' }), component: InformationPage });
function InformationPage() { return <section className="mx-auto max-w-3xl px-4 py-10"><h1 className="text-3xl font-bold">Terms of Use</h1><p className="mt-5 text-muted-foreground">Fresh Radio is part of Fresh Teacher’s Platform. Read the platform terms of use for details.</p><Link to="/terms" className="mt-6 inline-block text-primary">Read platform terms of use</Link></section>; }
