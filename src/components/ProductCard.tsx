import React from 'react';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { ResearchTool } from '@/types/research';
import SafeImage from '@/components/ui/SafeImage';
import { GithubIcon } from '@/components/SocialIcons';

export interface ProductCardProps {
  tool: ResearchTool;
  onNavigate: (slug: string) => void;
}

// Resolve the card image, including the hardcoded assets used by tools whose
// screenshots are not referenced from their data entry.
function getCardImage(tool: ResearchTool): string | null {
  if (tool.id === 'hrm-flagship') return '/assets/research/hrm-flagship.webp';
  return tool.image || null;
}

// The entire product card (image and body) opens the product's live page,
// while explicit secondary actions (e.g. "Read the Deep-Dive") sit above the
// stretched primary link.
const ProductCard: React.FC<ProductCardProps> = ({ tool, onNavigate }) => {
  const imageSrc = getCardImage(tool);

  const targetSlug = tool.canonicalPath
    ? tool.canonicalPath.replace(/^\/?(research|devai)\//, '').replace(/^\//, '').replace(/\/+$/, '')
    : '';

  const primaryHref = tool.externalUrl || tool.canonicalPath || tool.sourceUrl || '';
  const isExternalPrimary = Boolean(tool.externalUrl || (!tool.canonicalPath && tool.sourceUrl));
  // Diagrams and very wide screenshots are shown whole instead of cropped.
  const isDiagram = tool.id === 'boomtick' || tool.id === 'sf-promises';

  const handleInternalClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (targetSlug && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      onNavigate(targetSlug);
    }
  };

  return (
    <article
      className="editorial-panel relative group p-0 flex flex-col overflow-hidden transition-all hover:border-accent hover:shadow-glow focus-within:ring-2 focus-within:ring-accent"
    >
      {imageSrc && (
        <div className="pointer-events-none relative block w-full aspect-[16/10] overflow-hidden bg-bg border-b border-line">
          <SafeImage
            src={imageSrc}
            alt={tool.imageAlt || tool.title}
            className={
              isDiagram
                ? 'w-full h-full object-contain p-2.5 transition-transform duration-500 group-hover:scale-102'
                : 'w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-102'
            }
            containerClassName={`w-full h-full ${isDiagram ? '!bg-bg' : ''}`}
          />
        </div>
      )}

      <div className="p-5 flex-grow flex flex-col gap-3">
        <h3 className="text-lg font-bold text-text-main font-display group-hover:text-accent transition-colors text-balance">
          {primaryHref ? (
            <a
              href={primaryHref}
              target={isExternalPrimary ? '_blank' : undefined}
              rel={isExternalPrimary ? 'noopener noreferrer' : undefined}
              aria-label={isExternalPrimary ? `Open the live ${tool.title} page` : `Read the Deep-Dive: ${tool.title}`}
              onClick={!isExternalPrimary ? handleInternalClick : undefined}
              className="no-underline text-inherit focus:outline-none after:absolute after:inset-0 after:z-10 after:content-['']"
            >
              {tool.title}
            </a>
          ) : (
            tool.title
          )}
        </h3>

        {tool.status && (
          <p className="text-sm text-text-dim">{tool.status}</p>
        )}
        <p className="text-sm text-text-dim leading-relaxed text-pretty">{tool.shortDescription || tool.description}</p>

        {tool.canonicalPath ? (
          <a
            href={tool.canonicalPath}
            aria-label={`Read the Deep-Dive: ${tool.title}`}
            onClick={(e) => {
              e.stopPropagation();
              handleInternalClick(e);
            }}
            className="editorial-link relative z-20 mt-auto inline-flex items-center space-x-1.5 self-start text-xs font-semibold transition-colors min-h-[44px] cursor-pointer"
          >
            <span>Read the Deep-Dive</span><ArrowRight className="h-3.5 w-3.5" />
          </a>
        ) : (
          <div className="pointer-events-none relative z-20 mt-auto flex flex-wrap gap-2 pt-1 [&>a]:pointer-events-auto">
            {tool.externalUrl && (
              <a
                href={tool.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${tool.externalLinkDisplayLabel || 'Historical Demo'}: ${tool.title}`}
                onClick={(e) => e.stopPropagation()}
                className="editorial-link inline-flex items-center space-x-1.5 text-xs font-semibold transition-colors min-h-[44px]"
              >
                <span>{tool.externalLinkDisplayLabel || 'Historical Demo'}</span><ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            {tool.sourceUrl && tool.sourceUrl !== tool.externalUrl && (
              <a
                href={tool.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Source Repo for ${tool.title} on GitHub`}
                onClick={(e) => e.stopPropagation()}
                className="editorial-link inline-flex items-center space-x-1.5 text-xs font-semibold transition-colors min-h-[44px] "
              >
                <span>Source Repo</span><GithubIcon className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
};

export default ProductCard;
