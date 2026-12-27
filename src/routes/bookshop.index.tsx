import { createFileRoute } from '@tanstack/react-router';
import { LibraryHomepage } from '@/components/library-homepage';
import { homepageShelves } from '@/data/homepage-shelves';
import { pageMeta } from '@/lib/site';
import capturedCssUrl from '@/styles/captured.css?url';
export const Route = createFileRoute('/bookshop/')({
  staticData: { sitemap: true },
  head: () => { const meta = pageMeta({ path: '/bookshop', title: "Fresh Teacher's Bookshop – Nursery to Tertiary", description: 'Browse textbooks, atlases, dictionaries, bibles and storybooks by class, from Nursery to Tertiary. Explore seller prices and availability; checkout is not available on this site.', image: homepageShelves[0]?.[0]?.[1] }); return { ...meta, links: [...meta.links, { rel: 'stylesheet', href: capturedCssUrl }] }; },
  component: () => <LibraryHomepage bookshop />,
});
