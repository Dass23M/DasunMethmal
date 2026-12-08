export interface BlogPost {
  id: number;
  slug: string;
  title: string;
  category: 'engineering' | 'freelance' | 'ai' | 'performance';
  categoryLabel: string;
  author: string;
  readTime: string;
  image: string;
  heroImage: string;
  date: string;
  publishedIso: string;
  tools: string[];
  keywords: string[];
  description: string;
  content: string;
}

export const blogPosts: BlogPost[] = [
  {
    id: 1,
    slug: 'nextjs-supabase-production-architecture-guide',
    title: 'Building Production-Ready Next.js & Supabase Web Apps (Security, RLS & Speed)',
    category: 'engineering',
    categoryLabel: 'Full-Stack Architecture',
    author: 'Dasun Methmal',
    readTime: '6 min read',
    image: '/images/blog/nextjs-supabase-architecture.webp',
    heroImage: '/images/blog/nextjs-supabase-architecture.webp',
    date: 'Dec 2026',
    publishedIso: '2026-12-06',
    tools: ['Next.js', 'TypeScript', 'Supabase', 'PostgreSQL', 'Vercel'],
    keywords: [
      'Next.js Supabase architecture',
      'Full-stack developer Sri Lanka',
      'Supabase Row Level Security',
      'production Next.js web app',
    ],
    description:
      'A practical engineering blueprint for shipping fast, secure full-stack SaaS and business web applications with Next.js App Router, Supabase PostgreSQL, Row-Level Security, and Vercel.',
    content: `## Why Next.js + Supabase Dominates Modern Full-Stack Builds

Founders and growing businesses need web applications that ship fast without accumulating fragile infrastructure debt. Combining Next.js App Router with Supabase PostgreSQL gives teams server-rendered SEO performance, edge caching, relational data integrity, authentication, and object storage under one streamlined architecture.

Instead of maintaining a separate Express API server, Redis layer, and manual S3 bucket policies from day one, a disciplined Next.js + Supabase stack cuts time-to-market in half while keeping hosting costs predictable as traffic scales.

## Designing Row-Level Security (RLS) Properly

The most common security mistake in Supabase projects is leaving tables exposed to the public anon key or relying only on frontend route guards. Production applications must enforce defense-in-depth at three layers:

1. Edge Middleware for session cookie refresh and role-based route protection.
2. Server-side API verification using verified session tokens rather than trusting client payloads.
3. PostgreSQL Row-Level Security policies tied to immutable JWT app_metadata roles so unauthorized reads and writes are rejected directly by the database engine.

When service-role keys are isolated strictly inside server-side Route Handlers, sensitive records such as customer leads, billing logs, and internal analytics remain unreachable from browser DevTools.

## Keeping TTFB and Page Transitions Under 200ms

Speed directly impacts both Google rankings and client conversion rates. In Next.js App Router, keep heavy data fetching inside Server Components, use static generation with On-Demand ISR (revalidatePath) for public pages, and avoid unnecessary client-side state updates during scroll events.

Pair this with automated AVIF/WebP image delivery and lean CSS bundles so mobile visitors on 4G connections experience near-instant page loads.

## Ready to Launch a Scalable Web Platform?

Whether you are launching a SaaS MVP, an internal operations dashboard, or a custom client portal, choosing clean architecture early saves months of refactoring later. Explore real case studies in the Works archive or schedule a technical discovery call to map out your build.`,
  },
  {
    id: 2,
    slug: 'hire-full-stack-developer-sri-lanka-guide',
    title: 'How to Hire a Full-Stack Developer in Sri Lanka for Startups & SaaS (2026 Guide)',
    category: 'freelance',
    categoryLabel: 'Freelance & Hiring',
    author: 'Dasun Methmal',
    readTime: '5 min read',
    image: '/images/blog/hire-fullstack-developer-sri-lanka.webp',
    heroImage: '/images/blog/hire-fullstack-developer-sri-lanka.webp',
    date: 'Dec 2026',
    publishedIso: '2026-12-03',
    tools: ['Next.js', 'React', 'Node.js', 'TypeScript', 'PostgreSQL'],
    keywords: [
      'hire full-stack developer Sri Lanka',
      'freelance web developer Colombo',
      'Next.js freelance developer',
      'startup MVP developer Sri Lanka',
    ],
    description:
      'What founders, agencies, and international startups should evaluate when hiring a freelance full-stack software engineer in Sri Lanka — technical benchmarks, communication, pricing, and delivery workflow.',
    content: `## Why Global Startups Hire Software Engineers in Sri Lanka

Sri Lanka has built a strong international reputation for software engineering talent, UK-accredited computer science degrees, strong English communication, and overlap with both European and Middle Eastern working hours. For startups in the UK, UAE, Australia, and North America, partnering directly with an independent senior-minded full-stack developer removes agency overhead while preserving high engineering quality.

## 5 Technical Signals to Check Before Hiring

Before signing a freelance contract, evaluate concrete engineering evidence rather than generic slide decks:

1. Live Production Deployments: Inspect real deployed apps on mobile and desktop. Check page speed, layout stability, and interactive responsiveness.
2. End-to-End Ownership: Can the engineer handle UI/UX architecture, TypeScript frontend, REST APIs, database schema design, and cloud deployment cleanly?
3. Security Fundamentals: Ask how they handle authentication cookies, input validation, rate limiting, and environment secrets.
4. Technical SEO & Performance: A slow SPA that Google cannot index will stall growth. Modern builds should ship with semantic HTML, structured data, and fast Core Web Vitals.
5. Maintainable Handoff: Clean Git commit history, modular code, and an intuitive CMS or admin console so your team is never locked in.

## Clear Milestones Beat Hourly Guesswork

Successful freelance web projects follow transparent phases: Discovery & Architecture (Days 1–3), Visual Interface & Component System (Week 1–2), Core Full-Stack & API Engineering (Week 2–4), and QA Audit, SEO Setup & Production Launch. Fixed-scope milestones align both sides on real deliverables instead of padded hours.

## Looking for a Reliable Engineering Partner?

Based in Colombo and working with clients worldwide, I build custom Next.js web applications, AI-powered tools, and conversion-focused business websites end-to-end. Review past client work or reach out via the Contact page to discuss your roadmap.`,
  },
  {
    id: 3,
    slug: 'ai-integration-for-business-web-apps',
    title: 'Practical AI & Machine Learning Integration for Modern Business Web Applications',
    category: 'ai',
    categoryLabel: 'AI & ML Engineering',
    author: 'Dasun Methmal',
    readTime: '6 min read',
    image: '/images/blog/ai-integration-business-web-apps.webp',
    heroImage: '/images/blog/ai-integration-business-web-apps.webp',
    date: 'Nov 2026',
    publishedIso: '2026-11-28',
    tools: ['Python', 'Flask', 'Next.js', 'REST APIs', 'Machine Learning'],
    keywords: [
      'AI integration web application',
      'machine learning web app developer',
      'Python Flask Next.js AI',
      'custom AI developer Sri Lanka',
    ],
    description:
      'How to integrate real-world AI workflows, predictive ML models, and automated recommendations into production Next.js web apps without over-engineering or breaking latency budgets.',
    content: `## Moving Beyond AI Hype to Measurable Business Value

Many businesses want AI inside their digital products, yet struggle to turn prototypes into reliable production software. The highest-ROI AI features solve concrete bottlenecks: predictive risk scoring, intelligent lead routing, automated document parsing, personalized career or product recommendations, and smart workflow automation.

In real projects such as ThyroTrack (thyroid cancer risk prediction) and the AI Career Path Recommendation System, pairing clean UX with explainable model outputs made complex machine learning accessible to everyday users.

## Clean Microservice Architecture: Next.js + Python ML APIs

Keeping your user-facing web platform in Next.js/TypeScript while running Python ML inference (FastAPI or Flask) as a dedicated service gives you the best of both ecosystems:

- Frontend & Edge Layer (Next.js): Fast SSR rendering, authentication, input sanitization, and instant UI feedback.
- API Gateway Layer (/api/*): Validates requests, enforces rate limits, hides model endpoints, and logs usage securely.
- Inference Service (Python): Runs scikit-learn, XGBoost, or LLM API pipelines cleanly without blocking Node.js event loops.

## Designing Trustworthy AI Interfaces

Users abandon black-box AI tools they do not understand. Always show clear loading states, confidence indicators, human-readable explanations of why a prediction or recommendation was made, and graceful fallback UI when an external AI provider times out.

## Want to Add Practical AI to Your Product?

If you have an existing web platform or a new SaaS concept that needs predictive ML models, LLM automation, or intelligent dashboards, let us scope a focused MVP that ships cleanly and delivers measurable results.`,
  },
  {
    id: 4,
    slug: 'nextjs-core-web-vitals-performance-checklist',
    title: 'Next.js Core Web Vitals Checklist: Cutting Bundle Size & Achieving 95+ Lighthouse',
    category: 'performance',
    categoryLabel: 'Web Performance',
    author: 'Dasun Methmal',
    readTime: '5 min read',
    image: '/images/blog/nextjs-core-web-vitals-performance.webp',
    heroImage: '/images/blog/nextjs-core-web-vitals-performance.webp',
    date: 'Nov 2026',
    publishedIso: '2026-11-22',
    tools: ['Next.js', 'GSAP', 'Sharp', 'Lighthouse', 'Tailwind CSS'],
    keywords: [
      'Next.js Core Web Vitals optimization',
      'improve Lighthouse score Next.js',
      'reduce Next.js bundle size',
      'fast website developer Sri Lanka',
    ],
    description:
      'Actionable techniques used on real production Next.js portfolios and web apps to cut JavaScript bundles by 20%+, shrink images by 80%+, and hit smooth 60/120fps scrolling.',
    content: `## Why Core Web Vitals Directly Affect Search Rankings & Conversions

Google uses Largest Contentful Paint (LCP), Interaction to Next Paint (INP), and Cumulative Layout Shift (CLS) as real ranking signals. On mobile networks, every extra second of load delay costs conversions and increases bounce rate before a visitor even reads your headline.

## 1. Ruthlessly Audit Images & Responsive Sizes

Uncompressed PNGs and oversized device widths are the number-one performance killer on modern web apps. Run source assets through Sharp before deployment, always use next/image with accurate responsive sizes attributes, and mark only the above-the-fold hero visual with priority so LCP fires immediately.

## 2. Eliminate Scroll-Frame React Re-Renders

Attaching window scroll listeners that call React setState on every pixel forces dozens of component re-renders per second and causes mobile scroll jank. Instead, batch scroll indicators through requestAnimationFrame and mutate GPU-composited transforms (scaleX, translate3d) directly via DOM refs.

## 3. Avoid Duplicate Animation Libraries & Dead CSS

Shipping both Framer Motion and GSAP alongside unused 3D libraries bloats First Load JS past 250 kB. Consolidating on a single animation engine and pruning legacy CSS stylesheets regularly cuts 40+ kB of gzipped JavaScript and 90% of CSS overhead.

## 4. Respect Mobile Touch Momentum

Never hijack native mobile touch scrolling with heavy JavaScript wheel-inertia libraries. Keep smooth-wheel inertia exclusively on fine-pointer desktop screens while letting mobile browsers run native 120Hz hardware momentum scrolling.

## Need a Speed & Core Web Vitals Audit?

If your React or Next.js site feels sluggish on mobile or struggles with Lighthouse scores, I offer dedicated performance audits and refactoring sprints.`,
  },
  {
    id: 5,
    slug: 'custom-web-app-vs-wordpress-for-growing-businesses',
    title: 'Custom Next.js Web App vs. WordPress: Which Drives Better ROI & SEO in 2026?',
    category: 'freelance',
    categoryLabel: 'Business & Strategy',
    author: 'Dasun Methmal',
    readTime: '5 min read',
    image: '/images/blog/custom-web-app-vs-wordpress.webp',
    heroImage: '/images/blog/custom-web-app-vs-wordpress.webp',
    date: 'Nov 2026',
    publishedIso: '2026-11-15',
    tools: ['Next.js', 'Technical SEO', 'Supabase', 'Vercel', 'Analytics'],
    keywords: [
      'Next.js vs WordPress SEO',
      'custom website development Sri Lanka',
      'business website ROI',
      'hire Next.js web developer',
    ],
    description:
      'An honest comparison for founders and business owners deciding between a bloated WordPress template and a custom-engineered Next.js website with a modern CMS.',
    content: `## When WordPress Works — And When It Holds Your Business Back

WordPress remains viable for simple brochure blogs managed by non-technical editors on tight budgets. However, as soon as a business depends on fast mobile performance, custom booking or inquiry workflows, brand differentiation, and strong Google rankings, plugin-heavy WordPress sites quickly accumulate maintenance headaches.

Stacked page builders inject megabytes of unused CSS and JavaScript, third-party plugins require weekly security patches to avoid compromises, and every visual customization fights the underlying theme.

## The Strategic Advantage of Custom Next.js + Headless CMS

A purpose-built Next.js application deployed on Vercel edge infrastructure delivers measurable business advantages from day one:

- Sub-second global load times that outperform slow shared-hosting templates in Google Core Web Vitals.
- Zero plugin vulnerability surface — hardened server-side APIs, strict CSP headers, and clean TypeScript code.
- Tailored Admin Console: Update projects, blog posts, availability status, and client inquiries from a fast private dashboard without wrestling with bloated wp-admin plugins.
- Conversion-focused UX crafted around your exact brand identity rather than a lookalike template.

## Choosing the Right Investment for Your Stage

If your website is a primary lead-generation engine, SaaS product front-door, or flagship brand showcase, investing in a custom Next.js build pays for itself through higher organic visibility, lower bounce rates, and near-zero maintenance downtime.

## Planning a Website Redesign or New Launch?

Explore our Services page to see how discovery, UI/UX engineering, full-stack development, and technical SEO come together in one streamlined build.`,
  },
  {
    id: 6,
    slug: 'modern-web-application-security-checklist-owasp',
    title: 'Production Web App Security Checklist: OWASP Headers, Rate Limiting & RBAC',
    category: 'engineering',
    categoryLabel: 'Web Security',
    author: 'Dasun Methmal',
    readTime: '6 min read',
    image: '/images/blog/web-security-owasp-checklist.webp',
    heroImage: '/images/blog/web-security-owasp-checklist.webp',
    date: 'Nov 2026',
    publishedIso: '2026-11-08',
    tools: ['OWASP', 'CSP', 'TypeScript', 'Next.js Middleware', 'Supabase RLS'],
    keywords: [
      'Next.js security checklist',
      'OWASP HTTP security headers',
      'API rate limiting Next.js',
      'secure web application developer',
    ],
    description:
      'Essential production security controls every freelance developer and startup should implement before launching a Next.js web app: HTTP headers, contact API hardening, RBAC, and secret hygiene.',
    content: `## Security Is a Launch Requirement, Not an Afterthought

Even small business websites and portfolios face automated credential-stuffing bots, contact-form spam floods, and vulnerability scanners within hours of going live. Applying practical OWASP hardening before launch protects both your users and your infrastructure quotas.

## 1. Ship Full OWASP HTTP Security Headers

Every production Next.js deployment should configure strict response headers in next.config.mjs:

- Strict-Transport-Security (HSTS) to enforce HTTPS connections.
- Content-Security-Policy (CSP) restricting script, style, image, and API origins.
- X-Frame-Options: DENY and frame-ancestors 'none' to block clickjacking.
- X-Content-Type-Options: nosniff and strict Referrer-Policy + Permissions-Policy.

## 2. Harden Public API Endpoints & Contact Forms

Never trust browser-side validation alone. On every public POST endpoint: enforce strict maximum payload byte sizes (for example 16 KB), validate field lengths and types, strip CRLF characters to prevent email header injection, HTML-escape all user input rendered inside email templates, verify same-origin headers, and enforce sliding-window IP rate limiting.

## 3. Defense-in-Depth for Admin Dashboards

Protect admin panels with multiple independent barriers: httpOnly SameSite cookies, server-verified role-based access control (RBAC) in both middleware and every API handler, database-level Row-Level Security, and stealth gating so unauthorized scanners never even discover your admin login screen.

## 4. Keep Secrets Strictly Server-Side

Audit environment variables regularly: never prefix private API tokens or database service keys with NEXT_PUBLIC_, keep .env* files ignored in Git, and rotate keys immediately if exposed.

## Want a Security-First Full-Stack Build?

Every application I engineer ships with OWASP headers, hardened APIs, and clean role-based security built in from day one. Get in touch to discuss your next web project.`,
  },
];

export const OLD_BLOG_SLUGS = [
  'creative-poster-brand-visuals',
  'social-media-promotional-banners',
  'event-typography-poster-design',
  'minimalist-brand-campaign-posts',
  'product-launch-social-graphics',
  'digital-marketing-ad-creative',
] as const;

export const posterItems = blogPosts;
export type PosterItem = BlogPost;
