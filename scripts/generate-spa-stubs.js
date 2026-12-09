import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import { getPrimarySection } from '../src/data/researchSections.ts';

import { resumeData } from '../src/data/resume/index.ts';
import { profileData } from '../src/data/aboutData.ts';
import { heroContent, PHILOSOPHY_TENETS, FEATURE_CALLOUTS } from '../src/data/home.ts';
import { NAV_ITEMS } from '../src/data/navigation.ts';
import { DEVAI_FLAGSHIPS } from '../src/data/devai-projects.ts';
import { RESEARCH_AUTONOMOUS, RESEARCH_THESIS } from '../src/data/research-papers.ts';
import { getVideoObjectSchema } from '../src/utils/schema.ts';
import { parseVideoUrl } from '../src/utils/video.ts';
import { CONSULTING_INTRO, CONSULTING_CREDENTIALS, CONSULTING_SERVICES, ENGAGEMENT_FORMATS, CONSULTING_FAQS, CONSULTING_SELECTED_WORK, SCHEDULING_URL } from '../src/data/consulting.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DIST_DIR = path.resolve(__dirname, '../dist');
const CONTENT_DIR = path.resolve(__dirname, '../src/content/research');

const SITE_URL = 'https://arii.github.io';
const AUTHOR_NAME = 'Ariel Anders, PhD';
const DEFAULT_IMAGE = `${SITE_URL}/assets/roboticist.jpg`;
const DEVAI_DEFAULT_IMAGE = `${SITE_URL}/assets/research/boomtick-devai-tools/boomtick-arch.webp`;

// Image-bearing product cards are the primary presentation on /devai/; the
// text-only deep-dive articles they represent are not listed separately.
const IMAGE_PRODUCT_IDS = ['boomtick', 'sf-promises', 'wcs-navigator', 'hrm-flagship', 'repo-auditor-ai'];
const DUPLICATED_ARTICLE_SLUGS = ['sf-promises', 'hrm-architecture', 'gitops-pr-reviewer', 'ai-experiments'];

function getDevAiCardImage(tool) {
  if (tool.id === 'hrm-flagship') return '/assets/research/hrm-flagship.webp';
  if (tool.id === 'repo-auditor-ai') return '/assets/research/repo-auditor-ai.webp';
  return tool.image || null;
}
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

function markdownToHtml(md) {
  if (!md) return '';

  // 1. Strip frontmatter if present
  let text = md.replace(/^---\r?\n[\s\S]+?\r?\n---\r?\n?/, '');

  // 2. Extract code blocks and store them to avoid formatting inside code
  const codeBlocks = [];
  text = text.replace(/```(\w*)\r?\n([\s\S]*?)```/g, (match, lang, code) => {
    const escapedCode = escapeHtml(code.trim());
    const placeholder = `__CODE_BLOCK_${codeBlocks.length}__`;
    codeBlocks.push(`<pre><code class="language-${lang || 'text'}">${escapedCode}</code></pre>`);
    return placeholder;
  });

  // 3. Process line-by-line
  const lines = text.split(/\r?\n/);
  const htmlOutput = [];
  let inList = false;
  let listType = null; // 'ul' or 'ol'
  let inBlockquote = false;
  let blockquoteLines = [];

  function flushList() {
    if (inList) {
      htmlOutput.push(`</${listType}>`);
      inList = false;
      listType = null;
    }
  }

  function flushBlockquote() {
    if (inBlockquote) {
      const bqContent = blockquoteLines.map((l) => formatInline(l)).join('<br />');
      htmlOutput.push(`<blockquote><p>${bqContent}</p></blockquote>`);
      inBlockquote = false;
      blockquoteLines = [];
    }
  }

  function formatInline(str) {
    if (!str) return '';
    let result = str;

    // 1. Extract inline code blocks first to prevent formatting inside code
    const inlineCodes = [];
    result = result.replace(/`([^`]+)`/g, (m, code) => {
      const placeholder = `__INLINE_CODE_${inlineCodes.length}__`;
      inlineCodes.push(`<code>${escapeHtml(code)}</code>`);
      return placeholder;
    });

    // 2. Images: ![alt](url) -> <figure><picture><source srcset="url.webp" type="image/webp" /><img src="url" alt="alt" loading="lazy" decoding="async" /></picture><figcaption>alt</figcaption></figure>
    result = result.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (m, alt, url) => {
      const cleanUrl = url.split('#')[0].trim();
      const cleanAlt = escapeHtml(alt.replace(/^Figure:\s*/i, ''));
      if (isVideoUrl(cleanUrl)) {
        return `<figure><video src="${escapeHtml(cleanUrl)}" controls muted playsinline preload="metadata" aria-label="${cleanAlt}"></video><figcaption>${cleanAlt}</figcaption></figure>`;
      }
      const isWebpCandidate = /\.(png|jpe?g|gif)$/i.test(cleanUrl);
      const isAlreadyWebp = /\.webp$/i.test(cleanUrl);
      const webpUrl = isWebpCandidate ? cleanUrl.replace(/\.(png|jpe?g|gif)$/i, '.webp') : (isAlreadyWebp ? cleanUrl : null);

      const imgTag = `<img src="${escapeHtml(cleanUrl)}" alt="${cleanAlt}" loading="lazy" decoding="async" />`;
      const pictureTag = webpUrl
        ? `<picture><source srcset="${escapeHtml(webpUrl)}" type="image/webp" />${imgTag}</picture>`
        : imgTag;

      return `<figure>${pictureTag}<figcaption>${cleanAlt}</figcaption></figure>`;
    });

    // 3. Links: [text](url)
    result = result.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (m, txt, url) => {
      return `<a href="${escapeHtml(url)}">${txt}</a>`;
    });

    // 4. Bold: **text** or __text__
    result = result.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    result = result.replace(/(^|\s)__([^_]+)__(\s|$)/g, '$1<strong>$2</strong>$3');

    // 5. Italics: *text* or _text_
    result = result.replace(/(^|\s)_([^_]+)_(\s|$)/g, '$1<em>$2</em>$3');
    result = result.replace(/\*([^*]+)\*/g, '<em>$1</em>');

    // 6. Restore inline code
    for (let idx = 0; idx < inlineCodes.length; idx++) {
      result = result.replace(`__INLINE_CODE_${idx}__`, inlineCodes[idx]);
    }

    return result;
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // Check code block placeholder
    if (line.startsWith('__CODE_BLOCK_')) {
      flushList();
      flushBlockquote();
      htmlOutput.push(line);
      continue;
    }

    // Empty line
    if (!line) {
      flushList();
      flushBlockquote();
      continue;
    }

    // Blockquote
    if (line.startsWith('>')) {
      flushList();
      inBlockquote = true;
      blockquoteLines.push(line.replace(/^>\s*/, ''));
      continue;
    } else {
      flushBlockquote();
    }

    // Headings
    if (line.startsWith('#')) {
      flushList();
      const levelMatch = line.match(/^(#{1,6})\s+(.*)$/);
      if (levelMatch) {
        const level = levelMatch[1].length;
        const hText = formatInline(levelMatch[2]);
        htmlOutput.push(`<h${level}>${hText}</h${level}>`);
        continue;
      }
    }

    // Horizontal Rule
    if (/^---+$|^\*\*\*+$|^___+$/.test(line)) {
      flushList();
      htmlOutput.push('<hr />');
      continue;
    }

    // Unordered List (- or *)
    const ulMatch = line.match(/^[-*]\s+(.*)$/);
    if (ulMatch) {
      if (!inList || listType !== 'ul') {
        flushList();
        inList = true;
        listType = 'ul';
        htmlOutput.push('<ul>');
      }
      htmlOutput.push(`<li>${formatInline(ulMatch[1])}</li>`);
      continue;
    }

    // Ordered List (1., 2.)
    const olMatch = line.match(/^\d+\.\s+(.*)$/);
    if (olMatch) {
      if (!inList || listType !== 'ol') {
        flushList();
        inList = true;
        listType = 'ol';
        htmlOutput.push('<ol>');
      }
      htmlOutput.push(`<li>${formatInline(olMatch[1])}</li>`);
      continue;
    }

    // Standard paragraph line
    flushList();
    htmlOutput.push(`<p>${formatInline(line)}</p>`);
  }

  flushList();
  flushBlockquote();

  let htmlStr = htmlOutput.join('\n');

  // Restore code blocks
  for (let idx = 0; idx < codeBlocks.length; idx++) {
    htmlStr = htmlStr.replace(`__CODE_BLOCK_${idx}__`, codeBlocks[idx]);
  }

  return htmlStr;
}

function renderResumeHtml() {
  const { name, title, summary, experience, education, publications, skills, projects, honors, teaching } = resumeData;

  let html = `<main style="max-width:1100px;margin:0 auto;padding:2rem 1rem;">`;
  html += `<header><h1>${escapeHtml(name)}</h1><p><strong>${escapeHtml(title)}</strong></p><p>${escapeHtml(summary)}</p></header>`;

  // Employment History
  html += `<section><h2>Employment History</h2>`;
  for (const job of experience) {
    html += `<article><h3>${escapeHtml(job.title)} — ${escapeHtml(job.company)}</h3>`;
    html += `<p><em>${escapeHtml(job.period)}</em>${job.link ? ` | <a href="${escapeHtml(job.link)}">${escapeHtml(job.company)}</a>` : ''}</p>`;
    if (job.description) {
      html += `<p>${escapeHtml(job.description)}</p>`;
    }
    if (job.points && job.points.length > 0) {
      html += `<ul>${job.points.map((p) => `<li>${escapeHtml(p)}</li>`).join('')}</ul>`;
    }
    if (job.subRoles && job.subRoles.length > 0) {
      for (const sub of job.subRoles) {
        html += `<div><h4>${escapeHtml(sub.title)} (<em>${escapeHtml(sub.period)}</em>)</h4>`;
        if (sub.points && sub.points.length > 0) {
          html += `<ul>${sub.points.map((p) => `<li>${escapeHtml(p)}</li>`).join('')}</ul>`;
        }
        html += `</div>`;
      }
    }
    html += `</article>`;
  }
  html += `</section>`;

  // Education
  html += `<section><h2>Education</h2>`;
  for (const edu of education) {
    html += `<article><h3>${escapeHtml(edu.degree)}</h3>`;
    html += `<p><strong>${escapeHtml(edu.institution)}</strong> | <em>${escapeHtml(edu.period)}</em></p>`;
    if (edu.details) html += `<p>${escapeHtml(edu.details)}</p>`;
    if (edu.researchFocus) html += `<p>${escapeHtml(edu.researchFocus)}</p>`;
    html += `</article>`;
  }
  html += `</section>`;

  // Publications
  html += `<section><h2>Publications</h2><ul>`;
  for (const pub of publications) {
    html += `<li><strong>${escapeHtml(pub.title)}</strong> (${escapeHtml(pub.year)})<br />${escapeHtml(pub.authors.join(', '))}<br /><em>${escapeHtml(pub.venue)}</em>${pub.link ? `<br /><a href="${escapeHtml(pub.link)}">Publication Link</a>` : ''}</li>`;
  }
  html += `</ul></section>`;

  // Skills
  html += `<section><h2>Skills</h2>`;
  for (const group of skills) {
    html += `<p><strong>${escapeHtml(group.category)}:</strong> ${group.skills.map((s) => escapeHtml(s)).join(', ')}</p>`;
  }
  html += `</section>`;

  // Key Projects
  html += `<section><h2>Selected Projects</h2>`;
  for (const proj of projects) {
    html += `<article><h3>${escapeHtml(proj.title)}</h3>`;
    html += `<p>${escapeHtml(proj.description)}</p>`;
    html += `<p><strong>Impact:</strong> ${escapeHtml(proj.metric)} | <strong>Tech Stack:</strong> ${proj.techStack.map((s) => escapeHtml(s)).join(', ')}</p>`;
    html += `</article>`;
  }
  html += `</section>`;

  // Honors & Awards
  html += `<section><h2>Honors & Awards</h2><ul>`;
  for (const honor of honors) {
    html += `<li><strong>${escapeHtml(honor.title)}</strong> (${escapeHtml(honor.year)}) — ${escapeHtml(honor.organization)}${honor.details ? `: ${escapeHtml(honor.details)}` : ''}</li>`;
  }
  html += `</ul></section>`;

  // Teaching Experience
  html += `<section><h2>Teaching Experience</h2>`;
  for (const t of teaching) {
    html += `<article><h3>${escapeHtml(t.title)}</h3><p><em>${escapeHtml(t.period)}</em></p><p>${escapeHtml(t.details)}</p></article>`;
  }
  html += `</section>`;

  html += `</main>`;
  return html;
}

function renderAboutHtml() {
  const { name, role, availability, highlights, faqs } = profileData;

  let html = `<main style="max-width:1100px;margin:0 auto;padding:2rem 1rem;">`;
  html += `<header><h1>About ${escapeHtml(name)}</h1><p><strong>${escapeHtml(role)}</strong></p></header>`;

  html += `<section><h2>Executive Biography</h2>`;
  html += `<p>I am an MIT CSAIL roboticist whose work focuses on building reliable autonomous systems. My research focused on learning physics-based models for planning under uncertainty. I bring deep experience across research and industry, from robot manipulation to social navigation in dynamic indoor environments and autonomous driving.</p>`;
  html += `<p>Over the past year, I’ve built stateful, multi-agent workflows for software development, using AI to engineer feature-rich applications while maintaining code quality and architectural standards, bringing robotics-grade reliability to DevAI.</p>`;
  html += `<p>Outside of robotics and AI, you’ll usually find me on the dance floor or exploring San Francisco. I am an active West Coast Swing dancer traveling for regional events — plus improv comedy jams, high-intensity workouts, and chess. I built boomtick.blog from that community: West Coast Swing guides, gear recommendations, and automated publishing workflows.</p>`;
  html += `</section>`;

  html += `<section><h2>Key Details &amp; Availability</h2>`;
  html += `<p><strong>Location:</strong> San Francisco, CA</p>`;
  html += `<p><strong>Education:</strong> MIT EECS PhD 2019 · SM 2014</p>`;
  html += `<p><strong>Availability:</strong> ${escapeHtml(availability)}</p>`;
  html += `</section>`;

  html += `<section><h2>Career Timeline Highlights</h2>`;
  for (const h of highlights) {
    html += `<article><h3>${escapeHtml(h.title)} (${escapeHtml(h.period)})</h3><p>${escapeHtml(h.detail)}</p></article>`;
  }
  html += `</section>`;

  html += `<section><h2>Frequently Asked Questions</h2>`;
  for (const faq of faqs) {
    html += `<article><h3>${escapeHtml(faq.question)}</h3><p>${escapeHtml(faq.answer)}</p></article>`;
  }
  html += `</section>`;

  html += `</main>`;
  return html;
}

function getArticleList(contentDir, targetCategory) {
  const articles = [];
  if (!fs.existsSync(contentDir)) return articles;

  const files = fs.readdirSync(contentDir).filter((f) => f.endsWith('.md'));
  for (const file of files) {
    const slug = file.replace('.md', '');
    const fullPath = path.join(contentDir, file);
    const content = fs.readFileSync(fullPath, 'utf-8');
    const { title, excerpt, date, category, tags } = parseFrontmatter(content);
    if (!title) continue;
    const isRobotics = getPrimarySection({ slug, category }) === 'research';
    const primarySection = isRobotics ? 'research' : 'devai';

    if ((targetCategory === 'devai' && !isRobotics) || (targetCategory === 'research' && isRobotics)) {
      articles.push({ slug, title, excerpt, date, category, tags, primarySection });
    }
  }

  return articles.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

function renderHomeHtml() {
  let html = `<main style="max-width:1100px;margin:0 auto;padding:2rem 1rem;">`;
  html += `<header><h1>${escapeHtml(heroContent.name)}</h1><p><strong>${escapeHtml(heroContent.title)}</strong></p>`;
  for (const p of heroContent.bioParagraphs) {
    html += `<p>${escapeHtml(p)}</p>`;
  }
  const homeNavLinks = NAV_ITEMS.filter((item) => item.path !== '/')
    .map((item) => `<a href="${item.path}">${escapeHtml(item.stubLabel || item.name)}</a>`)
    .join(' | ');
  html += `<nav>${homeNavLinks}</nav></header>`;

  html += `<section><h2>Core Capabilities &amp; Focus</h2><ul>`;
  for (const callout of FEATURE_CALLOUTS) {
    html += `<li><strong>${escapeHtml(callout.title)}:</strong> ${escapeHtml(callout.description)}</li>`;
  }
  html += `</ul></section>`;

  html += `<section><h2>Engineering Philosophy</h2>`;
  for (const tenet of PHILOSOPHY_TENETS) {
    html += `<article><h3>${escapeHtml(tenet.title)}</h3><p>${escapeHtml(tenet.description)}</p></article>`;
  }
  html += `</section></main>`;
  return html;
}

function renderDevAiHtml(contentDir) {
  const articles = getArticleList(contentDir, 'devai')
    .filter((article) => !DUPLICATED_ARTICLE_SLUGS.includes(article.slug));

  let html = `<main style="max-width:1100px;margin:0 auto;padding:2rem 1rem;">`;
  html += `<header><h1>DevAI &amp; Software Systems</h1><p>System architectures, agentic CI/CD pipelines, autonomous developer tooling, and shipped production applications.</p></header>`;

  html += `<section><h2>Products built with DevAI</h2>`;
  const imageProducts = DEVAI_FLAGSHIPS.filter((tool) => IMAGE_PRODUCT_IDS.includes(tool.id));
  for (const tool of imageProducts) {
    const targetUrl = tool.externalUrl || tool.canonicalPath || `/devai/#${tool.id}`;
    const image = getDevAiCardImage(tool);
    html += `<article><h3><a href="${escapeHtml(targetUrl)}">${escapeHtml(tool.title)}</a></h3>`;
    if (image) {
      html += `<img src="${escapeHtml(image)}" alt="${escapeHtml(tool.imageAlt || tool.title)}" loading="lazy">`;
    }
    html += `<p>${escapeHtml(tool.shortDescription || tool.description)}</p>`;
    html += `</article>`;
  }
  html += `</section>`;

  html += `<section><h2>Engineering Deep-Dives</h2>`;
  for (const article of articles) {
    html += `<article><h3><a href="/devai/${article.slug}/">${escapeHtml(article.title)}</a></h3>`;
    html += `<p><em>${escapeHtml(article.date)}</em>${article.tags.length > 0 ? ` | Tags: ${escapeHtml(article.tags.join(', '))}` : ''}</p>`;
    html += `<p>${escapeHtml(article.excerpt)}</p>`;
    html += `</article>`;
  }
  html += `</section></main>`;
  return html;
}

function renderResearchHtml(contentDir) {
  const articles = getArticleList(contentDir, 'research');

  let html = `<main style="max-width:1100px;margin:0 auto;padding:2rem 1rem;">`;
  html += `<header><h1>Robotics &amp; Algorithmic Research</h1><p>Planning under uncertainty, conformant belief-state manipulation, multi-robot coordination, and hardware automation systems.</p></header>`;

  html += `<section><h2>Graduate Theses</h2>`;
  for (const thesis of RESEARCH_THESIS) {
    const targetUrl = thesis.canonicalPath || thesis.externalUrl || `/research/#${thesis.id}`;
    const isExternal = !thesis.canonicalPath && thesis.externalUrl;
    const linkAttrs = isExternal ? ' rel="noopener noreferrer" target="_blank"' : '';
    html += `<article><h3><a href="${escapeHtml(targetUrl)}"${linkAttrs}>${escapeHtml(thesis.title)}</a></h3>`;
    html += `<p><strong>${escapeHtml(thesis.category)}</strong></p>`;
    html += `<p>${escapeHtml(thesis.description)}</p>`;
    html += `</article>`;
  }
  html += `</section>`;

  html += `<section><h2>Robotics and Academic Projects</h2>`;
  for (const tool of RESEARCH_AUTONOMOUS) {
    const targetUrl = tool.canonicalPath || tool.externalUrl || `/research/#${tool.id}`;
    const isExternal = !tool.canonicalPath && tool.externalUrl;
    const linkAttrs = isExternal ? ' rel="noopener noreferrer" target="_blank"' : '';
    html += `<article><h3><a href="${escapeHtml(targetUrl)}"${linkAttrs}>${escapeHtml(tool.title)}</a></h3>`;
    html += `<p><strong>${escapeHtml(tool.category)}</strong>${tool.metrics ? ` | <em>${escapeHtml(tool.metrics)}</em>` : ''}</p>`;
    html += `<p>${escapeHtml(tool.description)}</p>`;
    html += `</article>`;
  }
  html += `</section>`;

  html += `<section><h2>Research Deep Dives &amp; Reports</h2>`;
  for (const article of articles) {
    html += `<article><h3><a href="/research/${article.slug}/">${escapeHtml(article.title)}</a></h3>`;
    html += `<p><em>${escapeHtml(article.date)}</em>${article.tags.length > 0 ? ` | Tags: ${escapeHtml(article.tags.join(', '))}` : ''}</p>`;
    html += `<p>${escapeHtml(article.excerpt)}</p>`;
    html += `</article>`;
  }
  html += `</section></main>`;
  return html;
}

function renderArticleHtml(slug, contentDir) {
  const mdPath = path.join(contentDir, `${slug}.md`);
  if (!fs.existsSync(mdPath)) return '';

  const rawContent = fs.readFileSync(mdPath, 'utf-8');
  const match = rawContent.match(/^---\r?\n([\s\S]+?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) return `<main style="max-width:1100px;margin:0 auto;padding:2rem 1rem;">${markdownToHtml(rawContent)}</main>`;

  const body = match[2];
  const { title, author, date, category, excerpt, tags } = parseFrontmatter(rawContent);

  let html = `<main style="max-width:1100px;margin:0 auto;padding:2rem 1rem;">`;
  html += `<header><h1>${escapeHtml(title)}</h1>`;
  html += `<p><strong>Author:</strong> ${escapeHtml(author)} | <strong>Date:</strong> ${escapeHtml(date)} | <strong>Category:</strong> ${escapeHtml(category)}</p>`;
  if (tags.length > 0) {
    html += `<p><strong>Tags:</strong> ${escapeHtml(tags.join(', '))}</p>`;
  }
  if (excerpt) {
    html += `<p><em>${escapeHtml(excerpt)}</em></p>`;
  }
  html += `</header><hr />`;

  html += `<article>${markdownToHtml(body)}</article>`;
  html += `</main>`;
  return html;
}

function renderConsultingHtml(meta) {
  const cards = (items) => items.map(({ title, description }) =>
    `<article><h3>${escapeHtml(title)}</h3><p>${escapeHtml(description)}</p></article>`).join('');
  return `<main>
    <header><p>Ariel Anders Consulting</p><h1>${escapeHtml(meta.heading)}</h1>
      <p>${escapeHtml(CONSULTING_INTRO)}</p>
      <a href="${SCHEDULING_URL}">Book a call</a>
      <a href="mailto:anders.ariel@gmail.com?subject=Robotics%20consulting%20inquiry">Start with an email</a>
      <a href="https://www.linkedin.com/in/ariel-anders/">Connect on LinkedIn</a>
    </header>
    <section aria-label="Credentials"><ul>${CONSULTING_CREDENTIALS.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul></section>
    <section><h2>What I help with</h2><p>Six ways to use a decade of robotics, from MIT CSAIL research to Waymo planning to production forklifts, without hiring one.</p>${cards(CONSULTING_SERVICES)}</section>
    <section><h2>How engagements work</h2>${cards(ENGAGEMENT_FORMATS)}</section>
    <section><h2>Selected work</h2>${CONSULTING_SELECTED_WORK.map(({ title, description, href, linkLabel }) =>
      `<article><h3>${escapeHtml(title)}</h3><p>${escapeHtml(description)}</p><a href="${escapeHtml(href)}">${escapeHtml(linkLabel)}</a></article>`).join('')}</section>
    <section><h2>Recent Robotics Build</h2><p><a href="https://arii.github.io/feels/">Feels (arii.github.io/feels)</a>: Built a physical robotic arm proprioception and haptic classification pipeline (Viam, Python, MongoDB) that swirls containers and classifies contents from joint-torque signals.</p></section>
    <section><h2>Frequently asked questions</h2>${CONSULTING_FAQS.map(({ question, answer }) =>
      `<details><summary>${escapeHtml(question)}</summary><p>${escapeHtml(answer)}</p></details>`).join('')}</section>
    <section id="contact"><h2>Have a robot that works in the lab but not in the building?</h2>
      <p>Tell me what it does, where it fails, and what you have tried. I will tell you honestly whether I can help, and what it would take.</p>
      <a href="${SCHEDULING_URL}">Book a call</a>
      <a href="mailto:anders.ariel@gmail.com?subject=Robotics%20consulting%20inquiry">Or send an email</a>
    </section>
  </main>`;
}

function getPrerenderedBody(route, meta, contentDir) {
  const safeRoute = route || '';
  if (!safeRoute) {
    return `<div id="root">${renderHomeHtml()}</div>`;
  }
  if (safeRoute === 'resume') {
    return `<div id="root">${renderResumeHtml()}</div>`;
  }
  if (safeRoute === 'consulting') {
    return `<div id="root">${renderConsultingHtml(meta)}</div>`;
  }
  if (safeRoute === 'about') {
    return `<div id="root">${renderAboutHtml()}</div>`;
  }
  if (safeRoute === 'devai') {
    return `<div id="root">${renderDevAiHtml(contentDir)}</div>`;
  }
  if (safeRoute === 'research') {
    return `<div id="root">${renderResearchHtml(contentDir)}</div>`;
  }
  if (safeRoute.startsWith('devai/') || safeRoute.startsWith('research/')) {
    const slug = safeRoute.split('/')[1];
    const articleBody = renderArticleHtml(slug, contentDir);
    if (articleBody) {
      return `<div id="root">${articleBody}</div>`;
    }
  }

  return `<div id="root"><main style="max-width:1100px;margin:0 auto;padding:2rem 1rem;"><h1>${escapeHtml(meta.heading)}</h1><p>${escapeHtml(meta.bodyText)}</p></main></div>`;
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
      url: tool.canonicalPath ? `${SITE_URL}${tool.canonicalPath}` : `${SITE_URL}/devai/`,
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

function customizeHtmlForRoute(baseHtml, meta, route = '', contentDir) {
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

  // Inject Pre-rendered Semantic HTML into root for non-JS crawlers
  const prerenderedBody = getPrerenderedBody(route, meta, contentDir);
  customized = customized.replace(/<div id="root">[\s\S]*?<\/div>/, () => prerenderedBody);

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

export function generateSpaStubs() {
  checkSourceLinks(path.resolve(__dirname, '../src'));
  const indexHtmlPath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(indexHtmlPath)) {
    console.error(`❌ Error: dist/index.html not found at ${indexHtmlPath}. Run vite build first.`);
    process.exit(1);
  }

  const indexHtmlContent = fs.readFileSync(indexHtmlPath, 'utf-8');

  // 0. Update root dist/index.html with root canonical tag
  const rootMeta = getRouteMetadata('', CONTENT_DIR);
  const customizedRootHtml = customizeHtmlForRoute(indexHtmlContent, rootMeta);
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
    const customizedContent = customizeHtmlForRoute(indexHtmlContent, meta, route, CONTENT_DIR);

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

  console.log(`✅ Generated ${stubCount} SPA directory stubs and ${redirectCount} redirect stubs in dist/`);
}

// Run directly if called as main module
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  generateSpaStubs();
}
