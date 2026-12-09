import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: 'https://mizizi-coffee.example/',
      lastModified: new Date('2026-12-09'),
      changeFrequency: 'monthly',
      priority: 1,
    },
  ];
}
