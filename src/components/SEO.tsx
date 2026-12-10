import React from 'react';
import { Helmet } from 'react-helmet-async';

export interface SEOProps {
  title?: string;
  description?: string;
  canonicalUrl?: string | false;
  ogType?: 'website' | 'article';
  ogImage?: string;
  twitterCard?: 'summary' | 'summary_large_image';
  jsonLd?: Record<string, any> | Record<string, any>[];
  noIndex?: boolean;
}

const DEFAULT_TITLE = 'Ariel Anders, PhD – Robotics & AI Engineer (MIT)';
const DEFAULT_DESCRIPTION =
  'Explore AI consulting, robotics software engineering, and autonomous systems research by Ariel Anders, PhD (MIT). View open-source tools and deep dives.';
const SITE_URL = 'https://arii.github.io';
const DEFAULT_IMAGE = `${SITE_URL}/assets/roboticist.jpg`;

const SEO: React.FC<SEOProps> = ({
  title,
  description = DEFAULT_DESCRIPTION,
  canonicalUrl = '',
  ogType = 'website',
  ogImage = DEFAULT_IMAGE,
  twitterCard = 'summary_large_image',
  jsonLd,
  noIndex = false,
}) => {
  let fullTitle = DEFAULT_TITLE;
  if (title) {
    if (title.includes('Ariel Anders')) {
      fullTitle = title;
    } else {
      fullTitle = `${title} | Ariel Anders, PhD`;
    }
  }

  let normalizedPath = canonicalUrl ? (canonicalUrl.startsWith('/') ? canonicalUrl : `/${canonicalUrl}`) : '/';
  if (!normalizedPath.endsWith('/') && !/\.[a-z0-9]+$/i.test(normalizedPath)) {
    normalizedPath = `${normalizedPath}/`;
  }
  const fullUrl = canonicalUrl === false ? undefined : `${SITE_URL}${normalizedPath}`;

  const image = ogImage.startsWith('http')
    ? ogImage
    : `${SITE_URL}${ogImage.startsWith('/') ? '' : '/'}${ogImage}`;

  const jsonLdContent = jsonLd
    ? JSON.stringify(Array.isArray(jsonLd) ? jsonLd : jsonLd)
    : null;

  return (
    <Helmet defer={false}>
      {/* Primary HTML Meta Tags */}
      <title data-rh="true">{fullTitle}</title>
      <meta data-rh="true" name="description" content={description} />
      {fullUrl && <link data-rh="true" rel="canonical" href={fullUrl} />}
      {noIndex && <meta data-rh="true" name="robots" content="noindex" />}

      {/* Open Graph / Facebook Meta Tags */}
      <meta data-rh="true" property="og:site_name" content="Ariel Anders Portfolio" />
      <meta data-rh="true" property="og:title" content={fullTitle} />
      <meta data-rh="true" property="og:description" content={description} />
      <meta data-rh="true" property="og:type" content={ogType} />
      {fullUrl && <meta data-rh="true" property="og:url" content={fullUrl} />}
      <meta data-rh="true" property="og:image" content={image} />

      {/* Twitter Card Meta Tags */}
      <meta data-rh="true" name="twitter:card" content={twitterCard} />
      <meta data-rh="true" name="twitter:title" content={fullTitle} />
      <meta data-rh="true" name="twitter:description" content={description} />
      <meta data-rh="true" name="twitter:image" content={image} />

      {/* Structured JSON-LD Schema */}
      {jsonLdContent && (
        <script data-rh="true" type="application/ld+json">{jsonLdContent}</script>
      )}
    </Helmet>
  );
};

export default SEO;
