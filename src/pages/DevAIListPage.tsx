import React, { useMemo, useEffect } from 'react';
import { getAllResearchPosts } from '@/data/research';
import { getPrimarySection } from '@/data/researchSections';
import { DEVAI_FLAGSHIPS } from '@/data/devai-projects';
import { DEVAI_SMALLER_TOOLS } from '@/data/devai-smaller-tools';
import ResearchCard from '@/components/ResearchCard';
import ProductCard from '@/components/ProductCard';
import { Layers } from 'lucide-react';
import SEO from '@/components/SEO';
import ConsultingCallout from '@/components/ConsultingCallout';
import {
  getPersonAndProfileSchema,
  getPageBreadcrumbSchema,
  getSoftwareSchema,
  getCollectionPageSchema,
} from '@/utils/schema';

export interface DevAIListPageProps {
  onNavigate: (slug: string) => void;
}

// Image-bearing product cards are the primary presentation of these products;
// their text-only deep-dive duplicates are removed from the article feed.
const IMAGE_PRODUCT_IDS = ['boomtick', 'sf-promises', 'wcs-navigator', 'hrm-flagship', 'repo-auditor-ai', 'backup'];

// Slugs whose deep-dive article is already entered through an image card above.
const DUPLICATED_ARTICLE_SLUGS = ['sf-promises', 'hrm-architecture', 'gitops-pr-reviewer', 'ai-experiments', 'backup'];

const DevAIListPage: React.FC<DevAIListPageProps> = ({ onNavigate }) => {
  useEffect(() => {
    const handleHashScroll = () => {
      const hash = window.location.hash;
      const lastHashIndex = hash.lastIndexOf('#');
      if (lastHashIndex > 0) {
        const id = hash.substring(lastHashIndex + 1);
        const el = document.getElementById(id);
        if (el) {
          const timer = setTimeout(() => {
            el.scrollIntoView({ behavior: 'smooth' });
          }, 100);
          return () => clearTimeout(timer);
        }
      }
    };

    handleHashScroll();
    window.addEventListener('hashchange', handleHashScroll);
    return () => window.removeEventListener('hashchange', handleHashScroll);
  }, []);

  const posts = useMemo(() => Array.from(new Map(getAllResearchPosts().map((p) => [p.slug || p.title, p])).values()), []);
  const flagshipTools = useMemo(() => DEVAI_FLAGSHIPS, []);
  const imageProducts = useMemo(
    () => IMAGE_PRODUCT_IDS
      .map((id) => flagshipTools.find((t) => t.id === id))
      .filter((t): t is NonNullable<typeof t> => Boolean(t)),
    [flagshipTools]
  );

  const filteredPosts = useMemo(() => {
    return posts.filter(
      (p) => getPrimarySection(p) === 'devai' && !DUPLICATED_ARTICLE_SLUGS.includes(p.slug) // entered via image cards
    );
  }, [posts]);

  const devAiSchemas = useMemo(() => {
    // Theses are claimed by /research schemas (RESEARCH_THESIS); /devai must
    // not emit a second Software entity for the same work (#526 D3).
    const devAiTools = flagshipTools.filter((t) => t.id !== 'phd-thesis' && t.id !== 'masters-thesis');
    const softwareSchemas = devAiTools.map((tool) =>
      getSoftwareSchema({
        name: tool.title,
        description: tool.description,
        url: tool.canonicalPath ? `https://arii.github.io${tool.canonicalPath}` : tool.externalUrl || `https://arii.github.io/devai/#${tool.id}`,
        codeRepository: tool.sourceUrl,
        programmingLanguage: tool.programmingLanguage || tool.tags,
        applicationCategory: tool.applicationCategory || 'DeveloperApplication',
      })
    );

    const collectionItems = [
      ...flagshipTools.map((t) => ({
        name: t.title,
        description: t.description,
        url: t.canonicalPath || t.externalUrl || `https://arii.github.io/devai/#${t.id}`,
        image: t.image,
      })),
      ...filteredPosts.map((p) => ({
        name: p.title,
        description: p.summary,
        url: `/devai/${p.slug}`,
      })),
    ];

    const collectionSchema = getCollectionPageSchema({
      name: 'DevAI & Agentic Automation Systems',
      description: 'System architectures, agentic CI/CD pipelines, autonomous developer tooling, and shipped production applications.',
      canonicalPath: '/devai',
      items: collectionItems,
    });

    return [getPersonAndProfileSchema('/devai'), getPageBreadcrumbSchema('DevAI', '/devai/'), collectionSchema, ...softwareSchemas];
  }, [flagshipTools, filteredPosts]);

  return (
    <>
      <SEO
        title="DevAI & Agentic Automation"
        description="Explore agentic DevAI tools, multi-agent CI/CD workflows, and developer automation software engineered by Ariel Anders, PhD (MIT CSAIL)."
        canonicalUrl="/devai/"
        ogImage="/assets/research/boomtick-devai-tools/boomtick-arch.webp"
        jsonLd={devAiSchemas}
      />

      <div className="space-y-8 sm:space-y-14">
        <header className="space-y-2.5 border-b border-line/20 pb-5 sm:pb-8">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-text-main leading-tight">DevAI &amp; Software Systems</h1>
          <p className="text-text-dim text-sm sm:text-base leading-relaxed">System architectures, agentic CI/CD pipelines, autonomous developer tooling, and shipped production applications.</p>
        </header>

        <section className="space-y-5 sm:space-y-8" id="flagship">
          <div className="border-b border-line pb-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <div className="space-y-1">
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-text-main flex items-center space-x-2">
                <Layers className="h-5 w-5 text-accent shrink-0" />
                <span>Products built with DevAI</span>
              </h2>
              <p className="text-xs sm:text-sm text-text-dim">
                Live full-stack consumer apps and platforms built with autonomous agent workflows.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {imageProducts.map((tool) => (<ProductCard key={tool.id} tool={tool} onNavigate={onNavigate} />))}
          </div>
        </section>

        <section className="space-y-4 sm:space-y-6" id="smaller-tools">
          <h2 className="text-base sm:text-lg font-bold text-text-main">More DevAI tools</h2>
          <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2">
            {DEVAI_SMALLER_TOOLS.map((tool) => (
              <article
                key={tool.id}
                className={`editorial-panel relative p-5 sm:p-6${
                  tool.href ? ' group transition-all hover:border-accent hover:shadow-glow' : ''
                }`}
              >
                <h3 className="text-base font-bold text-text-main">
                  {tool.href ? (
                    <a
                      href={tool.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-4 transition-colors group-hover:text-accent after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:after:ring-2 focus-visible:after:ring-accent"
                    >
                      {tool.name}
                    </a>
                  ) : (
                    tool.name
                  )}
                  :
                </h3>
                <p className="mt-1 text-sm text-text-dim">{tool.status}</p>
                <p className="mt-2 text-sm leading-relaxed text-text-body">{tool.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="space-y-5 sm:space-y-8" id="articles">
          <div className="border-b border-line pb-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <div className="space-y-1">
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-text-main flex items-center space-x-2 font-display">
                <Layers className="h-5 w-5 text-accent shrink-0" />
                <span>Engineering Deep-Dives</span>
              </h2>
              <p className="text-xs sm:text-sm text-text-dim">
                How I build: multi-agent workflows, automated code-auditing guardrails, and agentic CI/CD pipelines that enforce production standards.
              </p>
            </div>
            <span className="text-sm font-semibold text-text-dim shrink-0">{filteredPosts.length} Articles</span>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2">
            {filteredPosts.map((post) => (<ResearchCard key={post.slug} post={post} onSelect={onNavigate} />))}
          </div>
        </section>
        <ConsultingCallout />
      </div>
    </>
  );
};

export default DevAIListPage;
