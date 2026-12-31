import { getDb } from '@/lib/db';
import { SITE_URL } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function GET() {
  const db = getDb();
  let articles: any[] = [];
  let categories: any[] = [];

  try {
    articles = (await db
      .prepare(
        "SELECT slug, published_at, updated_at, created_at FROM articles WHERE status = 'PUBLISHED' ORDER BY COALESCE(published_at, created_at) DESC LIMIT 1000"
      )
      .all()) as any[];
    categories = (await db.prepare('SELECT slug FROM categories').all()) as any[];
  } catch (err) {
    console.warn('[sitemap.xml] DB query failed:', err);
  }

  const staticRoutes = [
    { path: '', changefreq: 'always', priority: '1.0' },
    { path: '/regional/kerala', changefreq: 'hourly', priority: '0.95' },
    { path: '/categories', changefreq: 'daily', priority: '0.8' },
    { path: '/video', changefreq: 'daily', priority: '0.8' },
    { path: '/photos', changefreq: 'daily', priority: '0.8' },
    { path: '/about', changefreq: 'monthly', priority: '0.5' },
    { path: '/contact', changefreq: 'monthly', priority: '0.5' },
    { path: '/editorial-policy', changefreq: 'monthly', priority: '0.4' },
    { path: '/fact-checking', changefreq: 'monthly', priority: '0.4' },
    { path: '/corrections-policy', changefreq: 'monthly', priority: '0.4' },
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${staticRoutes
    .map(
      (r) => `
  <url>
    <loc>${SITE_URL}${r.path}</loc>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
    )
    .join('')}
  ${categories
    .map(
      (c) => `
  <url>
    <loc>${SITE_URL}/category/${c.slug}</loc>
    <changefreq>hourly</changefreq>
    <priority>0.85</priority>
  </url>`
    )
    .join('')}
  ${articles
    .map((a) => {
      const dateStr = a.updated_at || a.published_at || a.created_at;
      const lastmod = dateStr ? new Date(dateStr).toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
      return `
  <url>
    <loc>${SITE_URL}/article/${a.slug}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>`;
    })
    .join('')}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=300',
    },
  });
}
