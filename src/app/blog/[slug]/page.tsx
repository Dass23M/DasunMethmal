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
  buildFaqJsonLd,
  buildPageMetadata,
} from '@/lib/seo';

export const revalidate = 3600;
export const dynamicParams = true;

interface Props {
  params: { slug: string };
}

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props) {
  const posts = await getPublicBlogPosts();
  const post = posts.find((p) => p.slug === params.slug);
  const title = post ? post.seoTitle || post.title : 'Engineering Blog';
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

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

type ContentBlock =
  | { type: 'heading'; text: string; id: string }
  | { type: 'subheading'; text: string }
  | { type: 'code'; lang: string; code: string }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'list'; items: string[] }
  | { type: 'paragraph'; text: string };

function parseContentBlocks(content: string): ContentBlock[] {
  const blocks: ContentBlock[] = [];
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block ```lang
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim() || 'code';
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // consume closing ```
      blocks.push({ type: 'code', lang, code: codeLines.join('\n') });
      continue;
    }

    // Heading ## / ###
    if (trimmed.startsWith('## ')) {
      const text = trimmed.replace(/^##\s+/, '');
      blocks.push({ type: 'heading', text, id: slugifyHeading(text) });
      i++;
      continue;
    }
    if (trimmed.startsWith('### ')) {
      blocks.push({ type: 'subheading', text: trimmed.replace(/^###\s+/, '') });
      i++;
      continue;
    }

    // Markdown table
    if (trimmed.startsWith('|') && i + 1 < lines.length && lines[i + 1].trim().startsWith('|')) {
      const parseRow = (rowLine: string) =>
        rowLine
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim());

      const headers = parseRow(trimmed);
      i += 2; // skip header & separator row
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(parseRow(lines[i]));
        i++;
      }
      blocks.push({ type: 'table', headers, rows });
      continue;
    }

    // Bullet / numbered list
    if (/^(-|\d+\.)\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^(-|\d+\.)\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^(-|\d+\.)\s+/, ''));
        i++;
      }
      blocks.push({ type: 'list', items });
      continue;
    }

    // Paragraph (collect until blank line or structural block)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('## ') &&
      !lines[i].trim().startsWith('### ') &&
      !lines[i].trim().startsWith('|') &&
      !/^(-|\d+\.)\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    if (paraLines.length > 0) {
      blocks.push({ type: 'paragraph', text: paraLines.join(' ') });
    }
  }

  return blocks;
}

function renderInlineMarkdown(text: string): React.ReactNode[] {
  const tokenRe = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|`[^`]+`)/g;
  const parts = text.split(tokenRe);
  return parts.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith('[') && part.includes('](') && part.endsWith(')')) {
      const mid = part.indexOf('](');
      const label = part.slice(1, mid);
      const href = part.slice(mid + 2, -1);
      if (href.startsWith('/')) {
        return (
          <Link
            key={idx}
            href={href}
            className="text-[#9CFF00] underline decoration-[#9CFF00]/40 underline-offset-4 hover:decoration-[#9CFF00] transition-colors"
          >
            {label}
          </Link>
        );
      }
      return (
        <a
          key={idx}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#9CFF00] underline decoration-[#9CFF00]/40 underline-offset-4 hover:decoration-[#9CFF00] transition-colors"
        >
          {label}
        </a>
      );
    }
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="text-white font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="font-mono text-[0.86em] text-[#9CFF00] bg-white/[0.06] border border-white/[0.08] px-1.5 py-0.5"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{part}</span>;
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
  const headings = blocks.filter(
    (b): b is Extract<ContentBlock, { type: 'heading' }> => b.type === 'heading'
  );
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

  const schemas: Record<string, unknown>[] = [breadcrumbJsonLd, articleJsonLd];
  if (post.faqs && post.faqs.length > 0) {
    schemas.push(buildFaqJsonLd(post.faqs));
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schemas),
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
          <div className="relative w-full aspect-video bg-[#0B0B0B] border border-white/[0.1] overflow-hidden mb-12">
            <Image
              src={post.heroImage || post.image}
              alt={post.title}
              fill
              priority
              quality={85}
              sizes="(max-width: 1040px) 100vw, 1040px"
              className="object-cover"
            />
          </div>

          {/* Key Takeaways + Table of Contents (Jump Links for SERP & AI Overviews) */}
          {(post.keyTakeaways?.length || headings.length >= 3) && (
            <div className="max-w-3xl mb-12 grid grid-cols-1 gap-6">
              {post.keyTakeaways && post.keyTakeaways.length > 0 && (
                <div className="bg-[#111111] border border-[#9CFF00]/30 p-6 sm:p-7">
                  <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#9CFF00] block mb-3">
                    [KEY TAKEAWAYS]
                  </span>
                  <ul className="space-y-2.5">
                    {post.keyTakeaways.map((point, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-sm sm:text-base text-zinc-200">
                        <span className="text-[#9CFF00] font-mono mt-0.5">▪</span>
                        <span>{renderInlineMarkdown(point)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {headings.length >= 3 && (
                <nav
                  aria-label="Table of contents"
                  className="bg-[#0D0D0D] border border-white/[0.1] p-5 sm:p-6"
                >
                  <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-zinc-400 block mb-3">
                    [IN THIS GUIDE]
                  </span>
                  <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
                    {headings.map((h, idx) => (
                      <li key={h.id}>
                        <a
                          href={`#${h.id}`}
                          className="group flex items-baseline gap-2.5 font-body text-sm text-zinc-300 hover:text-[#9CFF00] transition-colors"
                        >
                          <span className="font-mono text-[10px] text-zinc-500 group-hover:text-[#9CFF00]">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span>{h.text}</span>
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              )}
            </div>
          )}

          {/* Structured Article Body */}
          <div className="space-y-6 font-body text-base sm:text-lg text-zinc-300 leading-relaxed max-w-3xl">
            {blocks.length > 0 ? (
              blocks.map((block, i) => {
                if (block.type === 'heading') {
                  return (
                    <h2
                      key={i}
                      id={block.id}
                      className="scroll-mt-28 font-display text-2xl sm:text-3xl text-white font-medium pt-6 tracking-tight"
                    >
                      {block.text}
                    </h2>
                  );
                }
                if (block.type === 'subheading') {
                  return (
                    <h3
                      key={i}
                      className="font-display text-xl sm:text-2xl text-white font-medium pt-2 tracking-tight"
                    >
                      {block.text}
                    </h3>
                  );
                }
                if (block.type === 'code') {
                  return (
                    <div
                      key={i}
                      className="bg-[#0B0B0B] border border-white/[0.12] overflow-hidden my-2"
                    >
                      <div className="flex items-center justify-between px-4 py-2 border-b border-white/[0.08] bg-[#121212] font-mono text-[10px] tracking-[0.16em] uppercase text-zinc-400">
                        <span className="text-[#9CFF00]">{block.lang}</span>
                        <span>PRODUCTION PATTERN</span>
                      </div>
                      <pre className="p-4 sm:p-5 overflow-x-auto font-mono text-xs sm:text-sm leading-relaxed text-zinc-200">
                        <code>{block.code}</code>
                      </pre>
                    </div>
                  );
                }
                if (block.type === 'table') {
                  return (
                    <div
                      key={i}
                      className="overflow-x-auto border border-white/[0.12] bg-[#0D0D0D] my-2"
                    >
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="border-b border-white/[0.12] bg-[#141414]">
                            {block.headers.map((head, hi) => (
                              <th
                                key={hi}
                                className="px-4 py-3 font-mono text-[11px] tracking-[0.12em] uppercase text-[#9CFF00] font-semibold"
                              >
                                {head}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.08]">
                          {block.rows.map((row, ri) => (
                            <tr key={ri} className="hover:bg-white/[0.02]">
                              {row.map((cell, ci) => (
                                <td key={ci} className="px-4 py-3 text-zinc-300 align-top">
                                  {renderInlineMarkdown(cell)}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  );
                }
                if (block.type === 'list') {
                  return (
                    <ul key={i} className="space-y-3 pl-1">
                      {block.items.map((item, j) => (
                        <li key={j} className="flex items-start gap-3 text-zinc-300">
                          <span className="text-[#9CFF00] font-mono mt-0.5">▪</span>
                          <span>{renderInlineMarkdown(item)}</span>
                        </li>
                      ))}
                    </ul>
                  );
                }
                return <p key={i}>{renderInlineMarkdown(block.text)}</p>;
              })
            ) : (
              <p>{post.description}</p>
            )}

            {/* Per-Post Frequently Asked Questions (Matches FAQPage JSON-LD) */}
            {post.faqs && post.faqs.length > 0 && (
              <section
                aria-label="Frequently asked questions"
                className="pt-8 mt-8 border-t border-dashed border-white/[0.15] space-y-5"
              >
                <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#9CFF00] block">
                  [FREQUENTLY ASKED QUESTIONS]
                </span>
                <div className="space-y-4">
                  {post.faqs.map((faq, fi) => (
                    <div
                      key={fi}
                      className="bg-[#111111] border border-white/[0.1] p-5 sm:p-6 space-y-2"
                    >
                      <h3 className="font-display text-lg sm:text-xl text-white font-medium">
                        {faq.question}
                      </h3>
                      <p className="font-body text-sm sm:text-base text-zinc-300 leading-relaxed">
                        {faq.answer}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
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
