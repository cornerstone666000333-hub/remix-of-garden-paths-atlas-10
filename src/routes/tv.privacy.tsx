import { createFileRoute, Link } from '@tanstack/react-router';
import { pageMeta } from '@/lib/site';
export const Route = createFileRoute('/tv/privacy')({ staticData: { sitemap: true }, head: () => pageMeta({ path: '/tv/privacy', title: 'Privacy Policy — Fresh TV', description: 'Fresh TV is part of Fresh Teacher’s Platform. Read the platform privacy policy for details.' }), component: InformationPage });
function InformationPage() { return <section className="mx-auto max-w-3xl px-4 py-10"><h1 className="text-3xl font-bold">Privacy Policy</h1><p className="mt-5 text-muted-foreground">Fresh TV is part of Fresh Teacher’s Platform. Read the platform privacy policy for details.</p><Link to="/privacy" className="mt-6 inline-block text-primary">Read platform privacy policy</Link></section>; }
