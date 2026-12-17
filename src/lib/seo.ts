import type { Metadata } from 'next';

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://www.dasunmethmal.com'
).replace(/\/+$/, '');

export const SITE_NAME = 'Dasun Methmal';
export const CONTACT_EMAIL = 'dasunmethmal23@gmail.com';
export const DEFAULT_OG_IMAGE = '/images/cover_bg_2.png';

export const FAQ_ITEMS_DATA = [
  {
    question: 'Can I update the website myself after launch?',
    answer:
      'Yes. I build clean, modular architectures with structured data or custom Supabase CMS dashboards so you can easily update projects, blog posts, and inquiries without touching core code.',
  },
  {
    question: 'How long does a typical project take?',
    answer:
      'Focused landing pages and brand websites take 1–2 weeks. Full-stack web applications and AI-integrated platforms typically span 3–8 weeks.',
  },
  {
    question: 'Do I need final designs before we start?',
    answer:
      'Not at all. I handle end-to-end product execution — from UX structure and visual direction to full-stack engineering, SEO setup, and production deployment.',
  },
  {
    question: 'Do you provide ongoing post-launch support?',
    answer:
      'Yes. I offer post-launch performance monitoring, security updates, feature iterations, technical SEO tuning, and ongoing support.',
  },
  {
    question: 'What is your primary engineering stack?',
    answer:
      'Next.js, React, TypeScript, Node.js, Express, Python/Flask for AI & ML microservices, PostgreSQL, Supabase, MongoDB, and Tailwind CSS.',
  },
] as const;

interface PageMetaInput {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  image?: string;
  type?: 'website' | 'article';
}

/**
 * Generates consistent, self-referencing canonical, OpenGraph, and Twitter metadata
 * so subpages never inherit the homepage's canonical URL.
 */
export function buildPageMetadata({
  title,
  description,
  path,
  keywords,
  image = DEFAULT_OG_IMAGE,
  type = 'website',
}: PageMetaInput): Metadata {
  const normalizedPath = path === '/' ? '' : path.startsWith('/') ? path : `/${path}`;
  const canonicalUrl = `${SITE_URL}${normalizedPath}` || SITE_URL;

  return {
    title,
    description,
    ...(keywords && keywords.length > 0 ? { keywords } : {}),
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type,
      locale: 'en_US',
      url: canonicalUrl,
      siteName: SITE_NAME,
      title,
      description,
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
  };
}

export function buildBreadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.path === '/' ? SITE_URL : `${SITE_URL}${item.path}`,
    })),
  };
}

export function buildFaqJsonLd(
  faqs: ReadonlyArray<{ question: string; answer: string }> = FAQ_ITEMS_DATA
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.answer,
      },
    })),
  };
}

export function buildProfessionalServiceJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': `${SITE_URL}/services#service`,
    name: 'Dasun Methmal — Full-Stack Web, AI & UI/UX Engineering Services',
    url: `${SITE_URL}/services`,
    image: `${SITE_URL}${DEFAULT_OG_IMAGE}`,
    description:
      'Freelance full-stack Next.js web development, custom UI/UX design systems, AI/ML microservices, and technical SEO services based in Colombo, Sri Lanka and available worldwide.',
    email: CONTACT_EMAIL,
    telephone: '+94703056192',
    priceRange: '$$',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Colombo',
      addressCountry: 'LK',
    },
    areaServed: ['Sri Lanka', 'United Kingdom', 'United Arab Emirates', 'Worldwide'],
    founder: { '@id': `${SITE_URL}/#person` },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Engineering & Digital Services',
      itemListElement: [
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Full-Stack Web Application Development (Next.js, React, TypeScript, Supabase)',
            provider: { '@id': `${SITE_URL}/#person` },
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'UI/UX Engineering & Editorial Design Systems',
            provider: { '@id': `${SITE_URL}/#person` },
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Applied AI & Machine Learning Integration (Python, Flask, APIs)',
            provider: { '@id': `${SITE_URL}/#person` },
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Technical SEO, Core Web Vitals & Digital Growth',
            provider: { '@id': `${SITE_URL}/#person` },
          },
        },
      ],
    },
  };
}

export function buildBlogPostingJsonLd(post: {
  slug: string;
  title: string;
  description: string;
  author: string;
  publishedIso?: string;
  image: string;
  categoryLabel: string;
  tools: string[];
  wordCount: number;
}) {
  const url = `${SITE_URL}/blog/${post.slug}`;
  const imgUrl = post.image.startsWith('http') ? post.image : `${SITE_URL}${post.image}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
    headline: post.title,
    description: post.description,
    image: [imgUrl],
    datePublished: post.publishedIso || '2026-12-01',
    dateModified: post.publishedIso || '2026-12-08',
    articleSection: post.categoryLabel,
    keywords: post.tools.join(', '),
    wordCount: post.wordCount,
    inLanguage: 'en-US',
    author: {
      '@type': 'Person',
      '@id': `${SITE_URL}/#person`,
      name: post.author || SITE_NAME,
      url: SITE_URL,
    },
    publisher: {
      '@type': 'Person',
      '@id': `${SITE_URL}/#person`,
      name: SITE_NAME,
      url: SITE_URL,
    },
  };
}

export function buildProjectJsonLd(project: {
  id: string;
  title: string;
  subtitle: string;
  description1: string;
  date: string;
  image: string;
  techStack: string[];
  visitUrl?: string;
  githubUrl?: string;
}) {
  const url = `${SITE_URL}/portfolio/${project.id}`;
  const imgUrl = project.image.startsWith('http') ? project.image : `${SITE_URL}${project.image}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    '@id': `${url}#project`,
    name: project.title,
    headline: project.title,
    description: project.subtitle || project.description1,
    url,
    image: imgUrl,
    dateCreated: project.date,
    keywords: project.techStack.join(', '),
    author: {
      '@type': 'Person',
      '@id': `${SITE_URL}/#person`,
      name: SITE_NAME,
      url: SITE_URL,
    },
    ...(project.githubUrl && project.githubUrl !== '#'
      ? { codeRepository: project.githubUrl }
      : {}),
  };
}
