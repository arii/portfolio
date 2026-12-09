import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parse } from 'yaml';
import { getPrimarySection } from '../src/data/researchSections.ts';

import { DEVAI_FLAGSHIPS } from '../src/data/devai-projects.ts';
import { RESEARCH_AUTONOMOUS, RESEARCH_THESIS } from '../src/data/research-papers.ts';
import { getVideoObjectSchema } from '../src/utils/schema.ts';
import { parseVideoUrl } from '../src/utils/video.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DIST_DIR = path.resolve(__dirname, '../dist');
const CONTENT_DIR = path.resolve(__dirname, '../src/content/research');

const SITE_URL = 'https://arii.github.io';
const AUTHOR_NAME = 'Ariel Anders, PhD';
const DEFAULT_IMAGE = `${SITE_URL}/assets/roboticist.jpg`;
const DEVAI_DEFAULT_IMAGE = `${SITE_URL}/assets/research/boomtick-devai-tools/boomtick-arch.webp`;

const RESEARCH_DEFAULT_IMAGE = `${SITE_URL}/assets/research/bwsi-racecar/racecar_main.webp`;
const DEFAULT_LICENSE = 'https://creativecommons.org/licenses/by-nc-nd/4.0/';

export const LEGACY_REDIRECTS = [
  { from: 'phd', to: '/research/conformant-planning-manipulation/', canonical: `${SITE_URL}/research/conformant-planning-manipulation/` },
  { from: 'projects.html', to: '/research/', canonical: `${SITE_URL}/research/` },
  { from: 'old_sites/2015/projects.html', to: '/research/', canonical: `${SITE_URL}/research/` },
  { from: 'pics.html', to: '/about/', canonical: `${SITE_URL}/about/` },
  { from: 'tech-dancer/blog', to: 'https://boomtick.blog/blog', canonical: 'https://boomtick.blog/blog' },
];

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]+?)\r?\n---/);
  if (!match) return {};
  const data = parse(match[1]) ?? {};
  return {
    title: String(data.title || ''),
    excerpt: String(data.excerpt || data.summary || data.snippet || ''),
    date: String(data.date || ''),
    videoUrl: String(data.videoUrl || ''),
    videoUploadDate: String(data.videoUploadDate || ''),
    category: String(data.category || 'DevAI'),
    image: String(data.image || data.cover || ''),
    author: String(data.author || AUTHOR_NAME),
    tags: Array.isArray(data.tags) ? data.tags : [],
  };
}

const isVideoUrl = (url) => /\.(mp4|webm)$/i.test(url);

function extractFirstMarkdownImage(content) {
  const url = [...content.matchAll(/!\[.*?\]\((.*?)\)/g)]
    .map((m) => m[1].split('#')[0].trim())
    .find((u) => u && !isVideoUrl(u));
  return url || null;
}

function getRouteMetadata(route, contentDir) {
  if (route === 'consulting') {
    return {
      title: 'Robotics & AI Consulting | Ariel Anders, PhD',
      description:
        'Robotics consulting by Ariel Anders, PhD (MIT): navigation, localization, motion planning and technical diligence. Fixed-scope audits and advisory retainers.',
      canonical: `${SITE_URL}/consulting/`,
      heading: 'Robotics consulting for teams shipping autonomous systems',
      bodyText:
        'Robotics consulting services: navigation & localization reviews, motion planning & decision-making, autonomy architecture & system design, technical diligence, AI-assisted engineering, and fractional robotics leadership. Fixed-scope technical audits and advisory retainers.',
      image: DEFAULT_IMAGE,
      type: 'service',
    };
  }

  if (route === 'about') {
    return {
      title: 'About Ariel Anders, PhD – Roboticist, MIT CSAIL',
      description:
        'Learn about Ariel Anders, PhD (MIT CSAIL): roboticist, AI software engineer, research background, current availability, and personal projects.',
      canonical: `${SITE_URL}/about/`,
      heading: 'About Ariel',
      bodyText: 'Robotics background, research history, and personal interests. MIT EECS PhD 2019 · SM 2014.',
      image: DEFAULT_IMAGE,
      type: 'profile',
    };
  }

  if (route === 'devai') {
    return {
      title: 'DevAI & Agentic Automation | Ariel Anders, PhD',
      description:
        'Explore agentic DevAI tools, multi-agent CI/CD workflows, and developer automation software engineered by Ariel Anders, PhD (MIT CSAIL).',
      canonical: `${SITE_URL}/devai/`,
      heading: 'DevAI & Software Systems',
      bodyText: 'System architectures, agentic CI/CD pipelines, autonomous developer tooling, and shipped production applications.',
      image: DEVAI_DEFAULT_IMAGE,
      type: 'collection',
      ogType: 'website',
    };
  }

  if (route === 'research') {
    return {
      title: 'Robotics & Autonomous Research | Ariel Anders, PhD',
      description:
        'Discover robotics software research in conformant planning, belief-state manipulation, and autonomous systems by Ariel Anders, PhD (MIT CSAIL).',
      canonical: `${SITE_URL}/research/`,
      heading: 'Robotics & Algorithmic Research',
      bodyText: 'Planning under uncertainty, conformant belief-state manipulation, multi-robot coordination, and hardware automation systems.',
      image: RESEARCH_DEFAULT_IMAGE,
      type: 'collection',
      ogType: 'website',
    };
  }

  if (route === 'resume') {
    return {
      title: 'Ariel Anders, PhD – Resume: Robotics & AI Engineer',
      description:
        'View the technical resume and experience of Ariel Anders, PhD (MIT CSAIL): expertise in robotics engineering, AI architecture, and software systems.',
      canonical: `${SITE_URL}/resume/`,
      heading: 'Resume & Career Highlights',
      bodyText: 'Roboticist and Senior Software Engineer with an MIT CSAIL PhD and track record across Waymo, Robust.AI, and Civ Robotics.',
      image: DEFAULT_IMAGE,
      type: 'website',
    };
  }

  if (route.startsWith('devai/') || route.startsWith('research/')) {
    const slug = route.split('/')[1];
    const mdPath = path.join(contentDir, `${slug}.md`);
    if (fs.existsSync(mdPath)) {
      const content = fs.readFileSync(mdPath, 'utf-8');
      const { title, excerpt, date, category, image: fmImage, tags, videoUrl, videoUploadDate } = parseFrontmatter(content);
      const cleanTitle = title ? `${title} | Ariel Anders, PhD` : 'AI & Robotics Engineering Portfolio | Ariel Anders, PhD';
      const cleanDesc = excerpt || 'Explore AI consulting, robotics software engineering, and autonomous systems research by Ariel Anders, PhD (MIT).';

      const firstMdImg = extractFirstMarkdownImage(content);
      const section = route.split('/')[0];
      const defaultSectionImage = section === 'research' ? RESEARCH_DEFAULT_IMAGE : DEVAI_DEFAULT_IMAGE;

      const matchingTool = [...DEVAI_FLAGSHIPS, ...RESEARCH_THESIS, ...RESEARCH_AUTONOMOUS].find(
        (t) => t.id === slug || (t.canonicalPath && t.canonicalPath.endsWith(`/${slug}/`))
      );
      const toolImage = matchingTool?.image
        ? (matchingTool.image.startsWith('http') ? matchingTool.image : `${SITE_URL}${matchingTool.image.startsWith('/') ? '' : '/'}${matchingTool.image}`)
        : null;

      const rawImage = fmImage || firstMdImg;
      const fullImageUrl = rawImage
        ? (rawImage.startsWith('http') ? rawImage : `${SITE_URL}${rawImage.startsWith('/') ? '' : '/'}${rawImage}`)
        : (toolImage || defaultSectionImage);

      const isScholarly =
        category.toLowerCase().includes('robotics') ||
        slug.includes('thesis') ||
        slug.includes('planning') ||
        slug.includes('report');

      return {
        title: cleanTitle,
        description: cleanDesc,
        canonical: `${SITE_URL}/${route}/`,
        heading: title || 'Research & Engineering Deep-Dive',
        bodyText: excerpt || '',
        image: fullImageUrl,
        date: date || '2025-01-01',
        tags,
        category,
        slug,
        videoUrl,
        videoUploadDate,
        type: isScholarly ? 'ScholarlyArticle' : 'TechArticle',
        ogType: 'article',
      };
    }
  }

  let cleanRoutePath = route ? (route.startsWith('/') ? route : `/${route}`) : '/';
  if (cleanRoutePath !== '/' && !cleanRoutePath.endsWith('/') && !/\.[a-z0-9]+$/i.test(cleanRoutePath)) {
    cleanRoutePath = `${cleanRoutePath}/`;
  }
  const canonicalUrl = `${SITE_URL}${cleanRoutePath}`;

  return {
    title: 'Ariel Anders, PhD – Robotics & AI Engineer (MIT)',
    description: 'Explore AI consulting, robotics software engineering, and autonomous systems research by Ariel Anders, PhD (MIT). View open-source tools and deep dives.',
    canonical: canonicalUrl,
    heading: 'AI & Robotics Engineering Portfolio',
    bodyText: '',
    image: DEFAULT_IMAGE,
    type: 'website',
  };
}

function generateJsonLdForRoute(meta) {
  const personEntity = {
    '@type': 'Person',
    '@id': `${SITE_URL}/about/#person`,
    url: `${SITE_URL}/about/`,
    name: AUTHOR_NAME,
    jobTitle: 'Robotics & AI Consulting Engineer',
    email: 'anders.ariel@gmail.com',
    image: DEFAULT_IMAGE,
    alumniOf: {
      '@type': 'EducationalOrganization',
      name: 'Massachusetts Institute of Technology (MIT)',
      url: 'https://www.mit.edu',
    },
    knowsAbout: [
      'Artificial Intelligence',
      'Robotics Software Engineering',
      'Autonomous Systems',
      'Agentic Workflows',
      'Motion Planning',
      'Computer Vision',
    ],
    sameAs: [
      'https://www.linkedin.com/in/ariel-anders/',
      'https://github.com/arii',
      'https://scholar.google.com/citations?user=NM6SfiEAAAAJ&hl=en',
      'https://boomtick.blog',
    ],
  };

  if (meta.canonical === `${SITE_URL}/devai/`) {
    const softwareEntities = DEVAI_FLAGSHIPS.map((tool) => ({
      '@type': ['SoftwareApplication', 'SoftwareSourceCode'],
      '@id': `${tool.canonicalPath ? `${SITE_URL}${tool.canonicalPath}` : `${SITE_URL}/devai/`}#software-${tool.id}`,
      name: tool.title,
      description: tool.description,
      url: tool.canonicalPath ? `${SITE_URL}${tool.canonicalPath}` : tool.externalUrl || `${SITE_URL}/devai/`,
      codeRepository: tool.sourceUrl || 'https://github.com/arii/portfolio',
      programmingLanguage: tool.programmingLanguage || tool.tags,
      applicationCategory: tool.applicationCategory || 'DeveloperApplication',
      author: {
        '@type': 'Person',
        '@id': `${SITE_URL}/about/#person`,
        name: AUTHOR_NAME,
        url: `${SITE_URL}/about/`,
      },
    }));

    return {
      '@context': 'https://schema.org',
      '@graph': [personEntity, ...softwareEntities],
    };
  }

  if (meta.canonical === `${SITE_URL}/research/`) {
    const softwareEntities = [...RESEARCH_THESIS, ...RESEARCH_AUTONOMOUS].map((tool) => ({
      '@type': ['SoftwareApplication', 'SoftwareSourceCode'],
      '@id': `${tool.canonicalPath ? `${SITE_URL}${tool.canonicalPath}` : `${SITE_URL}/research/`}#software-${tool.id}`,
      name: tool.title,
      description: tool.description,
      url: tool.canonicalPath ? `${SITE_URL}${tool.canonicalPath}` : `${SITE_URL}/research/`,
      codeRepository: tool.sourceUrl || 'https://github.com/arii/portfolio',
      programmingLanguage: tool.programmingLanguage || tool.tags,
      applicationCategory: tool.applicationCategory || 'AutonomousSystems',
      author: {
        '@type': 'Person',
        '@id': `${SITE_URL}/about/#person`,
        name: AUTHOR_NAME,
        url: `${SITE_URL}/about/`,
      },
    }));

    return {
      '@context': 'https://schema.org',
      '@graph': [personEntity, ...softwareEntities],
    };
  }

  if (meta.type === 'TechArticle') {
    const articleEntity = {
      '@type': 'TechArticle',
      '@id': `${meta.canonical}#article`,
      headline: meta.heading,
      description: meta.description,
      url: meta.canonical,
      image: {
        '@type': 'ImageObject',
        '@id': `${meta.image}#image`,
        url: meta.image,
        caption: meta.heading,
        width: 1200,
        height: 630,
        license: DEFAULT_LICENSE,
      },
      mainEntityOfPage: meta.canonical,
      proficiencyLevel: 'Expert',
      articleSection: meta.category || 'Robotics & AI',
      datePublished: meta.date,
      author: {
        '@type': 'Person',
        '@id': `${SITE_URL}/about/#person`,
        name: AUTHOR_NAME,
        url: SITE_URL,
      },
      publisher: {
        '@type': 'Person',
        '@id': `${SITE_URL}/about/#person`,
        name: AUTHOR_NAME,
        url: SITE_URL,
      },
      keywords: meta.tags && meta.tags.length > 0
        ? meta.tags.join(', ')
        : 'Artificial Intelligence, Robotics Software Engineering, Autonomous Systems, Agentic Workflows',
    };

    const breadcrumbEntity = {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'DevAI & Software Systems', item: `${SITE_URL}/devai/` },
        { '@type': 'ListItem', position: 3, name: meta.heading, item: meta.canonical },
      ],
    };

    return {
      '@context': 'https://schema.org',
      '@graph': [articleEntity, breadcrumbEntity, personEntity],
    };
  }

  if (meta.type === 'ScholarlyArticle') {
    const articleEntity = {
      '@type': 'ScholarlyArticle',
      '@id': `${meta.canonical}#article`,
      name: meta.heading,
      headline: meta.heading,
      url: meta.canonical,
      image: {
        '@type': 'ImageObject',
        '@id': `${meta.image}#image`,
        url: meta.image,
        caption: meta.heading,
        width: 1200,
        height: 630,
        license: DEFAULT_LICENSE,
      },
      abstract: meta.description,
      datePublished: meta.date,
      author: [
        {
          '@type': 'Person',
          '@id': `${SITE_URL}/about/#person`,
          name: AUTHOR_NAME,
        },
      ],
      sameAs: 'https://scholar.google.com/citations?user=NM6SfiEAAAAJ&hl=en',
    };

    const breadcrumbEntity = {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Robotics Research', item: `${SITE_URL}/research/` },
        { '@type': 'ListItem', position: 3, name: meta.heading, item: meta.canonical },
      ],
    };

    const video = meta.videoUrl && parseVideoUrl(meta.videoUrl);
    const videoEntities = video ? [getVideoObjectSchema({
      name: `${meta.heading} - Demonstration Video`,
      description: meta.description,
      contentUrl: meta.videoUrl,
      embedUrl: video.embedUrl || meta.videoUrl,
      thumbnailUrl: video.thumbnailUrl || meta.image,
      uploadDate: meta.videoUploadDate || meta.date,
    })] : [];
    return {
      '@context': 'https://schema.org',
      '@graph': [articleEntity, breadcrumbEntity, personEntity, ...videoEntities],
    };
  }

  if (meta.type === 'profile') {
    const profilePageEntity = {
      '@type': 'ProfilePage',
      '@id': `${meta.canonical}#profilepage`,
      url: meta.canonical,
      name: meta.title,
      mainEntity: {
        '@id': `${SITE_URL}/about/#person`,
      },
    };

    return {
      '@context': 'https://schema.org',
      '@graph': [personEntity, profilePageEntity],
    };
  }

  if (meta.type === 'service') {
    const serviceEntity = {
      '@type': 'ProfessionalService',
      '@id': `${SITE_URL}/consulting/#service`,
      url: `${SITE_URL}/consulting/`,
      name: 'Ariel Anders Consulting',
      description: meta.description,
      provider: {
        '@id': `${SITE_URL}/about/#person`,
      },
      areaServed: [
        {
          '@type': 'AdministrativeArea',
          name: 'San Francisco Bay Area',
        },
        {
          '@type': 'Country',
          name: 'United States',
        },
      ],
    };

    const breadcrumbEntity = {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Consulting', item: `${SITE_URL}/consulting/` },
      ],
    };

    return {
      '@context': 'https://schema.org',
      '@graph': [personEntity, serviceEntity, breadcrumbEntity],
    };
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [personEntity],
  };
}

function customizeHtmlForRoute(baseHtml, meta, route, rendered) {
  let customized = baseHtml;

  // 1. Strip ALL existing title, description, canonical, OG, and Twitter tags
  customized = customized.replace(/<title[\s\S]*?<\/title>/gi, '');
  customized = customized.replace(/<meta\b[^>]*\bname="description"[^>]*\/?>/gi, '');
  customized = customized.replace(/<link\b[^>]*\brel="canonical"[^>]*\/?>/gi, '');
  customized = customized.replace(/<meta\b[^>]*\bproperty="og:(?:title|description|url|site_name|type|image)"[^>]*\/?>/gi, '');
  customized = customized.replace(/<meta\b[^>]*\bname="twitter:(?:card|title|description|image)"[^>]*\/?>/gi, '');

  const escapedTitle = escapeHtml(meta.title);
  const escapedDesc = escapeHtml(meta.description);

  // 2. Build explicit, clean head metadata block
  const seoHeadTags = [
    `    <title data-rh="true">${escapedTitle}</title>`,
    `    <meta data-rh="true" name="description" content="${escapedDesc}" />`,
    `    <link data-rh="true" rel="canonical" href="${meta.canonical}" />`,
    `    <!-- Open Graph / Facebook -->`,
    `    <meta data-rh="true" property="og:site_name" content="Ariel Anders Portfolio" />`,
    `    <meta data-rh="true" property="og:title" content="${escapedTitle}" />`,
    `    <meta data-rh="true" property="og:description" content="${escapedDesc}" />`,
    `    <meta data-rh="true" property="og:type" content="${meta.ogType || (route && route.includes('/') ? 'article' : 'website')}" />`,
    `    <meta data-rh="true" property="og:url" content="${meta.canonical}" />`,
    `    <meta data-rh="true" property="og:image" content="${meta.image || DEFAULT_IMAGE}" />`,
    `    <!-- Twitter Card -->`,
    `    <meta data-rh="true" name="twitter:card" content="${meta.twitterCard || 'summary_large_image'}" />`,
    `    <meta data-rh="true" name="twitter:title" content="${escapedTitle}" />`,
    `    <meta data-rh="true" name="twitter:description" content="${escapedDesc}" />`,
    `    <meta data-rh="true" name="twitter:image" content="${meta.image || DEFAULT_IMAGE}" />`,
  ].join('\n');

  // Insert custom head tags right after viewport meta tag or inside <head>
  if (/<meta\s+name="viewport"[\s\S]*?\/?>/i.test(customized)) {
    customized = customized.replace(/<meta\s+name="viewport"[\s\S]*?\/?>/i, (tag) => `${tag}\n${seoHeadTags}`);
  } else {
    customized = customized.replace('</head>', () => `${seoHeadTags}\n  </head>`);
  }

  // Replace Default JSON-LD Schema Fallback
  const jsonLd = generateJsonLdForRoute(meta);
  if (jsonLd) {
    const jsonLdScript = `<script data-rh="true" type="application/ld+json">\n${JSON.stringify(jsonLd, null, 2)}\n    </script>`;
    customized = customized.replace(/<script\s+(?:data-rh="true"\s+)?type="application\/ld\+json">[\s\S]*?<\/script>/, () => jsonLdScript);
  }

  const hoisted = /^(?:<title\b[^>]*>[^<]*<\/title>|<(?:meta|link)\b[^>]*>)*/i.exec(rendered)[0];
  const preloads = [...hoisted.matchAll(/<link\b[^>]*\brel="preload"[^>]*>/gi)].map(([tag]) => tag);
  customized = customized.replace('</head>', () => preloads.join('\n') + '\n</head>');
  const body = rendered.slice(hoisted.length);
  customized = customized.replace('<div id="root"></div>', () => '<div id="root" data-prerendered>' + body + '</div>');

  const internalUrls = [...customized.matchAll(/\bhref="([^"]+)"/gi)].map((match) => match[1]);
  function collectSchemaUrls(value) {
    if (!value || typeof value !== 'object') return;
    for (const entry of Object.values(value)) {
      if (typeof entry === 'string' && /^(?:\/|https?:\/\/)/.test(entry)) internalUrls.push(entry);
      else collectSchemaUrls(entry);
    }
  }
  collectSchemaUrls(jsonLd);
  assertTrailingSlashes(internalUrls, meta.canonical);
  return customized;
}

function assertTrailingSlashes(urls, source) {
  for (const url of urls) {
    if (!/^(?:\/|https?:\/\/)/.test(url)) continue;
    const { origin, pathname } = new URL(url, SITE_URL);
    if (origin === SITE_URL && !pathname.endsWith('/') && !/\.[a-z0-9]+$/i.test(pathname)) {
      throw new Error(`Missing trailing slash in ${source}: ${url}`);
    }
  }
}

function checkSourceLinks(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      checkSourceLinks(file);
    } else if (/\.tsx?$/.test(file)) {
      const text = fs.readFileSync(file, 'utf8');
      const urls = [...text.matchAll(/\b(?:href|to)\s*[:=]\s*\{?["']([^"'\r\n]+)["']/g)].map((match) => match[1]);
      assertTrailingSlashes(urls, file);
    }
  }
}

function checkPublishedIndexes(routes) {
  const canonicals = new Set(routes.map((route) => `${SITE_URL}/${route ? route + '/' : ''}`));
  const sitemap = fs.readFileSync(path.join(DIST_DIR, 'sitemap.xml'), 'utf8');
  const listed = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]));
  if (listed.size !== canonicals.size || [...canonicals].some((url) => !listed.has(url))) {
    throw new Error('Sitemap and indexable SPA routes disagree');
  }
  for (const file of ['llms.txt', 'llms-full.txt']) {
    const text = fs.readFileSync(path.join(DIST_DIR, file), 'utf8');
    for (const [, url] of text.matchAll(/\]\((https:\/\/arii\.github\.io\/(?:research|devai|about|consulting|resume)[^\s)#]*)\)/g)) {
      if (!canonicals.has(url)) throw new Error(`Noncanonical or missing route in ${file}: ${url}`);
    }
  }
}

function generateRedirectStub(baseHtml, targetPath, canonicalUrl) {
  let customized = baseHtml;

  // 1. Strip existing title, description, canonical, OG, and Twitter tags
  customized = customized.replace(/<title[\s\S]*?<\/title>/gi, '');
  customized = customized.replace(/<meta\b[^>]*\bname="description"[^>]*\/?>/gi, '');
  customized = customized.replace(/<link\b[^>]*\brel="canonical"[^>]*\/?>/gi, '');
  customized = customized.replace(/<meta\b[^>]*\bproperty="og:(?:title|description|url|site_name|type|image)"[^>]*\/?>/gi, '');
  customized = customized.replace(/<meta\b[^>]*\bname="twitter:(?:card|title|description|image)"[^>]*\/?>/gi, '');

  const redirectHeadTags = [
    `    <title data-rh="true">Redirecting...</title>`,
    `    <meta http-equiv="refresh" content="0; url=${targetPath}" />`,
    `    <link data-rh="true" rel="canonical" href="${canonicalUrl}" />`,
    `    <meta name="robots" content="noindex, follow" />`,
  ].join('\n');

  if (/<meta\s+name="viewport"[\s\S]*?\/?>/i.test(customized)) {
    customized = customized.replace(/(<meta\s+name="viewport"[\s\S]*?\/?>)/i, `$1\n${redirectHeadTags}`);
  } else {
    customized = customized.replace('</head>', `${redirectHeadTags}\n  </head>`);
  }

  const redirectBody = `<div id="root"><main style="max-width:1100px;margin:2rem auto;padding:1rem;text-align:center;"><h1>Redirecting...</h1><p>If you are not redirected automatically, follow this <a href="${targetPath}">link to ${targetPath}</a>.</p></main></div><script>window.location.replace("${targetPath}");</script>`;
  customized = customized.replace(/<div id="root">[\s\S]*?<\/div>/, redirectBody);

  return customized;
}

export async function generateSpaStubs() {
  checkSourceLinks(path.resolve(__dirname, '../src'));
  const indexHtmlPath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(indexHtmlPath)) {
    console.error(`❌ Error: dist/index.html not found at ${indexHtmlPath}. Run vite build first.`);
    process.exit(1);
  }

  const bundleDir = path.join(DIST_DIR, '.prerender');
  const { renderPage } = await import(pathToFileURL(path.join(bundleDir, 'entry-prerender.js')).href);
  const indexHtmlContent = fs.readFileSync(indexHtmlPath, 'utf-8');

  // 0. Update root dist/index.html with root canonical tag
  const rootMeta = getRouteMetadata('', CONTENT_DIR);
  const customizedRootHtml = customizeHtmlForRoute(indexHtmlContent, rootMeta, '', await renderPage(''));
  fs.writeFileSync(indexHtmlPath, customizedRootHtml, 'utf-8');
  console.log(`✅ Updated root dist/index.html with pre-rendered canonical ${rootMeta.canonical}`);

  // 1. Generate dist/404.html for GitHub Pages fallback with sessionStorage redirect script
  const spa404Script = `<script>
    (function() {
      var path = window.location.pathname + window.location.search + window.location.hash;
      sessionStorage.setItem('ghpages_redirect', path);
    })();
  </script>`;

  let html404Content = indexHtmlContent;
  if (html404Content.includes('<head>')) {
    html404Content = html404Content.replace('<head>', `<head>\n    ${spa404Script}`);
  } else {
    html404Content = spa404Script + html404Content;
  }

  const fallbackPath = path.join(DIST_DIR, '404.html');
  fs.writeFileSync(fallbackPath, html404Content, 'utf-8');
  console.log(`✅ Generated GitHub Pages fallback at ${fallbackPath}`);

  // 2. Core canonical routes to stub (directory/index.html)
  const canonicalRoutes = ['about', 'consulting', 'devai', 'research', 'resume'];
  const devaiSlugs = [];
  const researchSlugs = [];

  // 3. Article routes from src/content/research/
  if (fs.existsSync(CONTENT_DIR)) {
    const files = fs.readdirSync(CONTENT_DIR).filter((f) => f.endsWith('.md'));

    for (const file of files) {
      const slug = file.replace('.md', '');
      const filePath = path.join(CONTENT_DIR, file);
      const content = fs.readFileSync(filePath, 'utf-8');
      const { category = 'DevAI' } = parseFrontmatter(content);
      const isRobotics = getPrimarySection({ slug, category }) === 'research';
      const primarySection = isRobotics ? 'research' : 'devai';

      canonicalRoutes.push(`${primarySection}/${slug}`);
      if (primarySection === 'devai') {
        devaiSlugs.push(slug);
      } else {
        researchSlugs.push(slug);
      }
    }
  }

  // Deduplicate canonical routes
  const uniqueRoutes = Array.from(new Set(canonicalRoutes));
  checkPublishedIndexes(['', ...uniqueRoutes]);

  // 4. Create physical directory index.html stubs (enforces GitHub Pages trailing-slash directory redirects)
  let stubCount = 0;
  for (const route of uniqueRoutes) {
    const meta = getRouteMetadata(route, CONTENT_DIR);
    const customizedContent = customizeHtmlForRoute(indexHtmlContent, meta, route, await renderPage(route));

    const routeDir = path.join(DIST_DIR, route);
    if (!fs.existsSync(routeDir)) {
      fs.mkdirSync(routeDir, { recursive: true });
    }
    // Directory index: /about/ -> 200 OK
    const stubFilePath = path.join(routeDir, 'index.html');
    fs.writeFileSync(stubFilePath, customizedContent, 'utf-8');

    stubCount++;
  }

  // 5. Generate redirect stubs with canonical and meta-refresh tags for alias / double-prefixed paths
  const redirectRoutes = [
    { from: 'portfolio', to: '/devai/', canonical: `${SITE_URL}/devai/` },
    { from: 'projects', to: '/devai/', canonical: `${SITE_URL}/devai/` },
    { from: 'devai/devai', to: '/devai/', canonical: `${SITE_URL}/devai/` },
    { from: 'research/research', to: '/research/', canonical: `${SITE_URL}/research/` },
    { from: 'devai/repo-auditor-ai', to: '/devai/#repo-auditor-ai', canonical: `${SITE_URL}/devai/` },
    { from: 'devai/boomtick-blog', to: '/devai/#boomtick-blog', canonical: `${SITE_URL}/devai/` },
    ...devaiSlugs.map((slug) => ({
      from: `devai/devai/${slug}`,
      to: `/devai/${slug}/`,
      canonical: `${SITE_URL}/devai/${slug}/`,
    })),
    ...researchSlugs.map((slug) => ({
      from: `research/research/${slug}`,
      to: `/research/${slug}/`,
      canonical: `${SITE_URL}/research/${slug}/`,
    })),
    // Articles linked or indexed under the other section.
    ...devaiSlugs.map((slug) => ({
      from: `research/${slug}`,
      to: `/devai/${slug}/`,
      canonical: `${SITE_URL}/devai/${slug}/`,
    })),
    ...researchSlugs.map((slug) => ({
      from: `devai/${slug}`,
      to: `/research/${slug}/`,
      canonical: `${SITE_URL}/research/${slug}/`,
    })),
    // Legacy URLs from earlier versions of the site that Search Console still reports as 404.
    ...LEGACY_REDIRECTS,
  ];

  let redirectCount = 0;
  for (const { from, to, canonical } of redirectRoutes) {
    const redirectContent = generateRedirectStub(indexHtmlContent, to, canonical);
    const redirectFilePath = from.endsWith('.html')
      ? path.join(DIST_DIR, from)
      : path.join(DIST_DIR, from, 'index.html');
    fs.mkdirSync(path.dirname(redirectFilePath), { recursive: true });
    fs.writeFileSync(redirectFilePath, redirectContent, 'utf-8');
    redirectCount++;
  }

  fs.rmSync(bundleDir, { recursive: true });
  console.log(`✅ Generated ${stubCount} React-prerendered pages and ${redirectCount} redirect stubs in dist/`);
}

// Run directly if called as main module
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await generateSpaStubs();
}
