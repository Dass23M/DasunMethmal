export interface BlogFaqItem {
  question: string;
  answer: string;
}

export interface BlogPost {
  id: number;
  slug: string;
  title: string;
  seoTitle?: string;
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
  keyTakeaways?: string[];
  faqs?: BlogFaqItem[];
  description: string;
  content: string;
}

export const blogPosts: BlogPost[] = [
  {
    id: 1,
    slug: 'nextjs-supabase-production-architecture-guide',
    title: 'Building Production-Ready Next.js & Supabase Web Apps (Security, RLS & Speed)',
    seoTitle: 'Next.js & Supabase Production Guide [2026]',
    category: 'engineering',
    categoryLabel: 'Full-Stack Architecture',
    author: 'Dasun Methmal',
    readTime: '8 min read',
    image: '/images/blog/nextjs-supabase-architecture.webp',
    heroImage: '/images/blog/nextjs-supabase-architecture.webp',
    date: 'Dec 2026',
    publishedIso: '2026-12-06',
    tools: ['Next.js', 'TypeScript', 'Supabase', 'PostgreSQL', 'Vercel'],
    keywords: [
      'Next.js Supabase architecture',
      'Supabase Row Level Security example',
      'Full-stack developer Sri Lanka',
      'production Next.js web app',
    ],
    keyTakeaways: [
      'Combine **Next.js App Router** Server Components with **Supabase PostgreSQL** to eliminate redundant API boilerplate while keeping TTFB under 200ms.',
      'Enforce **defense-in-depth security** across three layers: Edge Middleware, verified Server Route Handlers, and PostgreSQL Row-Level Security (RLS).',
      'Isolate `SUPABASE_SERVICE_ROLE_KEY` strictly inside server-only handlers and never expose admin logic to client components.',
    ],
    faqs: [
      {
        question: 'Is Next.js with Supabase ready for high-traffic production SaaS apps?',
        answer:
          'Yes. Supabase runs on managed PostgreSQL with connection pooling (Supavisor), while Next.js on Vercel provides edge caching and incremental static regeneration. Together they handle tens of thousands of daily active users cleanly.',
      },
      {
        question: 'Should I query Supabase directly from client components or Server Components?',
        answer:
          'Prefer Server Components and server-side Route Handlers for initial page data, SEO content, and any sensitive operations. Direct browser queries should only be used for authenticated realtime updates guarded by strict PostgreSQL RLS policies.',
      },
      {
        question: 'How do I prevent unauthorized users from accessing admin tables in Supabase?',
        answer:
          'Enable Row-Level Security (RLS) on every table in public schema, revoke unnecessary anon permissions, and verify immutable JWT app_metadata roles inside both PostgreSQL policies and Next.js server routes.',
      },
    ],
    description:
      'A practical engineering blueprint for shipping fast, secure full-stack SaaS and business web applications with Next.js App Router, Supabase PostgreSQL, Row-Level Security, and Vercel.',
    content: `## Why Next.js + Supabase Dominates Modern Full-Stack Builds

Founders and growing businesses need web applications that ship fast without accumulating fragile infrastructure debt. Combining **Next.js App Router** with **Supabase PostgreSQL** gives teams server-rendered SEO performance, edge caching, relational SQL integrity, authentication, and object storage under one streamlined architecture.

Instead of maintaining a separate Express API server, Redis session store, and manual S3 bucket policies from day one, a disciplined Next.js + Supabase stack cuts MVP delivery time in half while keeping hosting costs predictable as traffic scales.

## Architecture Comparison: Monolith vs. Next.js + Supabase

Choosing the right backend foundation directly impacts launch speed, monthly cloud burn, and security maintenance:

| Architecture Layer | Legacy Custom Stack (Express + S3 + Auth0) | Next.js App Router + Supabase |
|---|---|---|
| **Rendering & SEO** | Separate SPA + manual SSR setup | Built-in Server Components & Streaming SSR |
| **Database & Migrations** | Self-managed RDS + manual pooling | Managed PostgreSQL + Supavisor pooling |
| **Authorization** | Custom JWT middleware per endpoint | Middleware + PostgreSQL Row-Level Security |
| **Media & Assets** | Separate AWS S3 IAM + CloudFront config | Integrated Supabase Storage + CDN |
| **Typical MVP Timeline** | 10–14 weeks | **4–6 weeks** |

## Designing Row-Level Security (RLS) Properly

The most common security mistake in Supabase projects is leaving tables exposed to the public \`anon\` key or relying only on frontend route guards. Production applications must enforce defense-in-depth at three independent layers:

1. **Edge Middleware** for session cookie refresh and role-based route protection before page rendering.
2. **Server-Side API Verification** using verified Supabase session tokens rather than trusting client payloads.
3. **PostgreSQL Row-Level Security (RLS)** tied to immutable \`app_metadata\` claims so unauthorized reads and writes are rejected directly by the database engine.

Here is a battle-tested PostgreSQL RLS pattern that protects private admin tables while allowing public reads only on published rows:

\`\`\`sql
-- Enable strict Row-Level Security
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;

-- Public visitors can only read published articles
CREATE POLICY "Public can read published posts"
ON public.blog_posts
FOR SELECT
USING (published = true);

-- Only verified admins (via immutable app_metadata) can write
CREATE POLICY "Admins manage all posts"
ON public.blog_posts
FOR ALL
USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
\`\`\`

Notice the use of \`app_metadata\` instead of \`user_metadata\`. Users can modify their own \`user_metadata\` via client SDKs, whereas \`app_metadata\` can only be written by a server-side service role — preventing privilege escalation attacks.

## Protecting Server Route Handlers with TypeScript

Whenever your application processes admin mutations, file uploads, or contact submissions, validate the authenticated user on the server first before calling privileged database operations:

\`\`\`ts
import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/admin/auth';
import { createSupabaseAdminClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const db = createSupabaseAdminClient();
  if (!db) {
    return NextResponse.json({ ok: false, message: 'Database unavailable' }, { status: 503 });
  }

  const payload = await request.json();
  // Validate fields before persisting to PostgreSQL
  return NextResponse.json({ ok: true, received: Boolean(payload) });
}
\`\`\`

For a deeper look at API hardening and OWASP security headers, read our [Production Web App Security Checklist](/blog/modern-web-application-security-checklist-owasp).

## Keeping TTFB and Page Transitions Under 200ms

Speed directly impacts both Google Search rankings and client conversion rates. Follow these three Next.js App Router performance rules:

- **Keep data fetching in Server Components:** Query Supabase on the server so zero database client bundles or secret queries leak to the browser.
- **Pair Static Generation with On-Demand ISR:** Public marketing pages, case studies, and blog articles should render statically and refresh instantly via \`revalidatePath()\` whenever an editor updates content in the admin dashboard.
- **Optimize Images & CSS:** Deliver 16:9 WebP visuals via \`next/image\` with accurate \`sizes\` attributes, and follow our [Next.js Core Web Vitals Checklist](/blog/nextjs-core-web-vitals-performance-checklist) to keep mobile load times crisp even on 4G connections.

## Ready to Launch a Scalable Web Platform?

Whether you are launching a SaaS MVP, an internal operations dashboard, or a custom client portal, choosing clean architecture early saves months of refactoring later. Explore real full-stack builds in [Selected Works](/works), review [Full-Stack & AI Services](/services), or [start a project conversation](/contact) to map out your roadmap.`,
  },
  {
    id: 2,
    slug: 'hire-full-stack-developer-sri-lanka-guide',
    title: 'How to Hire a Full-Stack Developer in Sri Lanka for Startups & SaaS (2026 Guide)',
    seoTitle: 'Hire a Full-Stack Developer Sri Lanka [2026]',
    category: 'freelance',
    categoryLabel: 'Freelance & Hiring',
    author: 'Dasun Methmal',
    readTime: '8 min read',
    image: '/images/blog/hire-fullstack-developer-sri-lanka.webp',
    heroImage: '/images/blog/hire-fullstack-developer-sri-lanka.webp',
    date: 'Dec 2026',
    publishedIso: '2026-12-03',
    tools: ['Next.js', 'React', 'Node.js', 'TypeScript', 'PostgreSQL'],
    keywords: [
      'hire full-stack developer Sri Lanka',
      'freelance web developer Colombo',
      'full stack developer cost Sri Lanka',
      'Next.js freelance developer',
    ],
    keyTakeaways: [
      'Sri Lanka offers **UK-accredited software engineering talent**, fluent English communication, and seamless overlap with **UK, EU, and UAE** time zones.',
      'Direct partnership with an independent senior-minded full-stack engineer eliminates 40–60% agency markup while giving you clean Git repository ownership.',
      'Evaluate **live production deployments, Core Web Vitals speed, security hygiene, and fixed-milestone delivery** before signing any contract.',
    ],
    faqs: [
      {
        question: 'How much does it cost to hire a freelance full-stack developer in Sri Lanka?',
        answer:
          'In 2026, custom landing pages and business websites typically range from $500–$1,500, while full-stack Next.js + database web applications or SaaS MVPs range from $1,800–$6,000+ depending on integrations, AI workflows, and timeline.',
      },
      {
        question: 'What is the average full-stack developer salary in Sri Lanka vs. hiring freelance?',
        answer:
          'Full-time mid-to-senior full-stack engineer salaries in Sri Lanka generally range from LKR 250,000 to LKR 650,000+ per month depending on stack and international company exposure. For short-to-medium product builds, hiring a freelance specialist avoids payroll overhead and ships faster with fixed milestones.',
      },
      {
        question: 'Do Sri Lankan freelance developers work with UK, UAE, and Australian clients?',
        answer:
          'Yes. Sri Lanka (UTC+5:30) overlaps cleanly with UAE/Dubai (1.5 hours ahead), UK/Europe mornings and afternoons, and Australian afternoons, making live Slack/Zoom sprint syncs effortless.',
      },
    ],
    description:
      'What founders, agencies, and international startups should evaluate when hiring a freelance full-stack software engineer in Sri Lanka — technical benchmarks, salary vs. freelance cost, and delivery workflow.',
    content: `## Why Global Startups Hire Software Engineers in Sri Lanka

Sri Lanka has earned a strong international reputation for high-caliber software engineering talent, UK-accredited Computer Science and Software Engineering degrees, fluent English communication, and convenient timezone overlap with **Europe, the UK, UAE/Dubai, and APAC** teams.

For seed-stage startups, SMEs, and digital agencies, partnering directly with an independent full-stack developer in Colombo removes bloated agency account-management layers while preserving senior architectural standards.

## Freelance Project Cost vs. Full-Time Hiring in Sri Lanka (2026 Benchmarks)

Founders often compare full-time employment (researching full stack developer salary in Sri Lanka) against engaging a dedicated freelance engineer for fixed-scope product delivery:

| Engagement Model | Typical Investment (2026) | Best Suited For | Overhead & Risk |
|---|---|---|---|
| **Custom Business / Brand Site** | $500 – $1,500 (1–2 weeks) | Startups, consultants & local/global brands | Zero payroll lock-in |
| **Full-Stack SaaS / Web App MVP** | $1,800 – $6,000 (4–6 weeks) | Founders launching revenue-ready products | Fixed milestones & full code ownership |
| **AI / ML Feature Sprint** | $1,200 – $3,500 (2–4 weeks) | Businesses adding RAG, LLM, or predictive APIs | Scoped deliverables |
| **Full-Time Local Salary (Reference)** | LKR 250k – 650k+ / month | Established teams with 12+ month roadmaps | Recruiting, EPF/ETF & management overhead |

If you only need a fast, conversion-ready platform shipped in 2 to 6 weeks, fixed-milestone freelance engineering gives you predictable cash flow and immediate momentum.

## 5 Technical Signals to Check Before Hiring

Before signing a freelance contract, evaluate concrete engineering evidence rather than generic slide decks:

1. **Live Production Deployments:** Inspect real deployed web apps on mobile and desktop. Test navigation speed, layout stability, and responsive behavior.
2. **End-to-End Ownership:** Can the developer handle UI/UX architecture, TypeScript frontend, REST APIs, PostgreSQL schema design, and Vercel/cloud deployment without hand-holding?
3. **Security Fundamentals:** Ask how they handle authentication cookies, input validation, rate limiting, and secret environment variables.
4. **Technical SEO & Performance:** A slow single-page app that Google cannot index will stall organic growth. Modern builds must ship with semantic HTML, self-referencing canonicals, JSON-LD schema, and fast Core Web Vitals.
5. **Maintainable Handoff:** Clean Git commit history, modular TypeScript code, and an intuitive admin console so your team can update content without touching code.

## Clear Milestones Beat Hourly Guesswork

Successful freelance software projects follow a transparent 4-phase delivery cadence instead of open-ended hourly billing:

- **Phase 01 — Discovery & Architecture (Days 1–3):** Lock down product goals, database schema, user roles, and technical milestones.
- **Phase 02 — Visual Interface & Component System (Week 1–2):** Design and implement responsive UI layouts, typography hierarchy, and interactive flows.
- **Phase 03 — Core Full-Stack & API Engineering (Week 2–4):** Build backend endpoints, authentication, database integrations, and AI/payment workflows.
- **Phase 04 — QA Audit, Technical SEO & Launch (Final Week):** Run Lighthouse performance checks, OWASP security headers, sitemap/GSC verification, and production deployment.

## Looking for a Reliable Engineering Partner in Sri Lanka?

Based in Colombo and working with founders in Dubai, the UK, Europe, and worldwide, I engineer custom Next.js web applications, AI-powered platforms, and high-converting business websites end-to-end. Browse [real client case studies](/works), review [engineering services & engagement options](/services), or [send a project inquiry](/contact) to discuss your timeline.`,
  },
  {
    id: 3,
    slug: 'ai-integration-for-business-web-apps',
    title: 'Practical AI & Machine Learning Integration for Modern Business Web Applications',
    seoTitle: 'AI & ML Integration for Web Apps [2026]',
    category: 'ai',
    categoryLabel: 'AI & ML Engineering',
    author: 'Dasun Methmal',
    readTime: '7 min read',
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
    keyTakeaways: [
      'High-ROI business AI solves concrete bottlenecks: **predictive risk scoring, lead qualification, document parsing, and personalized recommendations**.',
      'Separate concerns cleanly: run **Next.js/TypeScript** at the web/auth edge and isolate **Python ML/LLM inference** behind a rate-limited `/api/*` gateway.',
      'Always expose **confidence indicators, loading states, and graceful fallbacks** so users trust AI-assisted decisions.',
    ],
    faqs: [
      {
        question: 'Can you add AI or machine learning to an existing Next.js or React website?',
        answer:
          'Yes. AI workflows can be integrated incrementally via secure Next.js Route Handlers that communicate with Python microservices (FastAPI/Flask) or LLM APIs without rebuilding your existing frontend.',
      },
      {
        question: 'Why pair Next.js with Python instead of writing everything in one language?',
        answer:
          'Next.js delivers unbeatable SSR performance, SEO, and modern UI interactivity, while Python owns the mature machine learning ecosystem (scikit-learn, XGBoost, pandas, PyTorch, and vector RAG pipelines).',
      },
      {
        question: 'How do you keep AI API keys and user data secure?',
        answer:
          'All model API keys stay strictly on the server inside Route Handlers or private Python services. Requests are authenticated, byte-size limited, rate-limited per IP/user, and sanitized before hitting inference.',
      },
    ],
    description:
      'How to integrate real-world AI workflows, predictive ML models, and automated recommendations into production Next.js web apps without over-engineering or breaking latency budgets.',
    content: `## Moving Beyond AI Hype to Measurable Business Value

Many companies want AI inside their digital products, yet struggle to turn notebook experiments into reliable production software. The highest-ROI AI features solve specific operational bottlenecks rather than adding generic chat bubbles:

- **Predictive Risk & Scoring Engines:** Turning structured user inputs into instant clinical, financial, or operational risk assessments.
- **Intelligent Lead Routing & Qualification:** Summarizing inbound customer inquiries, tagging intent, and drafting tailored responses automatically.
- **Personalized Recommendations:** Matching students, job seekers, or shoppers with the right career paths or products based on multi-factor profiles.

In real production builds such as **ThyroTrack** (thyroid cancer risk prediction) and the **AI Career Path Recommendation System** featured in [Selected Works](/works), pairing clean UX with explainable model outputs made machine learning genuinely useful for everyday users.

## Clean Microservice Architecture: Next.js + Python ML APIs

Keeping your customer-facing web platform in Next.js/TypeScript while running Python ML inference (FastAPI or Flask) as a dedicated service gives you the best of both ecosystems:

| Layer | Technology | Primary Responsibility |
|---|---|---|
| **Web UI & Edge SSR** | Next.js + TypeScript + Tailwind | Fast SEO pages, auth cookies, accessible forms & streaming UI |
| **API Gateway** | Next.js \`/api/*\` Route Handlers | Input validation, rate limiting, secret key isolation & timeout handling |
| **ML / AI Inference** | Python (Flask / FastAPI + scikit-learn / LLMs) | Feature preprocessing, model scoring, embeddings & structured JSON output |

Here is a clean server-side gateway pattern inside Next.js that validates inputs, enforces an 8-second timeout, and prevents raw Python errors from leaking to the browser:

\`\`\`ts
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) {
    return NextResponse.json({ ok: false, message: 'Invalid JSON payload.' }, { status: 400 });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const mlRes = await fetch(process.env.ML_INFERENCE_URL + '/predict', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Internal-Token': process.env.ML_SERVICE_SECRET || '',
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!mlRes.ok) {
      return NextResponse.json({ ok: false, message: 'Prediction unavailable.' }, { status: 502 });
    }

    const prediction = await mlRes.json();
    return NextResponse.json({ ok: true, prediction });
  } finally {
    clearTimeout(timeout);
  }
}
\`\`\`

## Designing Trustworthy AI Interfaces

Users abandon black-box AI tools they cannot understand. Apply these three UX principles on every AI feature:

1. **Show Explainable Signals:** Display the key contributing factors or confidence score alongside the prediction.
2. **Design Responsive Loading States:** Use clear progress indicators or streaming tokens so a 2-second model inference feels intentional rather than frozen.
3. **Build Graceful Fallbacks:** When an external LLM or ML container times out, return a helpful fallback state instead of crashing the page.

## Want to Add Practical AI to Your Product?

If you have an existing web application or a new SaaS concept that needs predictive ML models, LLM automation, or intelligent dashboards, explore our [AI & Full-Stack Engineering Services](/services) or [schedule a technical discovery call](/contact).`,
  },
  {
    id: 4,
    slug: 'nextjs-core-web-vitals-performance-checklist',
    title: 'Next.js Core Web Vitals Checklist: Cutting Bundle Size & Achieving 95+ Lighthouse',
    seoTitle: 'Next.js Core Web Vitals Checklist [2026]',
    category: 'performance',
    categoryLabel: 'Web Performance',
    author: 'Dasun Methmal',
    readTime: '7 min read',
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
    keyTakeaways: [
      'Core Web Vitals (**LCP ≤ 2.5s**, **INP ≤ 200ms**, **CLS ≤ 0.1**) directly affect both Google Search rankings and mobile conversion rates.',
      'Optimizing source assets to **WebP/AVIF** and setting accurate `next/image` `sizes` attributes regularly cuts page weight by **75–85%**.',
      'Eliminating scroll-frame React `setState` re-renders and removing duplicate animation libraries restores smooth **60/120fps** mobile scrolling.',
    ],
    faqs: [
      {
        question: 'What are the target Core Web Vitals thresholds for Google SEO in 2026?',
        answer:
          'Google measures "Good" Core Web Vitals as Largest Contentful Paint (LCP) under 2.5 seconds, Interaction to Next Paint (INP) under 200 milliseconds, and Cumulative Layout Shift (CLS) under 0.1.',
      },
      {
        question: 'Why does a Next.js site feel smooth on desktop but laggy on mobile?',
        answer:
          'Common culprits include scroll-event React state updates firing 60 times per second, unoptimized PNG hero images, oversized JavaScript bundles (200+ kB First Load JS), and heavy wheel-inertia libraries fighting native mobile touch momentum.',
      },
      {
        question: 'How fast can a Core Web Vitals optimization sprint improve Lighthouse scores?',
        answer:
          'Most Next.js and React applications can be audited and refactored in 3–5 days, typically lifting mobile Lighthouse Performance scores from 50–65 up to 90–98+.',
      },
    ],
    description:
      'Actionable techniques used on real production Next.js portfolios and web apps to cut JavaScript bundles by 20%+, shrink images by 80%+, and hit smooth 60/120fps scrolling.',
    content: `## Why Core Web Vitals Directly Affect Search Rankings & Conversions

Google evaluates **Largest Contentful Paint (LCP)**, **Interaction to Next Paint (INP)**, and **Cumulative Layout Shift (CLS)** as real user-experience signals. On mobile 4G connections, every extra second of load delay costs conversions and raises bounce rate before a visitor even reads your headline.

| Metric | Google "Good" Target | Primary Bottleneck in React/Next.js | High-Impact Fix |
|---|---|---|---|
| **LCP** | ≤ 2.5s | Uncompressed PNGs & missing \`priority\` | Convert to WebP via Sharp + \`priority\` on hero image |
| **INP** | ≤ 200ms | Scroll/click \`setState\` churn & bloated JS | Use \`requestAnimationFrame\` + DOM refs, drop unused libs |
| **CLS** | ≤ 0.1 | Missing aspect ratios & late webfont swaps | Lock \`aspect-video\` / \`aspect-square\` + \`next/font\` |

## 1. Ruthlessly Audit Images & Responsive Sizes

Uncompressed PNGs and oversized device widths are the number-one performance killer on modern websites. Run source visuals through **Sharp** before deployment, convert hero and card assets to **WebP** (~40–70 KB at 1280×720), always configure accurate \`sizes\` on \`next/image\`, and set \`priority\` strictly on the single above-the-fold hero visual so LCP fires immediately.

## 2. Eliminate Scroll-Frame React Re-Renders

Attaching \`window.addEventListener('scroll', ...)\` handlers that call React \`setState\` on every pixel forces dozens of virtual DOM diffs per second and causes mobile scroll jank. Instead, batch scroll progress updates inside \`requestAnimationFrame\` and mutate GPU-composited \`transform\` properties directly via DOM refs:

\`\`\`ts
// Fast: zero React re-renders during scroll
let rafId = 0;
const onScroll = () => {
  if (rafId) return;
  rafId = requestAnimationFrame(() => {
    rafId = 0;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? window.scrollY / max : 0;
    if (barRef.current) {
      barRef.current.style.transform = \`scaleX(\${progress})\`;
    }
  });
};
\`\`\`

## 3. Avoid Duplicate Animation Libraries & Dead CSS

Shipping both Framer Motion and GSAP alongside unused 3D libraries bloats First Load JS past 250 kB. Consolidating on a single animation engine and pruning legacy CSS stylesheets regularly cuts **40+ kB** of gzipped JavaScript and removes 90% of unused CSS overhead.

## 4. Respect Native Mobile Touch Momentum

Never hijack native mobile touch scrolling with JavaScript wheel-inertia libraries. Keep smooth-wheel inertia exclusively on fine-pointer desktop screens (\`(pointer: fine)\`) while letting mobile browsers run native 120Hz hardware momentum scrolling.

## Need a Speed & Core Web Vitals Audit?

If your React or Next.js site feels sluggish on mobile or struggles with Lighthouse scores, explore our [Performance & Technical SEO Services](/services) or [request a speed audit](/contact).`,
  },
  {
    id: 5,
    slug: 'custom-web-app-vs-wordpress-for-growing-businesses',
    title: 'Custom Next.js Web App vs. WordPress: Which Drives Better ROI & SEO in 2026?',
    seoTitle: 'Next.js vs WordPress: Business ROI & SEO [2026]',
    category: 'freelance',
    categoryLabel: 'Business & Strategy',
    author: 'Dasun Methmal',
    readTime: '7 min read',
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
    keyTakeaways: [
      'WordPress works for simple editorial blogs on tight budgets, but **plugin bloat and security patching** slow down scaling businesses.',
      'Custom **Next.js + Supabase** websites deliver sub-second edge load times, stronger Core Web Vitals, and zero third-party plugin vulnerabilities.',
      'A tailored private **Admin Console** gives non-technical owners full control over projects, blogs, and leads without touching code.',
    ],
    faqs: [
      {
        question: 'Is Next.js better than WordPress for Google SEO in 2026?',
        answer:
          'Yes, for competitive business sites. While WordPress relies on heavy page builders and caching plugins to reach decent speeds, Next.js renders clean semantic HTML at the edge with superior Core Web Vitals, structured JSON-LD control, and zero plugin bloat.',
      },
      {
        question: 'Can I still edit blog posts and portfolio items easily without WordPress?',
        answer:
          'Yes. Every custom Next.js platform I build can include a clean private Admin Dashboard backed by Supabase so you can publish blogs, add projects, and manage contact inquiries effortlessly.',
      },
      {
        question: 'When should a business still choose WordPress over custom Next.js?',
        answer:
          'If you need a simple content-only blog launched in 2 days under $300 with zero custom workflows, WordPress is fine. Once brand differentiation, speed, lead conversion, or custom portals matter, custom Next.js wins on long-term ROI.',
      },
    ],
    description:
      'An honest comparison for founders and business owners deciding between a bloated WordPress template and a custom-engineered Next.js website with a modern CMS.',
    content: `## When WordPress Works — And When It Holds Your Business Back

WordPress remains viable for simple brochure blogs managed by non-technical teams on very tight budgets. However, as soon as a business depends on fast mobile performance, custom booking or inquiry workflows, distinctive brand positioning, and strong Google rankings, plugin-heavy WordPress sites quickly accumulate maintenance headaches.

Stacked page builders inject megabytes of unused CSS and JavaScript, third-party plugins require constant security patching to prevent compromises, and every custom layout tweak ends up fighting the underlying theme.

## Side-by-Side Comparison: Custom Next.js vs. WordPress (2026)

| Factor | WordPress + Page Builder | Custom Next.js + Supabase CMS |
|---|---|---|
| **Mobile Page Speed** | Often 1.5s–4s+ (plugin & shared hosting drag) | **Sub-second** edge SSR & static caching |
| **Security Surface** | High (20–40 third-party plugins to patch) | **Minimal** (OWASP headers, RLS, zero plugin bloat) |
| **Technical SEO Control** | Relies on heavy SEO plugins | Native Metadata API, dynamic sitemaps & custom JSON-LD |
| **Brand Differentiation** | Looks like thousands of similar templates | 100% bespoke editorial UI & interaction craft |
| **Scalability** | Crashes or slows under traffic spikes without pricey caching | Scales globally on Vercel edge network |
| **Content Editing** | Bloated \`wp-admin\` dashboard | Streamlined private Admin Console built for your exact fields |

## The Strategic Advantage of Custom Next.js + Headless CMS

A purpose-built Next.js application deployed on Vercel edge infrastructure delivers measurable business advantages from day one:

- **Higher Organic Visibility:** Clean semantic markup, self-referencing canonicals, and green Core Web Vitals give Google strong quality signals.
- **Zero Plugin Vulnerability Surface:** Hardened server-side APIs, strict Content-Security-Policy headers, and clean TypeScript code eliminate common WordPress malware vectors.
- **Tailored Admin Console:** Update portfolio case studies, publish SEO blog drafts, toggle availability status, and reply to client leads from one fast private dashboard.
- **Conversion-Focused UX:** Every section, typography scale, and call-to-action is engineered around your exact customer journey rather than a generic theme demo.

## Choosing the Right Investment for Your Stage

If your website is a primary lead-generation engine, SaaS front-door, or flagship brand showcase, investing in a custom Next.js build pays for itself through higher organic traffic, lower bounce rates, and near-zero maintenance downtime.

## Planning a Website Redesign or New Launch?

Explore our [Full-Stack & UI/UX Services](/services), see [live custom builds in Selected Works](/works), or [contact me](/contact) to compare options for your business.`,
  },
  {
    id: 6,
    slug: 'modern-web-application-security-checklist-owasp',
    title: 'Production Web App Security Checklist: OWASP Headers, Rate Limiting & RBAC',
    seoTitle: 'Next.js & OWASP Security Checklist [2026]',
    category: 'engineering',
    categoryLabel: 'Web Security',
    author: 'Dasun Methmal',
    readTime: '8 min read',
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
    keyTakeaways: [
      'Automated bots scan new domains within hours of launch — **OWASP headers, API rate limiting, and RBAC** are non-negotiable launch requirements.',
      'Harden public \`POST\` endpoints by capping payload bytes, stripping CRLF email headers, escaping HTML, and enforcing sliding-window IP rate limits.',
      'Protect admin panels with **defense-in-depth**: stealth routing, \`httpOnly\` cookies, server-verified RBAC, and database Row-Level Security.',
    ],
    faqs: [
      {
        question: 'Which HTTP security headers should every Next.js production app ship?',
        answer:
          'At minimum: Strict-Transport-Security (HSTS), Content-Security-Policy (CSP), X-Frame-Options: DENY, X-Content-Type-Options: nosniff, Referrer-Policy, and Permissions-Policy.',
      },
      {
        question: 'How do you protect a public Next.js contact form from spam and abuse?',
        answer:
          'Enforce strict max payload byte limits (such as 16 KB), validate field lengths, strip CRLF characters to block header injection, verify same-origin headers, add honeypot fields, and apply sliding-window IP rate limiting.',
      },
      {
        question: 'Is Next.js Middleware alone enough to secure an /admin dashboard?',
        answer:
          'No. Middleware is great as an outer perimeter, but every admin API Route Handler and Server Component must independently re-verify the user session and admin role on the server.',
      },
    ],
    description:
      'Essential production security controls every freelance developer and startup should implement before launching a Next.js web app: HTTP headers, contact API hardening, RBAC, and secret hygiene.',
    content: `## Security Is a Launch Requirement, Not an Afterthought

Even small business websites and portfolios face automated credential-stuffing bots, contact-form spam floods, and vulnerability scanners within hours of going live. Applying practical **OWASP hardening** before launch protects both your users' data and your cloud API quotas.

## 1. Ship Full OWASP HTTP Security Headers

Every production Next.js deployment should configure strict security response headers inside \`next.config.mjs\` so browsers enforce transport encryption and block XSS/clickjacking vectors:

\`\`\`mjs
const securityHeaders = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];
\`\`\`

Pair these with a strict \`Content-Security-Policy\` restricting \`script-src\`, \`connect-src\`, \`frame-ancestors 'none'\`, and \`base-uri 'self'\`.

## 2. Harden Public API Endpoints & Contact Forms

Never trust browser-side HTML5 validation alone. On every public \`POST\` endpoint:

- **Enforce Maximum Payload Size:** Reject oversized JSON bodies (e.g. > 16 KB) before parsing.
- **Prevent Email Header & HTML Injection:** Strip \`\\r\` and \`\\n\` characters from subjects/names and HTML-escape every user-supplied field before rendering notification emails.
- **Verify Same-Origin & Rate Limits:** Check \`Origin\` / \`Referer\` headers and enforce sliding-window IP rate limiting to stop bot floods.

## 3. Defense-in-Depth for Admin Dashboards

| Security Layer | Control Implemented | Threat Mitigated |
|---|---|---|
| **Edge Perimeter** | HMAC-signed \`__Host-\` stealth gate cookie returning \`404\` | Automated \`/admin\` scanner discovery |
| **Session Layer** | \`httpOnly\`, \`SameSite=Lax\`, \`Secure\` auth cookies | XSS token theft & CSRF |
| **API Authorization** | Server-side \`requireAdminApi()\` check on every handler | Direct API bypass |
| **Database Layer** | PostgreSQL Row-Level Security (RLS) on \`app_metadata\` | Privilege escalation & leaked anon queries |

For a complete implementation walkthrough of Next.js + Supabase RLS security, read our [Next.js & Supabase Production Architecture Guide](/blog/nextjs-supabase-production-architecture-guide).

## 4. Keep Secrets Strictly Server-Side

Audit environment variables before every release: never prefix private API keys or database service-role keys with \`NEXT_PUBLIC_\`, keep \`.env*\` files excluded in \`.gitignore\`, and rotate credentials immediately if ever exposed.

## Want a Security-First Full-Stack Build?

Every web application I engineer ships with OWASP headers, hardened APIs, and role-based security built in from day one. Review [our engineering services](/services) or [get in touch](/contact) to discuss your next project.`,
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
