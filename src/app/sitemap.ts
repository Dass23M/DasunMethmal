import type { MetadataRoute } from 'next';
import { getPublicBlogPosts, getPublicProjectSingles } from '@/lib/cms/queries';
import { SITE_URL } from '@/lib/seo';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, posts] = await Promise.all([
    getPublicProjectSingles(),
    getPublicBlogPosts(),
  ]);

  const staticLastMod = new Date('2026-12-08');

  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: staticLastMod, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${SITE_URL}/about`, lastModified: staticLastMod, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${SITE_URL}/services`, lastModified: staticLastMod, changeFrequency: 'monthly', priority: 0.95 },
    { url: `${SITE_URL}/works`, lastModified: staticLastMod, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/blog`, lastModified: staticLastMod, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/contact`, lastModified: staticLastMod, changeFrequency: 'monthly', priority: 0.85 },
  ];

  const portfolioPages: MetadataRoute.Sitemap = projects.map((p) => ({
    url: `${SITE_URL}/portfolio/${p.id}`,
    lastModified: staticLastMod,
    changeFrequency: 'monthly',
    priority: 0.85,
  }));

  const blogPages: MetadataRoute.Sitemap = posts.map((b) => ({
    url: `${SITE_URL}/blog/${b.slug}`,
    lastModified: b.publishedIso ? new Date(b.publishedIso) : staticLastMod,
    changeFrequency: 'monthly',
    priority: 0.85,
  }));

  return [...staticPages, ...portfolioPages, ...blogPages];
}
