import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ServicesEditorial from '@/components/sections/ServicesEditorial';
import AcidBanner from '@/components/sections/AcidBanner';
import FaqSection from '@/components/sections/FaqSection';
import Contact from '@/components/sections/Contact';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
  buildProfessionalServiceJsonLd,
} from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Full-Stack Next.js & AI Dev Services (2026)',
  description:
    'Hire Dasun Methmal in Sri Lanka for custom Next.js & TypeScript web apps, Supabase backends, AI/ML workflows, UI/UX design systems, and Technical SEO.',
  path: '/services',
  keywords: [
    'Full-Stack Web Development Sri Lanka',
    'Hire Next.js Developer',
    'Freelance AI Engineer Sri Lanka',
    'UI/UX Engineering Services',
    'Technical SEO Next.js',
  ],
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Services', path: '/services' },
]);
const serviceJsonLd = buildProfessionalServiceJsonLd();
const faqJsonLd = buildFaqJsonLd();

const PROCESS_STEPS = [
  {
    num: '01',
    title: 'Discovery & Architecture',
    desc: 'Defining product goals, system data models, and technical milestones before writing code.',
  },
  {
    num: '02',
    title: 'Interface & Motion',
    desc: 'Designing clean typographic hierarchy, responsive layouts, and purposeful interactions.',
  },
  {
    num: '03',
    title: 'Full-Stack Engineering',
    desc: 'Building fast, maintainable TypeScript, Next.js, Node.js, and Python/AI microservices.',
  },
  {
    num: '04',
    title: 'Launch & Growth',
    desc: 'Performance audits, technical SEO, analytics instrumentation, and continuous iteration.',
  },
];

const ENGAGEMENT_TIERS = [
  {
    name: 'Brand & Landing Website',
    timeline: '1–2 Weeks',
    stack: 'Next.js · Tailwind · Technical SEO · CMS',
    bestFor: 'Consultants, agencies & growing businesses needing sub-second speed and organic Google leads.',
  },
  {
    name: 'Custom SaaS / Web App MVP',
    timeline: '4–6 Weeks',
    stack: 'Next.js · TypeScript · Supabase RLS · Stripe',
    bestFor: 'Startups & founders launching multi-user dashboards, portals, or revenue-ready SaaS products.',
  },
  {
    name: 'AI / ML Workflow Integration',
    timeline: '2–5 Weeks',
    stack: 'Python · FastAPI/Flask · RAG · Next.js APIs',
    bestFor: 'Teams automating lead qualification, predictive scoring, or internal document search.',
  },
  {
    name: 'Speed, Security & SEO Audit',
    timeline: '3–5 Days',
    stack: 'Core Web Vitals · OWASP · JSON-LD · GSC',
    bestFor: 'Existing React/Next.js sites aiming for 95+ Lighthouse scores and clean indexing.',
  },
];

export default function ServicesPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([breadcrumbJsonLd, serviceJsonLd, faqJsonLd]),
        }}
      />
      <Navbar />
      <main className="w-full bg-[#080808] text-white pt-20 sm:pt-24">
        <section className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-10 sm:pt-14 pb-8 sm:pb-12">
          <span className="font-mono text-xs tracking-[0.16em] uppercase text-[#9CFF00] block mb-4">
            [02 / SERVICES · SRI LANKA &amp; WORLDWIDE]
          </span>
          <h1 className="font-display font-medium uppercase tracking-[-0.04em] leading-[0.9] text-[clamp(2.35rem,9.5vw,7rem)] text-white">
            Full-Stack &amp; AI<span className="text-[#9CFF00]">_</span>
            <br />
            Services
          </h1>
          <p className="font-body text-sm sm:text-base text-zinc-400 max-w-2xl mt-6 leading-relaxed">
            Partner directly with a Colombo, Sri Lanka-based Full-Stack Software Engineer working with startups and businesses across the UK, UAE, Australia, and worldwide. Explore{' '}
            <Link href="/works" className="text-[#9CFF00] underline decoration-[#9CFF00]/40 underline-offset-4 hover:decoration-[#9CFF00]">
              live client case studies
            </Link>{' '}
            or read our{' '}
            <Link href="/blog/hire-full-stack-developer-sri-lanka-guide" className="text-[#9CFF00] underline decoration-[#9CFF00]/40 underline-offset-4 hover:decoration-[#9CFF00]">
              2026 hiring &amp; pricing guide
            </Link>
            .
          </p>
        </section>

        <ServicesEditorial />
        <AcidBanner />

        {/* Commercial Engagement Matrix */}
        <section className="w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-20 sm:pt-24">
          <div className="flex items-center justify-between pb-6 mb-10 border-b border-dashed border-white/[0.14] font-mono text-xs uppercase tracking-[0.16em] text-zinc-400">
            <span>[ENGAGEMENT MODELS]</span>
            <span className="text-white">FIXED MILESTONES</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ENGAGEMENT_TIERS.map((tier) => (
              <div
                key={tier.name}
                className="bg-[#111111] border border-white/[0.1] hover:border-[#9CFF00] p-7 flex flex-col justify-between gap-6 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-4 font-mono text-[11px] tracking-[0.14em] uppercase">
                    <span className="text-[#9CFF00]">{tier.timeline}</span>
                    <span className="text-zinc-500">{tier.stack}</span>
                  </div>
                  <h2 className="font-display text-2xl text-white font-medium">
                    {tier.name}
                  </h2>
                  <p className="font-body text-sm text-zinc-400 leading-relaxed">
                    {tier.bestFor}
                  </p>
                </div>

                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.14em] uppercase text-white hover:text-[#9CFF00] transition-colors"
                >
                  <span>SCOPE THIS BUILD</span>
                  <span className="text-[#9CFF00]">&gt;</span>
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* Process Grid */}
        <section className="w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-20 sm:py-28">
          <div className="flex items-center justify-between pb-6 mb-12 border-b border-dashed border-white/[0.14] font-mono text-xs uppercase tracking-[0.16em] text-zinc-400">
            <span>[WORKFLOW]</span>
            <span className="text-white">04 PHASES</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PROCESS_STEPS.map((step) => (
              <div
                key={step.num}
                className="bg-[#111111] border border-white/[0.1] p-7 flex flex-col justify-between gap-8 hover:border-[#9CFF00] transition-colors"
              >
                <span className="font-mono text-xs text-[#9CFF00] tracking-[0.16em]">
                  {step.num}
                </span>
                <div>
                  <h3 className="font-display text-xl text-white font-medium mb-3">
                    {step.title}
                  </h3>
                  <p className="font-body text-sm text-zinc-400 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <FaqSection />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
