import React, { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { useLanguage } from './LanguageSwitcher';

/**
 * Client-side SEO tags for every page.
 *
 * In production the backend renders the same kind of tags into the initial
 * HTML for each URL (news2_backend/services/seoRenderer.js), which is what
 * link-preview bots and the first crawl pass see. This component keeps the
 * head correct while the user navigates inside the SPA.
 */

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string[];
  image?: string;
  imageAlt?: string;
  url?: string;
  type?: 'website' | 'article' | 'video' | 'profile';
  publishedAt?: string;
  updatedAt?: string;
  author?: string;
  category?: string;
  tags?: string[];
  readingTime?: string;
  isAmp?: boolean;
  noIndex?: boolean;
  noFollow?: boolean;
  alternateUrls?: { [lang: string]: string };
  /** Extra schema.org nodes for this page (e.g. JobPosting) */
  jsonLd?: Record<string, unknown>[];
  video?: {
    url: string;
    duration?: string;
    uploadDate?: string;
  };
  breadcrumbs?: Array<{
    name: string;
    url: string;
  }>;
}

const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://www.mibnews.in').replace(/\/+$/, '');
const SITE_NAME = 'Mibnews';
const DEFAULT_TITLE = 'Mibnews - Latest Hindi & English News, Breaking News Today';
const DEFAULT_DESCRIPTION =
  'Mibnews brings you breaking news, latest headlines and live updates from India and the world in Hindi and English - politics, sports, entertainment, business and more.';
const DEFAULT_IMAGE = '/mibnews-logo.png';
const TWITTER_HANDLE = '@mibnews';
const FACEBOOK_URL = 'https://www.facebook.com/mibnews';
const INDEX_ROBOTS = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

const toAbsolute = (value: string) => {
  if (!value) return '';
  if (/^https?:\/\//i.test(value)) return value;
  if (value.startsWith('//')) return `https:${value}`;
  return `${SITE_URL}${value.startsWith('/') ? '' : '/'}${value}`;
};

/** Canonical form: site origin + path, no query/hash, no trailing slash. */
const canonicalUrl = (value?: string) => {
  const raw = value || (typeof window !== 'undefined' ? window.location.pathname : '/');
  try {
    const u = new URL(raw, SITE_URL);
    // Respect an editor-supplied canonical pointing to another domain
    if (/^https?:\/\//i.test(raw) && u.origin !== new URL(SITE_URL).origin) return `${u.origin}${u.pathname}`;
    const path = u.pathname.length > 1 ? u.pathname.replace(/\/+$/, '') : u.pathname;
    return `${SITE_URL}${path}`;
  } catch {
    return `${SITE_URL}/`;
  }
};

const cleanText = (value: unknown) =>
  String(value ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const truncate = (value: string, max: number) => {
  const text = cleanText(value);
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const space = cut.lastIndexOf(' ');
  return `${space > max * 0.6 ? cut.slice(0, space) : cut}…`;
};

/** "Story title | Mibnews", without doubling the brand. */
const brandTitle = (title?: string) => {
  const clean = cleanText(title);
  if (!clean) return DEFAULT_TITLE;
  if (clean.toLowerCase().includes(SITE_NAME.toLowerCase())) return clean;
  const branded = `${clean} | ${SITE_NAME}`;
  return branded.length <= 70 ? branded : clean;
};

const safeDecode = (value: string) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

const SEO: React.FC<SEOProps> = ({
  title,
  description,
  keywords = [],
  image = DEFAULT_IMAGE,
  imageAlt,
  url,
  type = 'website',
  publishedAt,
  updatedAt,
  author,
  category,
  tags = [],
  readingTime,
  isAmp = false,
  noIndex = false,
  noFollow = false,
  alternateUrls = {},
  jsonLd = [],
  video,
  breadcrumbs = [],
}) => {
  const { language } = useLanguage();
  const location = useLocation();
  const currentPath = safeDecode(location.pathname);

  // The server-rendered JSON-LD describes the URL the page was loaded with.
  // After client-side navigation it is stale, so remove it.
  useEffect(() => {
    document.querySelectorAll<HTMLScriptElement>('script[data-ssr-path]').forEach((node) => {
      if (node.dataset.ssrPath !== currentPath) node.remove();
    });
  }, [currentPath]);

  const hasServerJsonLd =
    typeof document !== 'undefined' &&
    Array.from(document.querySelectorAll<HTMLScriptElement>('script[data-ssr-path]')).some(
      (node) => node.dataset.ssrPath === currentPath
    );

  const fullTitle = brandTitle(title);
  const ogTitle = cleanText(title) || DEFAULT_TITLE;
  const metaDescription = truncate(description || DEFAULT_DESCRIPTION, 160);
  // Social apps cannot show SVG cards (e.g. the placeholder): use the logo instead
  const imageUrl = toAbsolute(image && !/\.svg(\?|$)/i.test(image) ? image : DEFAULT_IMAGE);
  const pageUrl = canonicalUrl(url);
  const robots = noIndex || noFollow
    ? `${noIndex ? 'noindex' : 'index'}, ${noFollow ? 'nofollow' : 'follow'}`
    : INDEX_ROBOTS;
  const locale = language === 'hindi' ? 'hi_IN' : 'en_IN';
  const keywordList = Array.from(new Set(keywords.map(cleanText).filter(Boolean))).slice(0, 15);

  const graph = ((): Record<string, unknown>[] => {
    if (noIndex) return [];
    const organization = {
      '@type': 'NewsMediaOrganization',
      '@id': `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/mibnews-logo.png` },
      sameAs: [FACEBOOK_URL, 'https://x.com/mibnews', 'https://www.instagram.com/mibnews/', 'https://www.youtube.com/@mibnews'],
    };
    const nodes: Record<string, unknown>[] = [organization];

    if (pageUrl === `${SITE_URL}/`) {
      nodes.push({
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        publisher: { '@id': `${SITE_URL}/#organization` },
        potentialAction: {
          '@type': 'SearchAction',
          target: { '@type': 'EntryPoint', urlTemplate: `${SITE_URL}/search?q={search_term_string}` },
          'query-input': 'required name=search_term_string',
        },
      });
    }

    if (type === 'article') {
      nodes.push({
        '@type': 'NewsArticle',
        '@id': `${pageUrl}#article`,
        mainEntityOfPage: { '@type': 'WebPage', '@id': pageUrl },
        url: pageUrl,
        headline: truncate(ogTitle, 110),
        description: metaDescription,
        image: [imageUrl],
        datePublished: publishedAt || undefined,
        dateModified: updatedAt || publishedAt || undefined,
        author: [{ '@type': 'Person', name: author || SITE_NAME }],
        publisher: { '@id': `${SITE_URL}/#organization` },
        articleSection: category || undefined,
        keywords: keywordList.length ? keywordList.join(', ') : undefined,
        timeRequired: readingTime || undefined,
        inLanguage: language === 'hindi' ? 'hi-IN' : 'en-IN',
        isAccessibleForFree: true,
      });
    }

    if (video?.url) {
      nodes.push({
        '@type': 'VideoObject',
        name: ogTitle,
        description: metaDescription,
        thumbnailUrl: [imageUrl],
        uploadDate: video.uploadDate || publishedAt || undefined,
        duration: video.duration || undefined,
        contentUrl: toAbsolute(video.url),
        publisher: { '@id': `${SITE_URL}/#organization` },
      });
    }

    if (breadcrumbs.length) {
      nodes.push({
        '@type': 'BreadcrumbList',
        itemListElement: [{ name: 'Home', url: '/' }, ...breadcrumbs].map((crumb, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: crumb.name,
          item: toAbsolute(crumb.url),
        })),
      });
    }

    return [...nodes, ...jsonLd];
  })();

  // JSON.stringify output is safe inside <script> once "<" is escaped
  const jsonLdText = graph.length
    ? JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')
    : '';

  return (
    <Helmet>
      <html lang={language === 'hindi' ? 'hi' : 'en'} />
      <title>{fullTitle}</title>
      <meta name="description" content={metaDescription} />
      {keywordList.length > 0 && <meta name="keywords" content={keywordList.join(', ')} />}
      <meta name="robots" content={robots} />
      <meta name="googlebot" content={robots} />
      {!noIndex && <link rel="canonical" href={pageUrl} />}

      {/* Open Graph */}
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:type" content={type === 'video' ? 'video.other' : type} />
      <meta property="og:title" content={ogTitle} />
      <meta property="og:description" content={metaDescription} />
      <meta property="og:url" content={pageUrl} />
      <meta property="og:image" content={imageUrl} />
      <meta property="og:image:alt" content={cleanText(imageAlt) || ogTitle} />
      <meta property="og:locale" content={locale} />

      {/* Twitter / X */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:site" content={TWITTER_HANDLE} />
      <meta name="twitter:title" content={ogTitle} />
      <meta name="twitter:description" content={metaDescription} />
      <meta name="twitter:image" content={imageUrl} />

      {/* Article metadata */}
      {type === 'article' && publishedAt && <meta property="article:published_time" content={publishedAt} />}
      {type === 'article' && (updatedAt || publishedAt) && (
        <meta property="article:modified_time" content={updatedAt || publishedAt} />
      )}
      {type === 'article' && category && <meta property="article:section" content={category} />}
      {type === 'article' && <meta property="article:publisher" content={FACEBOOK_URL} />}
      {type === 'article' && author && <meta name="author" content={author} />}
      {type === 'article' &&
        tags.slice(0, 10).map((tag) => <meta key={`tag-${tag}`} property="article:tag" content={cleanText(tag)} />)}
      {type === 'article' && keywordList.length > 0 && (
        <meta name="news_keywords" content={keywordList.slice(0, 10).join(', ')} />
      )}

      {Object.entries(alternateUrls).map(([lang, langUrl]) => (
        <link key={lang} rel="alternate" hrefLang={lang} href={toAbsolute(langUrl)} />
      ))}
      {isAmp && <link rel="amphtml" href={`${pageUrl}?amp=1`} />}

      {/* Skip when the server already rendered richer JSON-LD for this exact URL */}
      {jsonLdText && !hasServerJsonLd && <script type="application/ld+json">{jsonLdText}</script>}
    </Helmet>
  );
};

export default SEO;
