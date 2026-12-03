import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { IMPACT_CONFIG } from '../scripts/impact-analysis.config';
import { getDynamicRouteMapping, resolveAffectedUrls } from '../scripts/impact-analysis-utils';

describe('impact analysis and review artifacts', () => {
  it('resolves the real router graph and canonical detail routes', () => {
    const graph = JSON.parse(execFileSync('./node_modules/.bin/depcruise', [
      'src', '--config', '.dependency-cruiser.config.mjs', '--ts-config', 'tsconfig.json', '--output-type', 'json'
    ], { encoding: 'utf8', maxBuffer: IMPACT_CONFIG.MAX_BUFFER }));
    const mapping = getDynamicRouteMapping(graph);
    expect(IMPACT_CONFIG.GLOBAL_TRIGGERS.every(file => fs.existsSync(file))).toBe(true);
    expect(mapping['src/pages/Research.tsx']).toContain('/research/:slug');
    expect(resolveAffectedUrls([], [], mapping, ['src/main.tsx'])).toContain('/research');
    expect(resolveAffectedUrls([], ['src/content/research/bwsi-racecar.md'], mapping, [])).toEqual(['/research/bwsi-racecar']);
    const routes = resolveAffectedUrls(['src/pages/ResearchDetailPage.tsx'], [], mapping, []);
    expect(routes.some(route => route.startsWith('/research/'))).toBe(true);
    expect(routes.some(route => route.startsWith('/devai/'))).toBe(true);
  });

  it('includes both DOM diffs from the matching viewport and warns when they are missing', async () => {
    const artifacts = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-review-'));
    vi.stubEnv('IMPACT_ARTIFACTS_DIR', artifacts);
    vi.resetModules();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    try {
      const { buildVisualReviewPayload } = await import('../scripts/visualReviewUtils');
      const directory = path.join(artifacts, 'dom-review', 'devai');
      fs.mkdirSync(directory, { recursive: true });
      const picture = path.join(artifacts, 'preview.png');
      fs.writeFileSync(picture, 'fixture');
      const summary = {
        route: '/devai', slug: 'devai', differencePercent: 1, severity: 'LOW' as const,
        beforePath: picture, afterPath: picture,
      };
      for (const [suffix, label] of [['', 'desktop'], ['-mobile', 'mobile']]) {
        fs.writeFileSync(path.join(directory, `diff${suffix}.txt`), `text-${label}`);
        fs.writeFileSync(path.join(directory, `structure-diff${suffix}.txt`), `structure-${label}`);
      }
      for (const [suffix, label] of [['', 'desktop'], ['-mobile', 'mobile']]) {
        const payload = buildVisualReviewPayload({ ...summary, suffix });
        expect(payload).toContainEqual({ type: 'text', text: `DOM TEXT DIFF:\n\ntext-${label}` });
        expect(payload).toContainEqual({ type: 'text', text: `DOM STRUCTURE DIFF:\n\nstructure-${label}` });
      }
      buildVisualReviewPayload({ ...summary, suffix: '-missing' });
      expect(warn).toHaveBeenCalledWith(`Missing DOM text diff: ${path.join(directory, 'diff-missing.txt')}`);
      expect(warn).toHaveBeenCalledWith(`Missing DOM structure diff: ${path.join(directory, 'structure-diff-missing.txt')}`);
    } finally {
      warn.mockRestore();
      vi.unstubAllEnvs();
      fs.rmSync(artifacts, { recursive: true, force: true });
    }
  });
});
