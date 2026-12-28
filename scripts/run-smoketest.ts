import { chromium, type Browser, type Page } from '@playwright/test';
import assert from 'node:assert/strict';
import { spawn, type ChildProcess } from 'child_process';
import { createInterface } from 'node:readline';
import { stripVTControlCharacters } from 'node:util';
import path from 'path';
import fs from 'fs';
import { parse } from 'yaml';
import { getPrimarySection } from '../src/data/researchSections';
import projectSites from '../src/data/project-sites.json';
import { checkFirstPaint } from './check-first-paint';

type Preview = {
  child: ChildProcess;
  ready: Promise<void>;
};

export function startPreview(cwd: string, port: number): Preview {
  const child = spawn('pnpm', ['exec', 'vite', 'preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort'], {
    cwd,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: {
      ...process.env,
      VITE_BASE_PATH: '/'
    },
    detached: true
  });

  child.stdout?.on('data', data => process.stdout.write(`[preview:${port}] ${String(data)}`));
  child.stderr?.on('data', data => process.stderr.write(`[preview:${port}] ${String(data)}`));

  const url = `http://127.0.0.1:${port}/`;
  const ready = new Promise<void>((resolve, reject) => {
    const lines = createInterface({ input: child.stdout! });
    function finish(error?: Error) {
      clearTimeout(timer);
      lines.close();
      child.stdout?.resume();
      child.off('exit', onExit);
      if (error) reject(error);
      else resolve();
    }
    function onExit(code: number | null, signal: string | null) {
      finish(new Error(`Preview process exited with ${signal ?? `code ${code}`} before listening at ${url}`));
    }
    const timer = setTimeout(() => finish(new Error(`Timed out waiting for preview to listen at ${url}`)), 30_000);
    child.once('error', finish);
    child.once('exit', onExit);
    lines.on('line', line => {
      const match = stripVTControlCharacters(line).trim().match(/^➜\s+Local:\s+(\S+)$/);
      if (match?.[1] === url && child.exitCode === null && child.signalCode === null) finish();
    });
  });

  return { child, ready };
}

export function stopPreview({ child }: Preview): void {
  process.kill(-child.pid!, 'SIGTERM');
}

export async function assertRouteContent(page: Page, canonicalPath: string): Promise<void> {
  await page.waitForFunction(
    (expected) => {
      const link = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="canonical"]')).at(-1);
      const pathname = link ? new URL(link.href).pathname.replace(/\/$/, '') || '/' : '';
      return pathname === expected && !!document.querySelector('main h1');
    },
    canonicalPath.replace(/\/$/, '') || '/',
    { timeout: 5000 },
  );
}

const contentSources = () => [
  { dir: path.join(process.cwd(), 'src/content/research'), section: null as null | 'devai' },
  { dir: path.join(process.cwd(), 'src/content/devai'), section: 'devai' as const },
];

export function canonicalArticleUrl(file: string): string {
  const slug = path.basename(file, '.md');
  const frontmatter = /^---\r?\n([\s\S]+?)\r?\n---/.exec(fs.readFileSync(file, 'utf8'))?.[1];
  const data = frontmatter ? parse(frontmatter) : {};
  const source = contentSources().find(({ dir }) => path.dirname(file) === dir);
  const section = source?.section ?? getPrimarySection({ slug, category: String(data?.category ?? '') });
  return `/${section}/${slug}/`;
}

const PORT = 4175;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const BASE_PATH = ('/' + (process.env.VITE_BASE_PATH || '') + '/').replace(/\/+/g, '/');
const siteUrl = (route: string) => new URL(route.replace(/^\//, ''), BASE_URL + BASE_PATH).href;

async function checkPrerenderedSeo(page: Page) {
  const routeTitles = {
    '/': 'Ariel Anders, PhD – Roboticist & AI Engineer',
    '/about/': 'About Ariel Anders, PhD – Roboticist & AI Engineer',
    '/resume/': 'Ariel Anders, PhD – Resume: Roboticist & AI Engineer',
  };
  for (const [route, title] of Object.entries(routeTitles)) {
    await page.goto(siteUrl(`${route}index.html`));
    assert.equal(await page.title(), title);
    const schema = await page.locator('script[type="application/ld+json"]').textContent();
    assert.equal(schema?.includes('"ProfilePage"'), route === '/about/');
  }
  const projectPaths = [
    '/backup/', '/hrm/', '/boop/', '/SAD/', '/hrm-project-management/',
    '/sf-promises/', '/caffeinated/', '/backup/app/',
  ];
  const mainRoutes = ['/', '/about/', '/resume/', '/devai/', '/research/', '/consulting/'];
  for (const route of [...mainRoutes, '/devai/sf-promises/', '/devai/backup/', '/devai/deployment-impact-analyzer/',
    '/research/boop-light-detector/', '/devai/hrm-architecture/']) {
    await page.goto(siteUrl(route), { waitUntil: 'domcontentloaded' });
    assert.equal(await page.getByRole('banner').getByRole('link', {
      name: /^Ariel Anders Portfolio(?: Roboticist & AI Engineer)?$/,
    }).count(), 1, route);
    const main = page.getByRole('main');
    if (route === '/') {
      assert.equal(await main.getByText('Roboticist & AI Engineer', { exact: true }).count(), 1);
      assert.equal(await main.getByText('I build reliable software for robotics and autonomous systems, from motion planning and localization to production infrastructure and AI-assisted development.', { exact: true }).count(), 1);
      assert.equal(await main.getByText('Available for senior/staff engineering leadership, technical audits, and advisory for teams shipping autonomous systems.', { exact: true }).count(), 1);
      assert.equal(await main.getByText(/have worked in robotics since 2010/).count(), 1);
      const footer = page.getByRole('contentinfo');
      assert.equal(await footer.getByText('“Try to be a rainbow in someone’s cloud.” – Maya Angelou', { exact: true }).count(), 1);
      assert.equal(await footer.locator('a[href^="mailto:"], a[href="/consulting/"]').count(), 0);
      assert.equal(await footer.getByText(/^© \d{4} Ariel Anders, PhD$/).count(), 1);
      assert.doesNotMatch(await footer.innerText(), /robotics & AI consulting/);
      for (const name of ['LinkedIn Profile', 'GitHub Profile', 'BoomTick Blog Profile']) {
        assert.equal(await footer.getByRole('link', { name }).count(), 1);
      }
      assert.equal(await main.locator('a[href="https://cal.com/ariel-anders/20min"]').count(), 0);
      assert.equal(await main.getByRole('link', { name: 'Book a call', exact: true }).count(), 0);
    }
    if (route === '/consulting/') {
      const label = main.locator('.editorial-label');
      assert.ok(await label.count() >= 1, route);
      assert.equal(await label.first().evaluate(el => getComputedStyle(el).textTransform), 'none');
    }
    if (route === '/about/' || route === '/resume/') {
      assert.equal(await main.getByRole('link', { name: 'Explore robotics consulting', exact: true }).count(), 0);
    }
    if (route === '/about/') {
      assert.equal(await main.locator('a[href="/consulting/"]').count(), 0);
    }

    const scripts = await page.locator('script[type="application/ld+json"]').allTextContents();
    assert.equal(scripts.length, 1, route);
    const nodes: unknown = JSON.parse(scripts[0]);
    const entities: Record<string, unknown>[] = [];
    function visit(value: unknown) {
      if (Array.isArray(value)) return value.forEach(visit);
      if (!value || typeof value !== 'object') return;
      const entity = value as Record<string, unknown>;
      entities.push(entity);
      Object.values(entity).forEach(visit);
    }
    visit(nodes);
    const services = entities.filter((entity) => entity['@type'] === 'ProfessionalService');
    assert.equal(services.length, 1, route);
    const [service] = services;
    assert.equal(service.name, 'Ariel Anders Consulting');
    assert.equal(service.url, 'https://arii.github.io/consulting/');
    for (const person of entities.filter((entity) => entity['@type'] === 'Person' && 'url' in entity)) {
      assert.equal(person.url, 'https://arii.github.io/about/');
    }
    const person = entities.find((entity) => entity['@type'] === 'Person' && entity.subjectOf);
    assert.deepEqual(person?.subjectOf, projectPaths.map((path) => ({
      '@type': 'WebSite', url: 'https://arii.github.io' + path,
    })));
    if (mainRoutes.includes(route) && route !== '/') {
      const breadcrumb = entities.find((entity) => entity['@type'] === 'BreadcrumbList');
      assert.equal((breadcrumb?.itemListElement as { item: string }[])?.at(-1)?.item, 'https://arii.github.io' + route);
    }

    if (route === '/consulting/') assert.equal(await page.title(), 'Robotics Consultant in San Francisco | Ariel Anders');
    if (route === '/consulting/') {
      const answers = await main.locator('[id^="faq-panel-"]').allTextContents();
      assert.equal(answers.length, 5, route);
      assert.ok(answers.every((answer) => answer.trim().length > 0), route);
    }
    if (route === '/devai/sf-promises/') {
      assert.ok((await page.title()).length <= 60);
      const description = await page.locator('meta[name="description"]').getAttribute('content');
      assert.ok(description && description.length <= 160);
    }
    if (route === '/devai/backup/') {
      assert.equal(await main.getByRole('heading', { level: 1, name: /BackUp: Posture to Die For/ }).count(), 1);
      assert.equal(await main.locator('iframe[src="https://www.youtube.com/embed/wo64y94Xm9k"]').count(), 1);
      assert.ok(await main.locator('a[href="https://arii.github.io/backup/app/"]').count() >= 1);
      assert.ok(await main.locator('a[href="https://github.com/arii/backup"]').count() >= 1);
      assert.ok(await main.locator('a[href="https://devpost.com/software/backup-posture-to-die-for"]').count() >= 1);
    }
    if (route === '/devai/deployment-impact-analyzer/') {
      const image = await page.locator('meta[property="og:image"]').getAttribute('content');
      assert.match(image ?? '', /\.webp$/);
      assert.ok((await page.request.get(siteUrl(new URL(image!).pathname))).ok());
    }
    const destinations: Record<string, string> = {
      '/research/boop-light-detector/': '/boop/',
      '/devai/hrm-architecture/': '/hrm-project-management/',
    };
    const destination = destinations[route];
    if (destination) assert.ok(await page.locator(`main a[href="${destination}"]`).count(), route);
  }

  const sitemap = await (await page.request.get(siteUrl('/sitemap.xml'))).text();
  for (const path of projectPaths) {
    const entry = sitemap.split('<url>').find((part) => part.includes(`<loc>https://arii.github.io${path}</loc>`));
    assert.match(entry ?? '', /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
  }
  for (const path of ['/cone_detector/', '/nri/', '/previous_workouts/', '/Workout/', '/rj/', '/githubpage/', '/green_net/', '/feels/']) {
    assert.ok(!sitemap.includes(`<loc>https://arii.github.io${path}</loc>`), path);
  }

  await page.goto(siteUrl('/research/masters-thesis/index.html'));
  const description = await page.locator('meta[name="description"]').getAttribute('content');
  assert.match(description ?? '', /^My Master's thesis .*pose uncertainty\.$/);
  assert.ok(description && description.length <= 150, 'Thesis description exceeds 150 characters');
  for (const selector of ['meta[property="og:description"]', 'meta[name="twitter:description"]']) {
    assert.equal(await page.locator(selector).getAttribute('content'), description);
  }
  await page.goto(siteUrl('/404.html'));
  assert.equal(await page.locator('head meta[name="robots"]').getAttribute('content'), 'noindex');
  assert.equal(await page.locator('head link[rel="canonical"]').count(), 0);
  const redirect = await page.request.get(siteUrl('/tech-dancer/index.html'));
  assert.match(await redirect.text(), /http-equiv="refresh" content="0; url=https:\/\/boomtick\.blog\//);
  await redirect.dispose();
  await page.goto(siteUrl('/consulting/index.html'));
  for (const heading of ['What I help with', 'How engagements work', 'Selected work', 'Frequently asked questions']) {
    assert.equal(await page.getByRole('heading', { name: heading }).count(), 1);
  }
  for (const service of ['Robotics', 'AI Implementation', 'Teaching', 'Technical Writing']) {
    assert.equal(await page.getByRole('heading', { name: service, exact: true }).count(), 1);
  }
  assert.ok((await page.locator('main').innerText()).split(/\s+/).length > 350);
  for (const [file, pattern] of [
    ['sitemap.xml', /<loc>https:\/\/arii\.github\.io\/consulting\/<\/loc>/],
    ['llms.txt', /https:\/\/arii\.github\.io\/consulting\//],
    ['sw.js', /CACHE_PREFIX/],
  ] as const) {
    const response = await page.request.get(siteUrl('/' + file));
    assert.ok(response.ok(), file);
    const body = await response.text();
    assert.match(body, pattern);
    assert.doesNotMatch(body, /__BUILD_ID__|ca-pub-2398582836159289/);
  }
  await page.goto(siteUrl('/research/duckietown/index.html'));
  const videoSchema = await page.locator('script[type="application/ld+json"]').textContent();
  assert.match(videoSchema ?? '', /2016-04-20T00:00:00-04:00/);
  console.log('✅ Prerendered SEO, consulting content, sitemap, llms.txt and service worker checks passed.');
}

const IGNORED_ERRORS = [
  /Vercel Web Analytics/,
  /gtag is not defined/,
  /chrome-extension/,
  /Failed to load resource: net::ERR_BLOCKED_BY_CLIENT/,
  /Failed to load resource: net::ERR_BLOCKED_BY_RESPONSE.NotSameOrigin/
];

// Report-only CSP violations are diagnostics only ("...report-only... no action was taken"),
// so they must not fail the smoke test. Chromium logs them as console errors from the
// violating (cross-origin) frame, e.g. Google's iframe reporting `frame-ancestors 'self'`.
const REPORT_ONLY_CSP = /report-only[\s\S]*no action was taken|no action was taken[\s\S]*report-only/i;

function isIgnored(msg: string): boolean {
  return IGNORED_ERRORS.some(pattern =>
    pattern instanceof RegExp ? pattern.test(msg) : msg.includes(pattern)
  );
}

function isReportOnlyCspWarning(msg: string): boolean {
  return /report-only/i.test(msg) && REPORT_ONLY_CSP.test(msg);
}

async function checkResumeLinks(page: Page) {
  await page.goto(siteUrl('/resume/'));
  const projects = page.getByRole('link', { name: 'Open Accessible Tech: Boop Light Detector' });
  assert.equal(await projects.first().getAttribute('href'), '/research/boop-light-detector/');
  const honor = page.getByRole('link', { name: 'Learn more about MIT Graduate Women of Excellence' });
  assert.equal(await honor.first().getAttribute('href'), 'https://oge.mit.edu/oge_news/celebrating-graduate-women-of-excellence/');
  const hrefs = await page.locator('main a[href]').evaluateAll((anchors) =>
    [...new Set(anchors.map((anchor) => (anchor as HTMLAnchorElement).href))]
      .filter((href) => /^https?:/.test(href)));
  const checks = await Promise.all(hrefs.map(async (href) => {
    const url = new URL(href);
    if (url.origin === 'https://arii.github.io') url.host = new URL(BASE_URL).host;
    if (url.host === new URL(BASE_URL).host) url.protocol = 'http:';
    const response = await page.request.get(url.href, { timeout: 20_000 });
    const status = response.status();
    await response.dispose();
    return { href, status };
  }));
  const broken = checks.filter(({ status }) => status === 404 || status === 410);
  assert.deepEqual(broken, [], 'Broken resume links');
  for (const check of checks.filter(({ status }) => status >= 400)) {
    console.warn(`Resume link could not be verified (HTTP ${check.status}): ${check.href}`);
  }
  console.log(`Resume link audit: ${checks.length} HTTP(S) links, zero HTTP 404 or 410`);
}

async function autoscroll(page: any) {
  await page.evaluate(async () => {
    await new Promise<void>((resolve) => {
      let totalHeight = 0;
      const distance = 200;
      const timer = setInterval(() => {
        const scrollHeight = document.body.scrollHeight;
        window.scrollBy(0, distance);
        totalHeight += distance;

        if (totalHeight >= scrollHeight) {
          clearInterval(timer);
          // Scroll back to top
          window.scrollTo(0, 0);
          resolve();
        }
      }, 50);
    });
  });
}

async function checkLegacyEntry(browser: Browser) {
  const site = 'https://arii.github.io';
  const page = await browser.newPage();
  try {
    await page.route(`${site}/**`, route => {
      if (new URL(route.request().url()).pathname === '/portfolio/') {
        return route.fulfill({ path: 'pages-redirect/index.html', contentType: 'text/html' });
      }
      return route.fulfill({ contentType: 'text/html', body: '<title>Canonical portfolio</title>' });
    });
    for (const [bookmark, destination] of [['', '/'], ['#/devai', '/devai/'], ['#/devai/', '/devai/']]) {
      await page.goto(`${site}/portfolio/${bookmark}`);
      await page.waitForURL(`${site}${destination}`);
    }
    console.log('Legacy Pages entry and DevAI bookmarks redirect to the canonical site.');
  } finally {
    await page.close();
  }
}

async function main() {
  console.log('🚀 Starting Smoke Test with Autoscroll...');
  const server = startPreview(process.cwd(), PORT);
  let exitCode = 0;
  let browser: Browser | undefined;

  try {
    await server.ready;
    console.log(`✅ Server is ready at ${BASE_URL}`);

    browser = await chromium.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
    await checkLegacyEntry(browser);
    const staticPage = await browser.newPage({ javaScriptEnabled: false });
    await checkPrerenderedSeo(staticPage);
    await staticPage.close();
    await checkFirstPaint(browser, siteUrl);
    const page = await browser.newPage();
    await page.goto(siteUrl('/missing-seo-check/'));
    await page.getByRole('heading', { name: 'Page not found' }).waitFor();
    assert.equal(await page.locator('head title').count(), 1);
    assert.equal(await page.locator('head meta[name="description"]').count(), 1);
    assert.equal(await page.locator('head meta[name="robots"]').getAttribute('content'), 'noindex');
    assert.equal(await page.locator('head link[rel="canonical"]').count(), 0);
    await checkResumeLinks(page);

    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error' && !isIgnored(msg.text()) && !isReportOnlyCspWarning(msg.text())) {
        consoleErrors.push(`[Console Error] ${msg.text()}`);
      }
    });

    page.on('pageerror', (err) => {
      if (!isIgnored(err.message)) {
        pageErrors.push(`[Page Error] ${err.message}`);
      }
    });

    // Start with the home page and core pages
    const visited = new Set<string>();
    const queue: string[] = [
      '/', '/devai/', '/research/', '/resume/', '/about/', '/consulting/'
    ].map(siteUrl);

    // Find all markdown content files to queue individual detail pages.
    const articleFiles = new Map<string, string>();
    for (const { dir } of contentSources()) {
      if (!fs.existsSync(dir)) continue;
      for (const file of fs.readdirSync(dir).filter(file => file.endsWith('.md'))) {
        const filePath = path.join(dir, file);
        articleFiles.set(file.replace('.md', ''), filePath);
        queue.push(siteUrl(canonicalArticleUrl(filePath)));
      }
    }

    let hasFailure = false;

    while (queue.length > 0) {
      const currentUrl = queue.shift()!;
      if (visited.has(currentUrl)) continue;
      visited.add(currentUrl);

      console.log(`🌐 Testing page: ${currentUrl}`);
      consoleErrors.length = 0;
      pageErrors.length = 0;

      let response;
      try {
        response = await page.goto(currentUrl, { waitUntil: 'load', timeout: 15000 });
      } catch (_err) {
        console.warn(`⚠️ Navigation timeout on 'load' for ${currentUrl}. Retrying with 'domcontentloaded'...`);
        response = await page.goto(currentUrl, { waitUntil: 'domcontentloaded', timeout: 10000 });
      }

      // Check HTTP response status (if page is outside HashRouter fallback routing)
      if (response && response.status() >= 400) {
        console.error(`❌ HTTP Error: Received status code ${response.status()} for ${currentUrl}`);
        hasFailure = true;
      }

      const route = '/' + new URL(currentUrl).pathname.slice(BASE_PATH.length);
      const article = /^\/(devai|research)\/([^/]+)\/?$/.exec(route);
      const file = article ? articleFiles.get(article[2]) : null;
      const expected = file && fs.existsSync(file) ? canonicalArticleUrl(file) : route;
      try {
        await assertRouteContent(page, expected === '/portfolio' ? '/devai' : expected);
      } catch {
        console.error(`❌ Route content for ${currentUrl} did not match ${expected}`);
        hasFailure = true;
      }

      // Check if the page didn't crash or load blank (check for layout main element)
      const hasMainContent = await page.evaluate(() => {
        return !!document.querySelector('main') || !!document.querySelector('#root');
      });
      if (!hasMainContent) {
        console.error(`❌ Error: Page loaded blank (missing main/root element) for ${currentUrl}`);
        hasFailure = true;
      }

      // Scroll to trigger lazy loading of images
      await autoscroll(page);
      await page.waitForTimeout(800); // Give images a moment to load/render

      // Check for console/JS errors
      if (consoleErrors.length > 0 || pageErrors.length > 0) {
        console.error(`❌ JS Errors detected on ${currentUrl}:`);
        consoleErrors.forEach(err => console.error(`  - ${err}`));
        pageErrors.forEach(err => console.error(`  - ${err}`));
        hasFailure = true;
      }

      // Check for broken images
      const brokenImages = await page.evaluate(() => {
        const images = Array.from(document.querySelectorAll('img'));
        return images
          .filter(img => !img.complete || img.naturalWidth === 0)
          .map(img => img.src || img.getAttribute('src') || 'unknown');
      });

      // Also check if any SafeImage divs with fallback alt / broken state exist
      const fallbackIndicators = await page.evaluate(() => {
        const divs = Array.from(document.querySelectorAll('div[role="img"]'));
        return divs
          .filter(div => div.textContent && div.textContent.includes('Preview unavailable'))
          .map(div => `Div fallback: ${div.textContent} (Aria-label: ${div.getAttribute('aria-label')})`);
      });

      const allBroken = [...brokenImages, ...fallbackIndicators];

      if (allBroken.length > 0) {
        console.error(`❌ Broken images or fallback states detected on ${currentUrl}:`);
        allBroken.forEach(src => console.error(`  - ${src}`));
        hasFailure = true;
      }

      // Discover internal link anchors (for custom links/routing links)
      const internalLinks = await page.evaluate((base) => {
        const anchors = Array.from(document.querySelectorAll('a[href]'));
        return anchors
          .map(a => new URL((a as HTMLAnchorElement).href))
          .filter(url => url.origin === base)
          .map(url => url.origin + url.pathname);
      }, BASE_URL);

      for (const link of internalLinks) {
        if (Object.hasOwn(projectSites, new URL(link).pathname)) continue;
        if (!visited.has(link) && !queue.includes(link)) {
          if (new URL(link).pathname.startsWith(BASE_PATH) && !link.includes('/assets/') && !/\.[a-z0-9]+$/i.test(new URL(link).pathname)) {
            queue.push(link);
          }
        }
      }
    }

    if (hasFailure) {
      console.error('❌ Smoke test completed with failures.');
      exitCode = 1;
    } else {
      console.log(`✅ Smoke test completed successfully! Visited ${visited.size} pages.`);
      exitCode = 0;
    }

  } catch (error) {
    console.error('❌ Smoke test crashed:', error);
    exitCode = 1;
  } finally {
    stopPreview(server);
    await browser?.close();
    process.exitCode = exitCode;
  }
}

main().catch(error => {
  console.error('❌ Smoke test failed:', error);
  process.exitCode = 1;
});
