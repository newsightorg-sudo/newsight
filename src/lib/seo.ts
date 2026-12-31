export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://newsight.in').replace(/\/$/, '');
export const SITE_NAME = 'NEWSIGHT';
export const SITE_DESCRIPTION =
  'Independent digital news, breaking Kerala news, and visual journalism from Kerala, India. Live dispatches, ground reports from Kozhikode, Kochi, Thiruvananthapuram, Malappuram, Kannur, and Wayanad.';

export const KERALA_SEO_KEYWORDS = [
  'Kerala News',
  'Latest Kerala News',
  'Kerala Breaking News',
  'Malayalam News',
  'Kozhikode News',
  'Malappuram News',
  'Kannur News',
  'Wayanad News',
  'Kochi News',
  'Thiruvananthapuram News',
  'Kerala Politics',
  'Kerala Business News',
  'Kerala Education News',
  'Kerala Technology News',
  'Kerala Local News',
  'NEWSIGHT',
];

export function buildOrganizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'NewsMediaOrganization',
    name: SITE_NAME,
    url: SITE_URL,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_URL}/logo3.png`,
      width: 512,
      height: 512,
    },
    areaServed: {
      '@type': 'AdministrativeArea',
      name: 'Kerala, India',
    },
    publishingPrinciples: `${SITE_URL}/editorial-policy`,
    correctionsPolicy: `${SITE_URL}/corrections-policy`,
    actionableFeedbackPolicy: `${SITE_URL}/fact-checking`,
  };
}

export function buildWebsiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; url: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
