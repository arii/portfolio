import React from 'react';
import { ExternalLink, ArrowRight, Video, Play } from 'lucide-react';
import { ResearchTool } from '@/types/research';
import SafeImage from '@/components/ui/SafeImage';
import { GithubIcon } from '@/components/SocialIcons';

export interface FlagshipCardProps {
  tool: ResearchTool;
  onNavigate: (slug: string) => void;
}

const FlagshipCard: React.FC<FlagshipCardProps> = ({ tool, onNavigate }) => {
  const imageSrc = tool.image || null;

  const targetSlug = tool.canonicalPath
    ? tool.canonicalPath.replace(/^\/?(research|devai)\//, '').replace(/^\//, '').replace(/\/+$/, '')
    : '';

  const isDSpace = !!tool.externalUrl?.includes('dspace.mit.edu');
  const preferDeepDive = !!(tool.canonicalPath && targetSlug && (isDSpace || !tool.externalUrl));

  const imageClassName = 'relative z-10 block w-full shrink-0 aspect-video overflow-hidden bg-bg border-b border-line group/img';
  const imageNode = imageSrc ? (
    <SafeImage
      src={imageSrc}
      alt={tool.imageAlt || tool.title}
      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover/img:scale-102"
      containerClassName="w-full h-full"
    />
  ) : null;

  // The image links to the same destination as the title: the in-app deep-dive
  // when preferred, otherwise the external page, canonical path or source repo.
  const handleInternalNav = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.stopPropagation();
    if (onNavigate && targetSlug && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      onNavigate(targetSlug);
    }
  };
  const externalImageHref = tool.externalUrl || tool.sourceUrl || '';

  return (
    <article
      className="editorial-panel relative group p-0 flex flex-col justify-between overflow-hidden transition-all hover:border-accent hover:shadow-glow focus-within:ring-2 focus-within:ring-accent"
    >
      {tool.customPreview ? (
        <div className="p-6 bg-bg border-b border-line aspect-[16/10] max-h-48 sm:max-h-64 flex flex-col justify-center space-y-2">
          <div className="text-accent font-extrabold text-sm font-display">
            {tool.customPreview.logo.prefix}<span className="text-text-main">{tool.customPreview.logo.accent}</span><span className="text-text-dim font-light">{tool.customPreview.logo.suffix}</span>
          </div>
          <div className="text-text-main font-black text-lg leading-tight font-display">
            {tool.customPreview.headline.map((line, idx) => (<span key={idx} className={line.accent ? 'text-accent' : ''}>{line.text}{' '}</span>))}
          </div>
          <div className="text-xs text-text-dim">{tool.customPreview.tagline}</div>
        </div>
      ) : imageSrc ? (
        preferDeepDive || (!tool.externalUrl && tool.canonicalPath) ? (
          <a
            href={tool.canonicalPath}
            aria-label={`Read the ${tool.title} deep-dive`}
            onClick={handleInternalNav}
            className={imageClassName}
          >
            {imageNode}
          </a>
        ) : externalImageHref ? (
          <a
            href={externalImageHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${tool.title}`}
            onClick={(e) => e.stopPropagation()}
            className={imageClassName}
          >
            {imageNode}
          </a>
        ) : (
          <div className={imageClassName}>{imageNode}</div>
        )
      ) : null}

      <div className="p-5 sm:p-6 flex-grow flex flex-col justify-between space-y-4">
        <div className="space-y-2.5">
          <div>
            <span className="editorial-label block">{tool.category}</span>
            <h3 className="text-xl font-bold text-text-main mt-1 font-display group-hover:text-accent transition-colors text-balance">
              {preferDeepDive ? (
                <a
                  href={tool.canonicalPath}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onNavigate && targetSlug && !e.metaKey && !e.ctrlKey) {
                      e.preventDefault();
                      onNavigate(targetSlug);
                    }
                  }}
                  className="hover:text-accent transition-colors no-underline text-inherit inline-block after:absolute after:inset-0"
                >
                  {tool.title}
                </a>
              ) : tool.externalUrl ? (
                <a
                  href={tool.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="hover:text-accent transition-colors no-underline text-inherit inline-block after:absolute after:inset-0"
                >
                  {tool.title}
                </a>
              ) : tool.canonicalPath ? (
                <a
                  href={tool.canonicalPath}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onNavigate && targetSlug && !e.metaKey && !e.ctrlKey) {
                      e.preventDefault();
                      onNavigate(targetSlug);
                    }
                  }}
                  className="hover:text-accent transition-colors no-underline text-inherit inline-block after:absolute after:inset-0"
                >
                  {tool.title}
                </a>
              ) : tool.sourceUrl ? (
                <a
                  href={tool.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="hover:text-accent transition-colors no-underline text-inherit inline-block after:absolute after:inset-0"
                >
                  {tool.title}
                </a>
              ) : (
                tool.title
              )}
            </h3>
            {tool.subtitle && <p className="text-xs text-accent font-semibold mt-1 text-balance">{tool.subtitle}</p>}
          </div>
          <p className="text-sm text-text-dim leading-relaxed text-pretty">{tool.description}</p>
        </div>

        <div className="space-y-3.5 pt-4 border-t border-line">
          {tool.tags.length > 0 && (
            <p className="text-xs text-text-dim leading-relaxed">
              {tool.tags.join(' · ')}
            </p>
          )}

          <div className="relative z-10 flex flex-wrap gap-3">
            {tool.canonicalPath && (
              <a
                href={tool.canonicalPath}
                aria-label={`Explore ${tool.title} Deep-Dive Architecture`}
                onClick={(e) => {
                  e.stopPropagation();
                  if (onNavigate && targetSlug && !e.metaKey && !e.ctrlKey) {
                    e.preventDefault();
                    onNavigate(targetSlug);
                  }
                }}
                className="editorial-link inline-flex items-center space-x-1.5 text-xs font-semibold transition-colors min-h-[44px] cursor-pointer"
              >
                <span>Deep-Dive</span><ArrowRight className="h-3.5 w-3.5" />
              </a>
            )}
            {tool.videoUrl && (
              <a
                href={tool.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Watch Video for ${tool.title}`}
                onClick={(e) => e.stopPropagation()}
                className="editorial-link inline-flex items-center space-x-1.5 text-xs font-semibold transition-colors min-h-[44px]"
              >
                <Video className="h-3.5 w-3.5 text-accent" /><span>Watch Video</span>
              </a>
            )}
            {tool.externalUrl && (
              <a
                href={tool.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${tool.externalLinkDisplayLabel || 'Open Link'}: ${tool.title}`}
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center space-x-1.5 editorial-link text-xs font-semibold transition-colors min-h-[44px]"
              >
                <span>{tool.externalLinkDisplayLabel || 'Open Link'}</span><ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            {tool.playlistUrl && (
              <a
                href={tool.playlistUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Watch Playlist for ${tool.title}`}
                onClick={(e) => e.stopPropagation()}
                className="editorial-link inline-flex items-center space-x-1.5 text-xs font-semibold transition-colors min-h-[44px]"
              >
                <Play className="h-3.5 w-3.5 text-accent" />
                <span>Watch Playlist</span>
              </a>
            )}
            {tool.sourceUrl && tool.sourceUrl !== tool.externalUrl && (
              <a
                href={tool.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Source Repo for ${tool.title} on GitHub`}
                onClick={(e) => e.stopPropagation()}
                className="editorial-link inline-flex items-center space-x-1.5 text-xs font-semibold transition-colors min-h-[44px]"
              >
                <span>Source Repo</span><GithubIcon className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};

export default FlagshipCard;