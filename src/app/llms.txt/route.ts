import { getPublicBlogPosts, getPublicProjectSingles } from '@/lib/cms/queries';
import { CONTACT_EMAIL, SITE_URL } from '@/lib/seo';

export const revalidate = 3600;

export async function GET() {
  const [projects, posts] = await Promise.all([
    getPublicProjectSingles(),
    getPublicBlogPosts(),
  ]);

  const lines: string[] = [
    '# Dasun Methmal — Full-Stack Developer, AI Engineer & UI/UX Designer',
    '',
    '> Official portfolio and engineering knowledge base of Dasun Methmal, a Colombo, Sri Lanka-based Creative Software Engineer specializing in Next.js, TypeScript, Supabase PostgreSQL, Python AI/ML microservices, and Technical SEO for startups and global clients.',
    '',
    `- Website: ${SITE_URL}`,
    `- Location: Colombo, Sri Lanka (Remote worldwide: UK, UAE, EU, US, Australia)`,
    `- Email: ${CONTACT_EMAIL}`,
    '- GitHub: https://github.com/Dass23M',
    '- LinkedIn: https://www.linkedin.com/in/dasun-methmal-607333230',
    '',
    '## Core Pages',
    '',
    `- [Home](${SITE_URL}/): Overview of capabilities, selected results, testimonials, and recent engineering insights.`,
    `- [About](${SITE_URL}/about): Engineering background, Cardiff Metropolitan University degree, open-source activity, and core stack.`,
    `- [Services](${SITE_URL}/services): Full-Stack Next.js, SaaS MVP, AI/ML integration, UI/UX design systems, and Technical SEO services.`,
    `- [Selected Works](${SITE_URL}/works): Production case studies across healthcare AI, SaaS dashboards, and community web platforms.`,
    `- [Engineering Blog](${SITE_URL}/blog): In-depth technical guides with code patterns, benchmarks, and FAQs.`,
    `- [Contact](${SITE_URL}/contact): Project discovery inquiries and freelance availability.`,
    '',
    '## Case Studies & Projects',
    '',
    ...projects.map(
      (p) =>
        `- [${p.title}](${SITE_URL}/portfolio/${p.id}): ${p.subtitle || p.description1} (Stack: ${p.techStack.slice(0, 5).join(', ')})`
    ),
    '',
    '## Engineering & Freelance Articles',
    '',
    ...posts.map(
      (b) =>
        `- [${b.title}](${SITE_URL}/blog/${b.slug}): ${b.description}`
    ),
    '',
  ];

  return new Response(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
