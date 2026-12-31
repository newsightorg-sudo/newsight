import { getDb } from '@/lib/db';
import { SITE_URL, SITE_NAME } from '@/lib/seo';

export const dynamic = 'force-dynamic';

function escapeXml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET() {
  const db = getDb();
  let articles: any[] = [];

  try {
    // Google News Sitemap specification: articles published in the last 48 hours (fallback to latest 50 published)
    articles = (await db
      .prepare(`
        SELECT a.slug, a.title, a.published_at, a.created_at, a.district, c.name as category_name
        FROM articles a
        LEFT JOIN categories c ON a.category_id = c.id OR a.category_id = c.slug
        WHERE a.status = 'PUBLISHED'
        ORDER BY COALESCE(a.published_at, a.created_at) DESC
        LIMIT 100
      `)
      .all()) as any[];
  } catch (err) {
    console.warn('[news-sitemap.xml] DB query failed:', err);
  }

  const cutoff = Date.now() - 48 * 60 * 60 * 1000;
  const recentArticles = articles.filter((a) => {
    const dt = new Date(a.published_at || a.created_at || Date.now()).getTime();
    return dt >= cutoff;
  });

  const targetArticles = recentArticles.length > 0 ? recentArticles : articles.slice(0, 50);

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
  ${targetArticles
    .map((a) => {
      const pubDate = new Date(a.published_at || a.created_at || Date.now()).toISOString();
      const keywords = [a.category_name, a.district, 'Kerala News', 'NEWSIGHT']
        .filter(Boolean)
        .join(', ');
      return `
  <url>
    <loc>${SITE_URL}/article/${escapeXml(a.slug)}</loc>
    <news:news>
      <news:publication>
        <news:name>${escapeXml(SITE_NAME)}</news:name>
        <news:language>en</news:language>
      </news:publication>
      <news:publication_date>${pubDate}</news:publication_date>
      <news:title>${escapeXml(a.title)}</news:title>
      <news:keywords>${escapeXml(keywords)}</news:keywords>
    </news:news>
  </url>`;
    })
    .join('')}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=180, s-maxage=180',
    },
  });
}
