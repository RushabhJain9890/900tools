import type { MetadataRoute } from 'next';
import { CATEGORIES, COLLECTIONS, getLiveTools } from '@600tools/tool-registry';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_CANONICAL_ORIGIN ?? 'https://tools.anantgrow.com';
  const now = new Date();

  const staticPages = ['', '/tools', '/about', '/privacy', '/terms', '/accessibility', '/faq', '/contact'].map(
    (path) => ({
      url: `${base}${path}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: path === '' ? 1.0 : 0.7,
    })
  );

  const categoryPages = CATEGORIES.map((c) => ({
    url: `${base}/category/${c.slug}`,
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  const collectionPages = COLLECTIONS.map((c) => ({
    url: `${base}/collections/${c.slug}`,
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  const toolPages = getLiveTools().map((t) => ({
    url: `${base}/tool/${t.slug}`,
    lastModified: now,
    changeFrequency: 'monthly' as const,
    priority: 0.9,
  }));

  return [...staticPages, ...categoryPages, ...collectionPages, ...toolPages];
}
