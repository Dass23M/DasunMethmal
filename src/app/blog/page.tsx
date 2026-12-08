import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { getPublicBlogPosts } from '@/lib/cms/queries';
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Engineering & Freelance Blog — Next.js, Supabase, AI & Web Security Guides',
  description:
    'Practical software engineering guides, Next.js & Supabase architecture blueprints, Core Web Vitals optimization, OWASP security checklists, and hiring tips for founders.',
  path: '/blog',
  keywords: [
    'Next.js Blog',
    'Full-Stack Programming Guides',
    'Supabase RLS Tutorial',
    'Hire Freelance Developer Sri Lanka',
    'Web Performance Optimization',
  ],
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Blog', path: '/blog' },
]);

export default async function BlogPage() {
  const posts = await getPublicBlogPosts();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <Navbar />
      <main className="w-full bg-[#080808] text-white pt-20 sm:pt-24">
        <section className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-10 sm:pt-14 pb-8 sm:pb-12">
          <span className="font-mono text-xs tracking-[0.16em] uppercase text-[#9CFF00] block mb-4">
            [04 / BLOG &amp; ENGINEERING INSIGHTS]
          </span>
          <h1 className="font-display font-medium uppercase tracking-[-0.04em] leading-[0.9] text-[clamp(2.5rem,11vw,7.5rem)] text-white">
            Code &amp; Craft<span className="text-[#9CFF00]">_</span>
            <br />
            Journal
          </h1>
          <p className="font-body text-sm sm:text-base text-zinc-400 max-w-2xl mt-6 leading-relaxed">
            Deep dives on Next.js full-stack architecture, Supabase security, applied AI integration, web performance, and building high-ROI digital products for startups and businesses.
          </p>
        </section>

        <section className="w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pb-28">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post, idx) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group bg-[#111111] border border-white/[0.1] hover:border-[#9CFF00] transition-colors flex flex-col justify-between"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-[#0B0B0B]">
                  <Image
                    src={post.image}
                    alt={post.title}
                    fill
                    quality={85}
                    sizes="(max-width: 640px) 360px, (max-width: 1024px) 46vw, 32vw"
                    className="object-cover brightness-95 group-hover:brightness-110 group-hover:scale-105 transition-all duration-500"
                  />
                  <span className="absolute top-3 left-3 bg-[#080808]/85 border border-white/15 backdrop-blur-sm text-[#9CFF00] font-mono text-[10px] font-semibold tracking-[0.14em] uppercase px-2.5 py-1">
                    {post.categoryLabel}
                  </span>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                  <div>
                    <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.14em] uppercase text-zinc-500 mb-2">
                      <span>
                        {post.date} · {post.readTime}
                      </span>
                      <span>{String(idx + 1).padStart(2, '0')}</span>
                    </div>
                    <h2 className="font-display text-xl font-medium text-white group-hover:text-[#9CFF00] transition-colors leading-snug">
                      {post.title}
                    </h2>
                    <p className="font-body text-sm text-zinc-400 mt-2.5 leading-relaxed">
                      {post.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-dashed border-white/10 flex items-center justify-between font-mono text-[11px] tracking-[0.14em] uppercase">
                    <span className="text-zinc-500">{post.tools.slice(0, 2).join(' · ')}</span>
                    <span className="text-white group-hover:text-[#9CFF00]">READ &gt;</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
