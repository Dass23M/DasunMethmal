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

export const draftBlogPosts: BlogPost[] = [
  {
    id: 7,
    slug: 'saas-mvp-development-cost-timeline-2026-guide',
    title: 'SaaS MVP Development in 2026: Realistic Cost, Tech Stack & 6-Week Launch Blueprint',
    seoTitle: 'SaaS MVP Cost, Stack & 6-Week Plan [2026]',
    category: 'freelance',
    categoryLabel: 'SaaS & Startups',
    author: 'Dasun Methmal',
    readTime: '8 min read',
    image: '/images/blog/saas-mvp-launch-blueprint.webp',
    heroImage: '/images/blog/saas-mvp-launch-blueprint.webp',
    date: 'Dec 2026',
    publishedIso: '2026-12-15',
    tools: ['Next.js', 'TypeScript', 'Supabase', 'Stripe', 'Vercel'],
    keywords: [
      'SaaS MVP development cost 2026',
      'build SaaS MVP Next.js Supabase',
      'hire SaaS developer Sri Lanka',
      '6 week MVP launch roadmap',
    ],
    keyTakeaways: [
      'A focused, revenue-ready **SaaS MVP** ships in **4 to 6 weeks** when built on Next.js App Router, TypeScript, Supabase PostgreSQL, and Stripe.',
      'Avoid premature microservices or bloated agency retainers — ship **one core workflow**, database-enforced **Row-Level Security**, and verified webhook billing first.',
      'Partnering directly with an independent full-stack engineer cuts 40–60% agency overhead while giving you full Git repository ownership.',
    ],
    faqs: [
      {
        question: 'How much does a custom SaaS MVP cost in 2026?',
        answer:
          'A lean, production-grade SaaS MVP with authentication, PostgreSQL database, Stripe subscriptions, and a custom admin dashboard typically ranges from $1,800 to $6,000+ depending on third-party APIs, AI features, and UI complexity.',
      },
      {
        question: 'Why choose Next.js + Supabase over a no-code tool for a SaaS MVP?',
        answer:
          'No-code tools hit performance, pricing, and custom-logic walls as soon as real customers onboard. Next.js + Supabase ships nearly as fast while giving you clean TypeScript code, full SQL control, and zero platform lock-in.',
      },
      {
        question: 'Can you integrate Stripe subscriptions and multi-tenant workspaces from day one?',
        answer:
          'Yes. Multi-tenant organization tables guarded by Supabase Row-Level Security and verified Stripe Checkout webhook handlers are included in our standard 6-week MVP architecture.',
      },
    ],
    description:
      'A practical founder guide to scoping, pricing, and shipping a production-ready SaaS MVP in 6 weeks using Next.js, TypeScript, Supabase, and Stripe without wasting budget on over-engineering.',
    content: `## Why Most First-Time SaaS MVPs Overshoot Budget and Deadline

Startups rarely fail because they lacked features on launch day — they stall because months of engineering budget disappeared into custom auth servers, premature microservices, and bloated agency processes before a single paying user ever logged in.

In 2026, a lean full-stack architecture lets a focused founder ship a secure, multi-tenant SaaS MVP in **4 to 6 weeks** while preserving clean TypeScript code that scales effortlessly once recurring revenue arrives.

## The Proven 2026 SaaS MVP Tech Stack

Choosing boring, battle-tested tools removes weeks of boilerplate and keeps monthly cloud bills near zero during early traction:

| SaaS Layer | Recommended Tooling | Why It Wins for MVPs |
|---|---|---|
| **Frontend & Edge SSR** | Next.js App Router + TypeScript + Tailwind | Instant SEO landing pages + authenticated app in one repo |
| **Database & Auth** | Supabase PostgreSQL + Auth + Storage | Relational SQL, OAuth/email login, and Row-Level Security |
| **Subscriptions & Billing** | Stripe Checkout + Verified Webhooks | PCI-compliant billing without building custom checkout forms |
| **Hosting & CI/CD** | Vercel | Zero-downtime preview deploys on every Git push |

## Verified Stripe Webhook Pattern for SaaS Subscriptions

Never upgrade a user's subscription tier on the client redirect URL. Always verify Stripe's cryptographic signature inside a dedicated Next.js Route Handler before updating PostgreSQL:

\`\`\`ts
import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createSupabaseAdminClient } from '@/lib/supabase/server';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: Request) {
  const sig = req.headers.get('stripe-signature') || '';
  const rawBody = await req.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch {
    return NextResponse.json({ ok: false, message: 'Invalid signature' }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    const db = createSupabaseAdminClient();
    await db?.from('subscriptions').upsert({
      user_id: session.client_reference_id,
      stripe_customer_id: String(session.customer),
      status: 'active',
    });
  }

  return NextResponse.json({ received: true });
}
\`\`\`

## A Realistic 6-Week MVP Execution Roadmap

Structured milestone delivery keeps founders in control of both scope and cash flow:

- **Week 1 — Product Scoping & Schema Design:** Lock down the single core workflow, user roles, PostgreSQL tables, and wireframes.
- **Week 2 — Core UI System & Landing Page:** Build responsive auth flows, dashboard shell, and a high-converting SEO landing page.
- **Week 3–4 — Core Application Logic & APIs:** Implement the primary product workflow, server-side validation, RLS policies, and email notifications.
- **Week 5 — Billing, Admin Controls & Edge Cases:** Wire Stripe webhooks, usage limits, error boundaries, and internal admin visibility.
- **Week 6 — Security Audit, Core Web Vitals & Launch:** Run our [OWASP Security Checklist](/blog/modern-web-application-security-checklist-owasp), mobile QA, Google Search Console setup, and production launch.

## Ready to Turn Your SaaS Idea Into a Live Product?

If you are validating a B2B SaaS concept or preparing for investor demos, review our [Full-Stack & SaaS Services](/services), browse [live engineering case studies](/works), or [reach out via Contact](/contact) with your core workflow for a concrete milestone estimate.`,
  },
  {
    id: 8,
    slug: 'custom-admin-dashboard-internal-tools-nextjs-guide',
    title: 'Building Fast Custom Admin Dashboards & Internal Tools with Next.js, TypeScript & PostgreSQL',
    seoTitle: 'Custom Next.js Admin Dashboards Guide [2026]',
    category: 'engineering',
    categoryLabel: 'Full-Stack Engineering',
    author: 'Dasun Methmal',
    readTime: '7 min read',
    image: '/images/blog/custom-admin-dashboard-architecture.webp',
    heroImage: '/images/blog/custom-admin-dashboard-architecture.webp',
    date: 'Dec 2026',
    publishedIso: '2026-12-22',
    tools: ['Next.js', 'TypeScript', 'PostgreSQL', 'RBAC', 'Tailwind CSS'],
    keywords: [
      'custom admin dashboard Next.js',
      'internal business tools developer',
      'Next.js PostgreSQL CRM portal',
      'RBAC admin panel TypeScript',
    ],
    keyTakeaways: [
      'Replacing fragmented spreadsheets with a **custom Next.js + PostgreSQL admin portal** eliminates copy-paste errors and per-seat SaaS fees.',
      'Fetch live operational metrics inside **Next.js Server Components** so dashboards open instantaneously without client spinner waterfalls.',
      'Enforce **Role-Based Access Control (RBAC)** across Edge Middleware, API Route Handlers, and PostgreSQL Row-Level Security.',
    ],
    faqs: [
      {
        question: 'When should a business build a custom admin dashboard instead of using Airtable or Notion?',
        answer:
          'When you need strict role permissions, automated transactional emails or PDF invoices, high-volume reporting (50,000+ rows), custom approval workflows, or want to stop paying growing per-user monthly SaaS fees.',
      },
      {
        question: 'Can a custom Next.js admin portal be hidden from public search engines and bots?',
        answer:
          'Yes. Admin routes are excluded from sitemaps, tagged with X-Robots-Tag: noindex, protected by httpOnly session cookies, and can even be gated behind an edge stealth cookie returning 404 to unauthorized visitors.',
      },
      {
        question: 'How fast can a custom internal operations dashboard be delivered?',
        answer:
          'A focused internal portal (CRM, booking manager, inventory console, or CMS) typically ships in 2 to 4 weeks using Next.js App Router and Supabase PostgreSQL.',
      },
    ],
    description:
      'When spreadsheets, Airtable, and clunky SaaS tools slow down operations, a custom Next.js + PostgreSQL admin portal unifies workflows, permissions, and live analytics in one fast interface.',
    content: `## Signs Your Business Has Outgrown Spreadsheets & Off-the-Shelf Tools

Almost every growing company starts on Google Sheets, WhatsApp threads, and disconnected SaaS subscriptions. Eventually, manual copy-pasting causes costly operational leaks: duplicate client records, missed sales inquiries, broken formulas, and zero visibility into real-time margins.

A custom-engineered internal admin console replaces fragmented workflows with one tailored web application built around your exact business rules — with **zero per-seat SaaS licensing taxes** as your team grows.

## Spreadsheets vs. SaaS Builders vs. Custom Next.js Portal

| Capability | Spreadsheets / Airtable | Custom Next.js + PostgreSQL Portal |
|---|---|---|
| **Per-User Pricing** | Scales up every time you hire staff | **$0 per seat** (flat infrastructure) |
| **Access Security** | Coarse sheet-level sharing | Granular **RBAC + PostgreSQL RLS** per row & role |
| **Workflow Automation** | Fragile Zapier/Make glue | Native transactional emails, webhooks & audit logs |
| **Scale & Speed** | Lags above 20k–50k records | Indexed SQL pagination handles **1M+ rows** cleanly |

## Core Architecture of a Production Admin Portal

Internal business tools handle your highest-value operational data, so architectural discipline matters just as much as clean UI:

1. **Server-Rendered Initial Loads:** Fetch live PostgreSQL metrics and tables directly inside Next.js Server Components so dashboards open immediately without client spinner waterfalls.
2. **Granular Role-Based Access Control (RBAC):** Separate Super Admin, Manager, and Staff permissions enforced consistently in middleware, API Route Handlers, and PostgreSQL.
3. **Server-Side Search & Pagination:** Never download 10,000 rows to filter in browser memory — paginate cleanly at the SQL layer.
4. **Automated Notifications & Exports:** Trigger transactional emails, PDF invoices, or CSV exports automatically when records change state.

Here is a clean server-side admin guard helper reused across every protected API Route Handler:

\`\`\`ts
import { NextResponse } from 'next/server';
import { getVerifiedAdminUser } from '@/lib/admin/auth';

export async function requireAdminApi() {
  const user = await getVerifiedAdminUser();
  if (!user) {
    return {
      user: null,
      errorResponse: NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 }),
    };
  }
  return { user, errorResponse: null };
}
\`\`\`

## Designing Dashboards Teams Actually Enjoy Using

Great internal tools prioritize clarity and speed over decorative clutter. Keyboard-friendly forms, optimistic UI updates, clear status badges, and responsive mobile layouts let founders and managers approve orders, reply to leads, or publish updates from any device in seconds.

## Need a Custom Operations Portal or Client Dashboard?

Whether you need a custom CRM, booking management console, inventory tracker, or CMS-backed business portal, explore [our full-stack services](/services), review [selected projects](/works), or [send your workflow brief via Contact](/contact).`,
  },
  {
    id: 9,
    slug: 'rest-api-vs-server-actions-nextjs-architecture-guide',
    title: 'Next.js Server Actions vs. REST APIs in 2026: Choosing the Right Backend Pattern for Scale',
    seoTitle: 'Next.js Server Actions vs REST APIs [2026]',
    category: 'engineering',
    categoryLabel: 'Backend & APIs',
    author: 'Dasun Methmal',
    readTime: '8 min read',
    image: '/images/blog/nextjs-api-server-actions-architecture.webp',
    heroImage: '/images/blog/nextjs-api-server-actions-architecture.webp',
    date: 'Dec 2026',
    publishedIso: '2026-12-29',
    tools: ['Next.js', 'Node.js', 'REST APIs', 'TypeScript', 'Zod'],
    keywords: [
      'Next.js Server Actions vs REST API',
      'Next.js Route Handlers best practices',
      'TypeScript backend architecture',
      'scalable Next.js API design',
    ],
    keyTakeaways: [
      'Use **Server Actions** for internal, Next.js-only form mutations tightly coupled with \`revalidatePath()\` cache invalidation.',
      'Use **REST Route Handlers (\`/api/*\`)** for webhooks, mobile/external clients, streaming AI responses, file uploads, and strict IP rate limiting.',
      'Never rely on obscurity — **both** Server Actions and Route Handlers are public HTTP endpoints and must authenticate and validate every request on the server.',
    ],
    faqs: [
      {
        question: 'Are Next.js Server Actions secure by default?',
        answer:
          'Server Actions include built-in CSRF origin protection and encrypted closure handling, but they are still reachable via HTTP POST. You must still verify authentication, authorization, and input schemas inside every Server Action.',
      },
      {
        question: 'Can a React Native or Flutter mobile app call Next.js Server Actions?',
        answer:
          'No — Server Actions use an internal Next.js wire protocol meant strictly for your Next.js web frontend. If you plan to support mobile apps or partner webhooks, expose clean REST Route Handlers under /api/*.',
      },
      {
        question: 'Can I mix Server Actions and REST APIs in the same Next.js project?',
        answer:
          'Yes, and that hybrid pattern is ideal: use Server Actions for simple internal admin mutations and /api/* Route Handlers for public forms, webhooks, file uploads, and external integrations.',
      },
    ],
    description:
      'A senior engineering breakdown of when to use Next.js Server Actions versus dedicated REST API Route Handlers — covering caching, mobile clients, webhook security, and rate limiting.',
    content: `## Clearing Up the Biggest Architecture Debate in Modern Next.js

With Next.js App Router, engineers can mutate database state through **Server Actions** or expose explicit HTTP endpoints via **Route Handlers (\`/api/*\`)**. Picking the wrong boundary creates painful refactoring later — especially when a business adds a mobile app, Stripe webhooks, or third-party integrations.

Clean production architectures do not choose one dogmatically; they assign each pattern to the job it performs best.

## Decision Matrix: Server Actions vs. REST Route Handlers

| Requirement | Server Actions | REST Route Handlers (\`/api/*\`) |
|---|---|---|
| **Internal Web Form Mutations** | **Best fit** (zero fetch boilerplate) | Extra client fetch wrapper needed |
| **Third-Party Webhooks (Stripe, GitHub)** | Not supported | **Required** (raw body + signature header) |
| **Mobile Apps / External Consumers** | Not supported | **Required** (standard JSON HTTP contract) |
| **IP Rate Limiting & Custom HTTP Codes** | Awkward | **Clean** (\`400\`, \`401\`, \`413\`, \`429\`) |
| **AI Token Streaming / Multipart Uploads** | Limited | **Best fit** (SSE & \`FormData\` streams) |

## When Dedicated REST Route Handlers Are Essential

Always choose explicit \`/api/*\` Route Handlers whenever external systems, strict HTTP semantics, or edge abuse protection are involved:

\`\`\`ts
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get('content-length') || '0');
  if (contentLength > 16_384) {
    return NextResponse.json({ ok: false, message: 'Payload too large.' }, { status: 413 });
  }

  const body = (await request.json().catch(() => null)) as { email?: string } | null;
  if (!body?.email || !body.email.includes('@')) {
    return NextResponse.json({ ok: false, message: 'Valid email is required.' }, { status: 400 });
  }

  return NextResponse.json({ ok: true }, { status: 200 });
}
\`\`\`

Explicit status codes (\`413\`, \`400\`, \`429\`) make debugging, automated monitoring, and client retry logic dramatically cleaner.

## Universal Security Rules for Both Patterns

Never assume a Server Action or API route is private simply because it is only imported inside an admin component. Every mutation must:

1. **Re-verify the session and role on the server** before reading or writing database records.
2. **Validate every field type, length, and format** with strict TypeScript guards or Zod schemas.
3. **Enforce database-level authorization** via PostgreSQL Row-Level Security as covered in our [Next.js & Supabase Production Guide](/blog/nextjs-supabase-production-architecture-guide).

## Architecting a Clean Full-Stack Backend?

If your team needs a scalable TypeScript/Next.js API layer or wants to refactor a complex codebase before scaling traffic, review our [Backend & Full-Stack Services](/services) or [schedule an architecture review](/contact).`,
  },
  {
    id: 10,
    slug: 'ai-agents-rag-workflows-business-automation-guide',
    title: 'Building Production AI Agents & RAG Knowledge Systems for Business Automation',
    seoTitle: 'Production AI Agents & RAG Systems [2026]',
    category: 'ai',
    categoryLabel: 'AI & Automation',
    author: 'Dasun Methmal',
    readTime: '8 min read',
    image: '/images/blog/ai-agents-rag-automation.webp',
    heroImage: '/images/blog/ai-agents-rag-automation.webp',
    date: 'Jan 2027',
    publishedIso: '2027-01-05',
    tools: ['Python', 'RAG', 'LLMs', 'Vector DB', 'Next.js'],
    keywords: [
      'RAG knowledge system developer',
      'business AI agents automation',
      'pgvector Next.js AI chatbot',
      'hire AI automation engineer',
    ],
    keyTakeaways: [
      'Generic chatbots hallucinate because they lack live business context — **RAG (Retrieval-Augmented Generation)** grounds answers in verified docs with citations.',
      'Combine **pgvector semantic search** with **keyword matching** so exact product SKUs, error codes, and policy numbers are never missed.',
      'Wrap every AI tool-calling agent in **strict schema guardrails, permission checks, and latency/cost limits**.',
    ],
    faqs: [
      {
        question: 'How does RAG stop an AI assistant from hallucinating wrong company info?',
        answer:
          'Instead of relying on static model training memory, RAG retrieves the exact matching paragraphs from your company database or PDFs at query time and instructs the model to answer strictly from those verified sources with citations.',
      },
      {
        question: 'Do we need a separate vector database like Pinecone for a medium-sized business?',
        answer:
          'Often no. If you already run PostgreSQL or Supabase, enabling the pgvector extension lets you store embeddings right next to your relational user and permission tables with zero extra vendor cost.',
      },
      {
        question: 'What tasks can AI agents automate safely in a business web app?',
        answer:
          'High-ROI safe workflows include customer support Q&A with citations, lead qualification & CRM tagging, invoice/document field extraction, and drafting responses for human one-click approval.',
      },
    ],
    description:
      'How businesses deploy reliable Retrieval-Augmented Generation (RAG) assistants and tool-calling AI agents grounded in private company documents, CRM data, and strict guardrails.',
    content: `## Why Generic Chatbots Fail — And Why Grounded RAG Systems Win

Pasting an ungrounded LLM chat widget onto a business website rarely delivers ROI. Without access to live pricing, internal SOPs, inventory status, or verified documentation, generic models guess answers, invent policies, and erode customer trust.

Production **Retrieval-Augmented Generation (RAG)** solves this by retrieving exact, permission-checked snippets from your verified company knowledge base before the model generates a response — turning AI into an accurate, auditable assistant that cites its sources.

## High-ROI AI Agent Use Cases Businesses Ship Today

| Workflow | How It Works | Measurable Business Impact |
|---|---|---|
| **Support & Lead Copilot** | Answers from verified docs + books discovery calls | Cuts repetitive support tickets by 40–60% |
| **Internal Knowledge Search** | Queries SOPs, contracts & PDFs with page citations | Saves hours of manual Slack/Drive searching |
| **Document & Invoice Parser** | Extracts structured JSON into PostgreSQL for approval | Eliminates manual data entry errors |

## Hybrid Retrieval Pattern (PostgreSQL + pgvector)

Semantic vector search alone struggles with exact invoice IDs, SKU codes, or acronyms. Combining **pgvector cosine similarity** with PostgreSQL full-text search gives far higher retrieval accuracy in a single SQL query:

\`\`\`sql
-- Hybrid vector + keyword retrieval inside PostgreSQL (pgvector)
SELECT
  id,
  title,
  content,
  1 - (embedding <=> $1::vector) AS semantic_score
FROM knowledge_chunks
WHERE
  organization_id = $2
  AND (
    1 - (embedding <=> $1::vector) > 0.72
    OR to_tsvector('english', content) @@ plainto_tsquery('english', $3)
  )
ORDER BY semantic_score DESC
LIMIT 6;
\`\`\`

Keeping embeddings inside the same PostgreSQL database as your \`organization_id\` permissions also guarantees multi-tenant data isolation automatically.

## Production Engineering Checklist for Reliable AI Systems

Shipping AI safely requires disciplined software engineering around the model:

1. **Deterministic Tool Guardrails:** Restrict AI agents to explicit, schema-validated actions (e.g., \`createDraftQuote\`, \`searchDocs\`) with human approval before destructive writes.
2. **Cost, Latency & Fallback Controls:** Stream responses via Server-Sent Events into a clean Next.js UI, cache frequent answers, and return graceful fallbacks if an upstream LLM API times out.
3. **Evaluation Suites:** Test your RAG pipeline against 25–50 real customer questions before launch so prompt or chunking changes never silently degrade accuracy.

For more on pairing Next.js frontends with Python AI microservices, read our [Practical AI & ML Web Integration Guide](/blog/ai-integration-for-business-web-apps).

## Ready to Deploy Practical AI Automation in Your Business?

From custom RAG knowledge portals to Python + Next.js AI workflow tools, explore our [AI Engineering Services](/services) or [contact me](/contact) to scope a focused, high-ROI AI build.`,
  },
  {
    id: 11,
    slug: 'postgresql-schema-design-indexing-high-traffic-apps',
    title: 'PostgreSQL Schema Design & Indexing Guide: Preventing Slow Queries Before Launch',
    seoTitle: 'PostgreSQL Indexing & Schema Guide [2026]',
    category: 'performance',
    categoryLabel: 'Database Engineering',
    author: 'Dasun Methmal',
    readTime: '8 min read',
    image: '/images/blog/postgresql-database-indexing-core.webp',
    heroImage: '/images/blog/postgresql-database-indexing-core.webp',
    date: 'Jan 2027',
    publishedIso: '2027-01-12',
    tools: ['PostgreSQL', 'Supabase', 'SQL', 'Indexing', 'Performance'],
    keywords: [
      'PostgreSQL indexing best practices',
      'Supabase database performance tuning',
      'PostgreSQL composite index guide',
      'prevent slow SQL queries Next.js',
    ],
    keyTakeaways: [
      'Apps that feel instant with 50 test rows often stall at 50,000+ rows due to **missing foreign-key and composite indexes**.',
      'Match **composite index column order** to your \`WHERE\` equality filters first, followed by \`ORDER BY\` sort columns.',
      'Use **partial indexes** (\`WHERE published = true\`) and \`EXPLAIN (ANALYZE, BUFFERS)\` to shrink index RAM usage and keep queries under **3ms**.',
    ],
    faqs: [
      {
        question: 'Does PostgreSQL automatically create indexes on foreign keys?',
        answer:
          'No. PostgreSQL automatically indexes PRIMARY KEY and UNIQUE constraints, but it does NOT auto-index foreign-key columns on child tables. Adding them manually prevents slow JOINs and table locks during parent deletes.',
      },
      {
        question: 'Why can Supabase Row-Level Security (RLS) slow down queries?',
        answer:
          'Because RLS injects extra WHERE conditions (such as organization_id or user_id checks) into every query. If the columns referenced inside your RLS policy are unindexed, PostgreSQL falls back to sequential scans.',
      },
      {
        question: 'Should I index every column in my PostgreSQL table?',
        answer:
          'No. Every index slows down INSERT and UPDATE operations and consumes disk/RAM. Create targeted composite and partial indexes based on your actual hot query patterns verified with EXPLAIN ANALYZE.',
      },
    ],
    description:
      'Practical PostgreSQL and Supabase database engineering patterns — composite indexes, foreign-key indexing, RLS performance tuning, and query profiling for fast production web apps.',
    content: `## Why Fast Apps Suddenly Crawl After 50,000 Rows

During local development with 20 test records, almost every SQL query returns in under 2 milliseconds. Six months after launch, once real users generate tens of thousands of orders, messages, or analytics events, unindexed tables trigger full sequential scans that spike CPU usage and stall page loads.

Designing clean relational schemas and targeted indexes before launch prevents painful production migrations later.

## 5 High-Impact PostgreSQL Rules for Production Web Apps

| Pattern | Example Scenario | Performance Impact |
|---|---|---|
| **Foreign-Key Index** | \`orders(user_id)\` | Eliminates slow \`JOIN\` scans & parent-delete locks |
| **Composite Index** | \`WHERE status = 'unread' ORDER BY created_at DESC\` | Satisfies filter + sort in a single index scan |
| **Partial Index** | \`WHERE published = true\` | Up to **90% smaller** index footprint in RAM |
| **RLS Column Index** | Columns checked in Supabase RLS policies | Keeps row-level security overhead near zero |
| **Slim Projections** | Select list fields instead of \`SELECT *\` | Keeps large markdown/JSON blobs off hot paths |

## Production Indexing SQL Blueprint

Here is how a single composite + partial index keeps both a public blog feed and an admin inbox under 3 milliseconds even at scale:

\`\`\`sql
-- 1. Partial index for public published articles ordered for display
CREATE INDEX IF NOT EXISTS idx_blog_posts_public_feed
ON public.blog_posts (sort_order ASC, created_at DESC)
WHERE published = true;

-- 2. Composite index for admin unread inbox filtering + sorting
CREATE INDEX IF NOT EXISTS idx_contact_messages_status_created
ON public.contact_messages (status, created_at DESC);

-- 3. Always index foreign keys on child tables
CREATE INDEX IF NOT EXISTS idx_invoices_organization_id
ON public.invoices (organization_id);
\`\`\`

## Measure With EXPLAIN ANALYZE, Never Guess

Before adding random indexes (which add write overhead on \`INSERT\` and \`UPDATE\`), inspect the actual query plan in PostgreSQL:

\`\`\`sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT slug, title, published_date
FROM public.blog_posts
WHERE published = true
ORDER BY sort_order ASC, created_at DESC
LIMIT 10;
\`\`\`

Replacing a \`Seq Scan\` with an \`Index Scan\` or \`Index Only Scan\` routinely cuts query latency from **400ms down to under 3ms** — directly improving Next.js Server Component TTFB as covered in our [Next.js Core Web Vitals Checklist](/blog/nextjs-core-web-vitals-performance-checklist).

## Dealing With a Slow Database or Planning a New Platform?

Whether you are designing a clean multi-tenant PostgreSQL schema from scratch or diagnosing sluggish Supabase/API response times, explore our [Full-Stack Engineering Services](/services) or [reach out via Contact](/contact) for a focused performance audit.`,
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
