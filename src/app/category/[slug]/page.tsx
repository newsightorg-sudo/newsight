import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { 
  getCategoryBySlug, getArticlesByCategory, getVideosByCategory, getCategories 
} from '@/lib/data';
import { SITE_URL, SITE_NAME, KERALA_SEO_KEYWORDS, buildBreadcrumbJsonLd } from '@/lib/seo';
import PublicLayout from '@/components/public/PublicLayout';
import CategoryView from '@/components/public/CategoryView';

export const dynamic = 'force-dynamic';

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return { title: 'Category Not Found | NEWSIGHT' };

  const canonicalUrl = `${SITE_URL}/category/${category.slug}`;
  const description =
    category.description ||
    `Latest ${category.name} news, breaking updates, and investigative journalism from Kerala and India on NEWSIGHT.`;

  return {
    title: `${category.name} News | Latest ${category.name} Updates`,
    description,
    keywords: [category.name, `${category.name} News`, `Kerala ${category.name}`, ...KERALA_SEO_KEYWORDS.slice(0, 6)],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${category.name} | ${SITE_NAME}`,
      description,
      url: canonicalUrl,
      type: 'website',
      siteName: SITE_NAME,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${category.name} | ${SITE_NAME}`,
      description,
    },
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  const [articles, videos] = await Promise.all([
    getArticlesByCategory(slug, 20),
    getVideosByCategory(category.name, 12)
  ]);

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', url: SITE_URL },
    { name: category.name, url: `${SITE_URL}/category/${category.slug}` },
  ]);

  return (
    <PublicLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, '\\u003c') }}
      />
      <CategoryView category={category} articles={articles} videos={videos} />
    </PublicLayout>
  );
}
