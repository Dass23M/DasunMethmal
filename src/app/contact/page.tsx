import type { Metadata } from 'next';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Contact from '@/components/sections/Contact';
import FaqSection from '@/components/sections/FaqSection';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
} from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Contact & Hire Dasun Methmal — Freelance Full-Stack & AI Developer',
  description:
    'Schedule a discovery call or send a project inquiry to Dasun Methmal — Sri Lanka-based Full-Stack Next.js Developer, AI Engineer, and UI/UX Specialist available worldwide.',
  path: '/contact',
  keywords: [
    'Hire Full-Stack Developer Sri Lanka',
    'Contact Dasun Methmal',
    'Freelance Next.js Developer Inquiry',
  ],
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Contact', path: '/contact' },
]);
const faqJsonLd = buildFaqJsonLd();

export default function ContactPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([breadcrumbJsonLd, faqJsonLd]),
        }}
      />
      <Navbar />
      <main className="w-full bg-[#080808] text-white pt-16 sm:pt-24">
        <Contact headingAs="h1" />
        <FaqSection />
      </main>
      <Footer />
    </>
  );
}
