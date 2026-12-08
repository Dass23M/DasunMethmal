import type { Metadata } from 'next';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Hero from '@/components/sections/Hero';
import About from '@/components/sections/About';
import AcidBanner from '@/components/sections/AcidBanner';
import ServicesEditorial from '@/components/sections/ServicesEditorial';
import LogoSlider from '@/components/sections/LogoSlider';
import WorksResultsSection from '@/components/sections/WorksResultsSection';
import Testimonials from '@/components/sections/Testimonials';
import SpotlightSection from '@/components/sections/SpotlightSection';
import LatestInsightsSection from '@/components/sections/LatestInsightsSection';
import Contact from '@/components/sections/Contact';
import {
  getPublicBlogPosts,
  getPublicProjects,
  getPublicSiteSettings,
  getPublicTestimonials,
} from '@/lib/cms/queries';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Dasun Methmal | Full-Stack Developer, AI Engineer & UI/UX Designer (Sri Lanka)',
  description:
    'Freelance Full-Stack Developer & Creative Software Engineer in Sri Lanka specializing in Next.js, TypeScript, Supabase, AI/ML Systems, and high-converting web applications.',
  path: '/',
});

export default async function HomePage() {
  const [projects, testimonials, settings, posts] = await Promise.all([
    getPublicProjects(),
    getPublicTestimonials(),
    getPublicSiteSettings(),
    getPublicBlogPosts(),
  ]);

  return (
    <>
      <Navbar />
      <main id="main-content" className="w-full bg-[#080808] text-white">
        <Hero />
        <About
          availableForProjects={settings.available_for_projects}
          availabilityLabel={settings.availability_label}
          tagline={settings.tagline}
        />
        <AcidBanner />
        <ServicesEditorial />
        <LogoSlider />
        <WorksResultsSection projects={projects} />
        <Testimonials items={testimonials} />
        <SpotlightSection />
        <LatestInsightsSection posts={posts} />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
