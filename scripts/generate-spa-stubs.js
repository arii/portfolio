import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parse } from 'yaml';
import { getPrimarySection } from '../src/data/researchSections.ts';
import projectSites from '../src/data/project-sites.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DIST_DIR = path.resolve(__dirname, '../dist');
const CONTENT_SOURCES = [
  { dir: path.resolve(__dirname, '../src/content/research'), section: null },
  { dir: path.resolve(__dirname, '../src/content/devai'), section: 'devai' },
];

const SITE_URL = 'https://arii.github.io';
export const LEGACY_REDIRECTS = [
  { from: 'phd', to: '/research/conformant-planning-manipulation/', canonical: `${SITE_URL}/research/conformant-planning-manipulation/` },
  { from: 'projects.html', to: '/research/', canonical: `${SITE_URL}/research/` },
  { from: 'old_sites/2015/projects.html', to: '/research/', canonical: `${SITE_URL}/research/` },
  { from: 'pics.html', to: '/about/', canonical: `${SITE_URL}/about/` },
  { from: 'tech-dancer', to: 'https://boomtick.blog/', canonical: 'https://boomtick.blog/' },
  { from: 'tech-dancer/blog', to: 'https://boomtick.blog/blog', canonical: 'https://boomtick.blog/blog' },
];

function customizeHtmlForRoute(baseHtml, canonical, rendered) {
  let customized = baseHtml;

  // 1. Strip ALL existing title, description, canonical, OG, and Twitter tags
  customized = customized.replace(/<title[\s\S]*?<\/title>/gi, '');
  customized = customized.replace(/<meta\b[^>]*\bname="description"[^>]*\/?>/gi, '');
  customized = customized.replace(/<link\b[^>]*\brel="canonical"[^>]*\/?>/gi, '');
  customized = customized.replace(/<meta\b[^>]*\bproperty="og:(?:title|description|url|site_name|type|image)"[^>]*\/?>/gi, '');
  customized = customized.replace(/<meta\b[^>]*\bname="twitter:(?:card|title|description|image)"[^>]*\/?>/gi, '');

  const metadataTag = /<title\b[^>]*>[^<]*<\/title>|<(?:meta|link)\b[^>]*>/iy;
  let metadataEnd = 0;
  while (metadataTag.test(rendered)) metadataEnd = metadataTag.lastIndex;
  const hoisted = rendered.slice(0, metadataEnd);
  if (!hoisted.includes('<title') || !hoisted.includes('name="description"') || !hoisted.includes('rel="canonical"')) {
    throw new Error(`Missing prerendered head metadata for ${canonical}`);
  }
  customized = customized.replace('</head>', () => `${hoisted}\n</head>`);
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
  const schemas = customized.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g);
  for (const [, schema] of schemas) collectSchemaUrls(JSON.parse(schema));
  assertTrailingSlashes(internalUrls, canonical);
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
  const expected = new Set([...canonicals, ...Object.keys(projectSites).map((route) => SITE_URL + route)]);
  if (listed.size !== expected.size || [...expected].some((url) => !listed.has(url))) {
    throw new Error('Sitemap and indexable portfolio/project routes disagree');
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
  const rootCanonical = SITE_URL + '/';
  const customizedRootHtml = customizeHtmlForRoute(indexHtmlContent, rootCanonical, await renderPage(''));
  fs.writeFileSync(indexHtmlPath, customizedRootHtml, 'utf-8');
  console.log(`✅ Updated root dist/index.html with pre-rendered canonical ${rootCanonical}`);

  // 1. Generate dist/404.html for GitHub Pages fallback with sessionStorage redirect script
  const spa404Script = `<script>
    (function() {
      var path = window.location.pathname + window.location.search + window.location.hash;
      sessionStorage.setItem('ghpages_redirect', path);
    })();
  </script>`;

  let html404Content = indexHtmlContent;
  if (html404Content.includes('<head>')) {
    html404Content = html404Content.replace('<head>', `<head>\n    <meta data-rh="true" name="robots" content="noindex" />\n    ${spa404Script}`);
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

  // 3. Article routes from content directories.
  for (const { dir, section } of CONTENT_SOURCES) {
    if (!fs.existsSync(dir)) continue;
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.md'));

    for (const file of files) {
      const slug = file.replace('.md', '');
      const filePath = path.join(dir, file);
      const content = fs.readFileSync(filePath, 'utf-8');
      const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(content)?.[1];
      const { category = 'DevAI' } = frontmatter ? (parse(frontmatter) ?? {}) : {};
      const primarySection = section ?? getPrimarySection({ slug, category });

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
    const customizedContent = customizeHtmlForRoute(indexHtmlContent, `${SITE_URL}/${route}/`, await renderPage(route));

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
