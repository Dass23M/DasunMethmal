import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { blogPosts } from '@/data/blog';
import { getPublicBlogPosts } from '@/lib/cms/queries';
import {
  buildBlogPostingJsonLd,
  buildBreadcrumbJsonLd,
  buildPageMetadata,
} from '@/lib/seo';

interface Props {
  params: { slug: string };
}

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props) {
  const posts = await getPublicBlogPosts();
  const post = posts.find((p) => p.slug === params.slug);
  const title = post ? post.title : 'Engineering Blog';
  const description = post
    ? post.description
    : 'Full-stack engineering, AI integration, and freelance development insights by Dasun Methmal.';
  const image = post?.heroImage || post?.image || '/images/cover_bg_2.png';

  return buildPageMetadata({
    title,
    description,
    path: `/blog/${params.slug}`,
    keywords: post?.keywords || post?.tools,
    image,
    type: 'article',
  });
}

function parseContentBlocks(content: string) {
  return content
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      if (block.startsWith('## ')) {
        return { type: 'heading' as const, text: block.replace(/^##\s+/, '') };
      }
      const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
      const isList = lines.length > 1 && lines.every((l) => /^(-|\d+\.)\s+/.test(l));
      if (isList) {
        return {
          type: 'list' as const,
          items: lines.map((l) => l.replace(/^(-|\d+\.)\s+/, '')),
        };
      }
      return { type: 'paragraph' as const, text: block };
    });
}

export default async function BlogSinglePage({ params }: Props) {
  const posts = await getPublicBlogPosts();
  const postIndex = posts.findIndex((p) => p.slug === params.slug);
  if (postIndex === -1) notFound();

  const post = posts[postIndex];
  const prevPost = postIndex > 0 ? posts[postIndex - 1] : null;
  const nextPost = postIndex < posts.length - 1 ? posts[postIndex + 1] : null;
  const relatedPosts = posts.filter((p) => p.slug !== post.slug).slice(0, 2);

  const blocks = parseContentBlocks(post.content || '');
  const wordCount = (post.content || post.description).split(/\s+/).filter(Boolean).length;

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Blog', path: '/blog' },
    { name: post.title, path: `/blog/${post.slug}` },
  ]);

  const articleJsonLd = buildBlogPostingJsonLd({
    slug: post.slug,
    title: post.title,
    description: post.description,
    author: post.author,
    publishedIso: post.publishedIso,
    image: post.heroImage || post.image,
    categoryLabel: post.categoryLabel,
    tools: post.tools,
    wordCount,
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([breadcrumbJsonLd, articleJsonLd]),
        }}
      />
      <Navbar />
      <main className="w-full bg-[#080808] text-white pt-24">
        <article className="w-full max-w-[1040px] mx-auto px-5 sm:px-8 lg:px-12 py-14 sm:py-20">
          {/* Top Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center justify-between pb-6 mb-10 border-b border-dashed border-white/[0.15] font-mono text-xs tracking-[0.14em] uppercase"
          >
            <Link href="/blog" className="text-zinc-400 hover:text-[#9CFF00] transition-colors">
              &lt; BACK TO BLOG
            </Link>
            <span className="text-[#9CFF00]">[{post.categoryLabel}]</span>
          </nav>

          {/* Header */}
          <header className="space-y-5 mb-12">
            <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] tracking-[0.14em] uppercase text-zinc-400">
              <span>BY {post.author}</span>
              <span className="w-1 h-1 bg-[#9CFF00]" />
              <time dateTime={post.publishedIso || '2026-12-01'}>{post.date}</time>
              <span className="w-1 h-1 bg-[#9CFF00]" />
              <span>{post.readTime}</span>
            </div>

            <h1 className="font-display font-medium text-3xl sm:text-5xl lg:text-6xl tracking-[-0.03em] leading-[1.06] text-white">
              {post.title}
            </h1>

            <p className="font-body text-base sm:text-xl text-zinc-400 leading-relaxed max-w-3xl">
              {post.description}
            </p>
          </header>

          {/* Hero Artwork */}
          <div className="relative w-full aspect-[16/10] bg-[#111111] border border-white/[0.1] overflow-hidden mb-12">
            <Image
              src={post.heroImage || post.image}
              alt={post.title}
              fill
              priority
              quality={82}
              sizes="(max-width: 1040px) 100vw, 1040px"
              className="object-cover"
            />
          </div>

          {/* Structured Article Body */}
          <div className="space-y-6 font-body text-base sm:text-lg text-zinc-300 leading-relaxed max-w-3xl">
            {blocks.length > 0 ? (
              blocks.map((block, i) => {
                if (block.type === 'heading') {
                  return (
                    <h2
                      key={i}
                      className="font-display text-2xl sm:text-3xl text-white font-medium pt-4 tracking-tight"
                    >
                      {block.text}
                    </h2>
                  );
                }
                if (block.type === 'list') {
                  return (
                    <ul key={i} className="space-y-3 pl-1">
                      {block.items.map((item, j) => (
                        <li key={j} className="flex items-start gap-3 text-zinc-300">
                          <span className="text-[#9CFF00] font-mono mt-0.5">▪</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  );
                }
                return <p key={i}>{block.text}</p>;
              })
            ) : (
              <p>{post.description}</p>
            )}

            {/* Tech & Keywords Tags */}
            <div className="pt-8 border-t border-dashed border-white/[0.15]">
              <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-zinc-500 block mb-3">
                TECHNOLOGIES &amp; TOPICS
              </span>
              <div className="flex flex-wrap gap-2">
                {post.tools.map((tool) => (
                  <span
                    key={tool}
                    className="bg-[#E5E5E5] text-black font-mono text-[10px] font-semibold tracking-[0.14em] uppercase px-3 py-1"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Freelance Conversion Banner (Internal Link Equity + Lead Capture) */}
          <div className="mt-14 bg-[#111111] border border-[#9CFF00]/40 p-7 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#9CFF00] block">
                [AVAILABLE FOR FREELANCE PROJECTS]
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-medium text-white">
                Need a Full-Stack or AI Engineer for your next build?
              </h2>
              <p className="font-body text-sm text-zinc-400">
                Let&apos;s turn your idea into a fast, secure, SEO-ready web application.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/contact"
                className="chamfer-btn bg-[#9CFF00] hover:bg-[#B4FF3D] text-black font-mono font-bold text-xs tracking-[0.14em] uppercase px-6 py-3.5 transition-colors"
              >
                START A PROJECT &gt;
              </Link>
              <Link
                href="/works"
                className="border border-white/20 hover:border-[#9CFF00] text-white hover:text-[#9CFF00] font-mono text-xs tracking-[0.14em] uppercase px-5 py-3.5 transition-colors"
              >
                VIEW WORKS
              </Link>
            </div>
          </div>

          {/* Related Articles (Contextual Internal Links) */}
          {relatedPosts.length > 0 && (
            <div className="mt-14 pt-10 border-t border-dashed border-white/[0.15]">
              <span className="font-mono text-xs tracking-[0.16em] uppercase text-[#9CFF00] block mb-6">
                [CONTINUE READING]
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {relatedPosts.map((rel) => (
                  <Link
                    key={rel.slug}
                    href={`/blog/${rel.slug}`}
                    className="group bg-[#111111] border border-white/[0.1] hover:border-[#9CFF00] p-6 transition-colors"
                  >
                    <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-zinc-500 block mb-2">
                      {rel.categoryLabel} · {rel.readTime}
                    </span>
                    <span className="font-display text-lg text-white group-hover:text-[#9CFF00] transition-colors block leading-snug">
                      {rel.title}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Post Pagination */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-10 pt-10 border-t border-dashed border-white/[0.15]">
            {prevPost ? (
              <Link
                href={`/blog/${prevPost.slug}`}
                className="group bg-[#111111] hover:bg-[#9CFF00] border border-white/[0.1] p-6 transition-colors"
              >
                <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-zinc-500 group-hover:text-black block mb-2">
                  &lt; PREVIOUS
                </span>
                <span className="font-display text-lg text-white group-hover:text-black block">
                  {prevPost.title}
                </span>
              </Link>
            ) : (
              <div />
            )}

            {nextPost && (
              <Link
                href={`/blog/${nextPost.slug}`}
                className="group bg-[#111111] hover:bg-[#9CFF00] border border-white/[0.1] p-6 transition-colors text-left sm:text-right"
              >
                <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-zinc-500 group-hover:text-black block mb-2">
                  NEXT &gt;
                </span>
                <span className="font-display text-lg text-white group-hover:text-black block">
                  {nextPost.title}
                </span>
              </Link>
            )}
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
