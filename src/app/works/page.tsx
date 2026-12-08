import type { Metadata } from 'next';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import WorksArchiveClient from '@/components/sections/WorksArchiveClient';
import Contact from '@/components/sections/Contact';
import { getPublicProjects } from '@/lib/cms/queries';
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Selected Works & Full-Stack Case Studies — Next.js, AI & SaaS Projects',
  description:
    'Explore production web applications, AI/ML prediction platforms, healthcare systems, and digital products engineered by Dasun Methmal.',
  path: '/works',
  keywords: [
    'Full-Stack Portfolio Projects',
    'Next.js Case Studies',
    'AI Web App Portfolio Sri Lanka',
    'Software Engineering Projects',
  ],
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Works', path: '/works' },
]);

export default async function WorksPage() {
  const projects = await getPublicProjects();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <Navbar />
      <main className="w-full bg-[#080808] text-white pt-20 sm:pt-24">
        <section className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-10 sm:pt-14 pb-8 sm:pb-10">
          <span className="font-mono text-xs tracking-[0.16em] uppercase text-[#9CFF00] block mb-4">
            [03 / WORKS]
          </span>
          <h1 className="font-display font-medium uppercase tracking-[-0.04em] leading-[0.9] text-[clamp(2.5rem,11vw,7.5rem)] text-white">
            Selected<span className="text-[#9CFF00]">_</span>
            <br />
            Works
          </h1>
        </section>

        <WorksArchiveClient projects={projects} />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
