import Link from 'next/link';
import Image from 'next/image';
import type { BlogPostWithContent } from '@/lib/cms/queries';

export default function LatestInsightsSection({
  posts,
}: {
  posts: BlogPostWithContent[];
}) {
  const featured = posts.slice(0, 3);
  if (featured.length === 0) return null;

  return (
    <section
      id="insights-section"
      aria-label="Latest engineering and freelance articles"
      className="w-full bg-[#080808] text-white py-20 sm:py-28 border-t border-dashed border-white/[0.12]"
    >
      <div className="w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-8 mb-12 border-b border-dashed border-white/[0.14]">
          <div>
            <span className="font-mono text-xs tracking-[0.16em] uppercase text-zinc-400 block mb-3">
              [ENGINEERING JOURNAL]
            </span>
            <h2 className="font-display font-normal uppercase tracking-[-0.04em] leading-[0.92] text-3xl sm:text-5xl lg:text-6xl text-white">
              Code &amp; Growth <span className="text-[#9CFF00]">Insights_</span>
            </h2>
          </div>

          <Link
            href="/blog"
            className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.14em] uppercase text-white hover:text-[#9CFF00] transition-colors shrink-0"
          >
            <span>VIEW ALL ARTICLES</span>
            <span className="text-[#9CFF00]">&gt;</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featured.map((post, idx) => (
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
                  sizes="(max-width: 640px) 360px, (max-width: 1024px) 46vw, 31vw"
                  className="object-cover brightness-95 group-hover:brightness-110 group-hover:scale-105 transition-all duration-500"
                />
                <span className="absolute top-3 left-3 bg-[#080808]/85 border border-white/15 backdrop-blur-sm text-[#9CFF00] font-mono text-[10px] font-semibold tracking-[0.14em] uppercase px-2.5 py-1">
                  {post.categoryLabel}
                </span>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                <div>
                  <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.14em] uppercase text-zinc-500 mb-2.5">
                    <span>
                      {post.date} · {post.readTime}
                    </span>
                    <span>{String(idx + 1).padStart(2, '0')}</span>
                  </div>
                  <h3 className="font-display text-lg sm:text-xl font-medium text-white group-hover:text-[#9CFF00] transition-colors leading-snug">
                    {post.title}
                  </h3>
                  <p className="font-body text-sm text-zinc-400 mt-2.5 leading-relaxed line-clamp-3">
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
      </div>
    </section>
  );
}
