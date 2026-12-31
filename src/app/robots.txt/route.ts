import { SITE_URL } from '@/lib/seo';

export async function GET() {
  const robots = `User-agent: *
Allow: /
Disallow: /admin/
Disallow: /ns-9f4a8c2e7b1d6034/
Disallow: /api/
Disallow: /search

Sitemap: ${SITE_URL}/sitemap.xml
Sitemap: ${SITE_URL}/news-sitemap.xml
`;

  return new Response(robots, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
    },
  });
}
