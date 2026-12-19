import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import { getPrimarySection } from '../src/data/researchSections.ts';
import projectSites from '../src/data/project-sites.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SITE_URL = 'https://arii.github.io';
const PUBLIC_DIR = path.resolve(__dirname, '../public');
const CONTENT_SOURCES = [
  { dir: path.resolve(__dirname, '../src/content/research'), section: null },
  { dir: path.resolve(__dirname, '../src/content/devai'), section: 'devai' },
];
function getLastMod(files, fallbackDate) {
  const gitDate = execFileSync('git', ['log', '-1', '--format=%cs', '--', ...files], {
    encoding: 'utf-8',
    cwd: path.resolve(__dirname, '..'),
  }).trim();
  const date = gitDate || fallbackDate;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? '')) {
    throw new Error(`Missing lastmod source: ${files.join(', ')}`);
  }
  return date;
}

function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]+?)\r?\n---/);
  return match ? (parse(match[1]) ?? {}) : {};
}

function escapeXml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function extractMarkdownImages(content) {
  const images = new Set();
  // Regex to match markdown images: ![alt](url)
  const imageRegex = /!\[([^\]]*)\]\(([^)]+)\)/g;
  let match;

  while ((match = imageRegex.exec(content)) !== null) {
    const rawUrl = match[2] || '';

    // Remove hash modifiers from url
    const cleanPath = rawUrl.split('#')[0].trim();
    if (!cleanPath || /\.(?:webm|mp4)$/i.test(cleanPath)) continue;

    // Normalize absolute asset URL
    const loc = cleanPath.startsWith('http')
      ? cleanPath
      : `${SITE_URL}${cleanPath.startsWith('/') ? '' : '/'}${cleanPath}`;

    images.add(loc);
  }
  return [...images];
}

export function generateSitemap() {
  const entries = [];

  // Core Hero Portrait image entry
  const heroPortrait = `${SITE_URL}/assets/roboticist.jpg`;

  // Core Canonical Pages with dynamic lastmod based on source files
  const corePages = [
    { path: '/', file: path.resolve(__dirname, '../src/pages/Home.tsx') },
    { path: '/consulting/', file: path.resolve(__dirname, '../src/pages/Consulting.tsx') },
    { path: '/devai/', file: path.resolve(__dirname, '../src/pages/DevAIListPage.tsx') },
    { path: '/research/', file: path.resolve(__dirname, '../src/pages/ResearchListPage.tsx') },
    { path: '/about/', file: path.resolve(__dirname, '../src/pages/About.tsx') },
    { path: '/resume/', file: path.resolve(__dirname, '../src/pages/Resume.tsx') },
  ];

  for (const page of corePages) {
    const url = `${SITE_URL}${page.path.startsWith('/') ? '' : '/'}${page.path}`;
    const images = (page.path === '/' || page.path === '/about/' || page.path === '/about') ? [heroPortrait] : [];
    const lastmod = getLastMod([page.file]);
    entries.push({
      url,
      lastmod,
      images,
    });
  }

  for (const [route, lastmod] of Object.entries(projectSites)) {
    entries.push({ url: SITE_URL + route, lastmod, images: [] });
  }

  // Articles from content directories.
  for (const { dir, section } of CONTENT_SOURCES) {
    if (!fs.existsSync(dir)) continue;
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.md'));

    for (const file of files) {
      const slug = file.replace('.md', '');
      const filePath = path.join(dir, file);
      const content = fs.readFileSync(filePath, 'utf-8');
      const { date, category = 'DevAI' } = parseFrontmatter(content);
      const lastmod = getLastMod([filePath], date);
      const primarySection = section ?? getPrimarySection({ slug, category });

      const images = extractMarkdownImages(content);

      entries.push({
        url: `${SITE_URL}/${primarySection}/${slug}/`,
        lastmod,
        images,
      });
    }
  }

  // Deduplicate entries by URL
  const uniqueMap = new Map();
  for (const entry of entries) {
    if (!uniqueMap.has(entry.url)) {
      uniqueMap.set(entry.url, entry);
    } else {
      // Merge images if duplicate route
      const existing = uniqueMap.get(entry.url);
      existing.images = [...existing.images, ...entry.images];
    }
  }
  const uniqueEntries = Array.from(uniqueMap.values());

  const xmlContent = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${uniqueEntries
  .map((e) => {
    let xml = `  <url>\n    <loc>${e.url}</loc>\n    <lastmod>${e.lastmod}</lastmod>`;
    if (e.images && e.images.length > 0) {
      for (const img of e.images) {
        xml += `\n    <image:image>
      <image:loc>${escapeXml(img)}</image:loc>
    </image:image>`;
      }
    }
    xml += `\n  </url>`;
    return xml;
  })
  .join('\n')}
</urlset>
`;

  if (!fs.existsSync(PUBLIC_DIR)) {
    fs.mkdirSync(PUBLIC_DIR, { recursive: true });
  }

  const outputPath = path.join(PUBLIC_DIR, 'sitemap.xml');
  fs.writeFileSync(outputPath, xmlContent, 'utf-8');
  console.log(`✅ Generated clean image sitemap.xml with ${uniqueEntries.length} canonical routes at ${outputPath}`);
}

// Run directly if called as main module
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  generateSitemap();
}
