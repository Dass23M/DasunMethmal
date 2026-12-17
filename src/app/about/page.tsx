import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import About from '@/components/sections/About';
import SpotlightSection from '@/components/sections/SpotlightSection';
import GithubSection from '@/components/sections/GithubSection';
import LogoSlider from '@/components/sections/LogoSlider';
import Contact from '@/components/sections/Contact';
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'About Dasun Methmal — Software Engineer (LK)',
  description:
    'Learn about Dasun Methmal — Cardiff Metropolitan University Software Engineering graduate based in Colombo, Sri Lanka, building scalable Next.js, TypeScript, Supabase, and AI/ML web products.',
  path: '/about',
  keywords: [
    'About Dasun Methmal',
    'Software Engineer Sri Lanka',
    'Cardiff Metropolitan University Software Engineering',
    'Full-Stack Developer Colombo',
  ],
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: 'Home', path: '/' },
  { name: 'About', path: '/about' },
]);

export default function AboutPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <Navbar />
      <main className="w-full bg-[#080808] text-white pt-20 sm:pt-24">
        {/* Editorial Page Header */}
        <section className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-10 sm:pt-14 pb-8 sm:pb-10">
          <span className="font-mono text-xs tracking-[0.16em] uppercase text-[#9CFF00] block mb-4">
            [01 / ABOUT]
          </span>
          <h1 className="font-display font-medium uppercase tracking-[-0.04em] leading-[0.9] text-[clamp(2.5rem,11vw,7.5rem)] text-white">
            Engineer<span className="text-[#9CFF00]">_</span>
            <br />
            &amp; Builder
          </h1>
          <p className="font-body text-sm sm:text-base text-zinc-400 max-w-2xl mt-6 leading-relaxed">
            Full-Stack Software Engineer &amp; AI Developer based in Colombo, Sri Lanka, holding a BSc (Hons) in Software Engineering from Cardiff Metropolitan University. Partnering with startups and global teams across Next.js, TypeScript, Supabase PostgreSQL, Python AI/ML microservices, and Technical SEO — view{' '}
            <Link href="/works" className="text-[#9CFF00] underline decoration-[#9CFF00]/40 underline-offset-4 hover:decoration-[#9CFF00]">
              selected works
            </Link>{' '}
            or explore{' '}
            <Link href="/services" className="text-[#9CFF00] underline decoration-[#9CFF00]/40 underline-offset-4 hover:decoration-[#9CFF00]">
              engineering services
            </Link>
            .
          </p>
        </section>

        <About showMoreLink={false} />
        <SpotlightSection />
        <GithubSection />
        <LogoSlider />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
