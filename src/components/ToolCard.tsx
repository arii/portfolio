import React from 'react';
import { ResearchTool } from '@/types/research';
import SafeImage from '@/components/ui/SafeImage';
import { FileText, Video, ListVideo, ExternalLink } from 'lucide-react';

interface ToolCardProps {
  tool: ResearchTool;
  onNavigate?: (slug: string) => void;
}

const ToolCard: React.FC<ToolCardProps> = ({ tool, onNavigate }) => {
  const isClickable = !!tool.externalUrl || !!tool.canonicalPath;
  const isInternal = tool.canonicalPath ? (tool.canonicalPath.startsWith('/research/') || tool.canonicalPath.startsWith('/devai/')) : false;
  const targetSlug = isInternal && tool.canonicalPath
    ? tool.canonicalPath.replace(/^\/?(research|devai)\//, '').replace(/^\//, '').replace(/\/+$/, '')
    : '';

  const hasMediaActions = Boolean(
    tool.pdfUrl || tool.videoUrl || tool.playlistUrl || (tool.mediaLinks && tool.mediaLinks.length > 0)
  );

  return (
    <article
      className={`editorial-panel p-4 transition-all space-y-2 relative group${
        isClickable ? 'hover:border-accent cursor-pointer' : ''
      }`}
    >
      {tool.image && (
        <div className="pointer-events-none relative mb-3 aspect-video w-full overflow-hidden rounded-lg bg-surface border border-line/50">
          <SafeImage
            src={tool.image}
            alt={tool.imageAlt || tool.title}
            className="h-full w-full object-cover"
            containerClassName="w-full h-full"
            loading="lazy"
          />
        </div>
      )}
      <div className="space-y-1">
        <span className="pointer-events-none editorial-label block">
          {tool.category}
        </span>
        <h3 className="font-bold text-text-main text-base sm:text-sm font-display group-hover:text-accent transition-colors text-balance">
          {tool.canonicalPath ? (
            <a
              href={tool.canonicalPath}
              onClick={(e) => {
                if (isInternal && onNavigate && targetSlug && !e.metaKey && !e.ctrlKey) {
                  e.preventDefault();
                  e.stopPropagation();
                  onNavigate(targetSlug);
                }
              }}
              aria-label={`Explore ${tool.title} detailed documentation`}
              className="hover:text-accent transition-colors no-underline text-inherit after:absolute after:inset-0 after:z-0"
            >
              {tool.title}
            </a>
          ) : tool.externalUrl ? (
            <a
              href={tool.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open external link for ${tool.title}`}
              className="hover:text-accent transition-colors no-underline text-inherit after:absolute after:inset-0 after:z-0"
            >
              {tool.title}
            </a>
          ) : (
            tool.title
          )}
        </h3>
      </div>

      {tool.metrics && (
        <div className="pointer-events-none editorial-label z-10 relative">
          {tool.metrics}
        </div>
      )}

      <p className="text-sm sm:text-xs text-text-dim leading-relaxed whitespace-pre-line text-pretty">{tool.description}</p>

      {tool.tags.length > 0 && (
        <p className="pointer-events-none text-xs sm:text-[11px] text-text-dim leading-relaxed pt-0.5">
          {tool.tags.join(' · ')}
        </p>
      )}

      {hasMediaActions && (
        <div className="pointer-events-none flex flex-wrap gap-x-4 sm:gap-1.5 pt-1 z-10 relative">
          {tool.pdfUrl && (
            <a href={tool.pdfUrl} target="_blank" rel="noopener noreferrer" aria-label={`PDF Report for ${tool.title}`} className="editorial-link pointer-events-auto inline-flex min-h-11 sm:min-h-6 items-center gap-1 text-xs font-medium">
              <FileText className="h-3 w-3" /> PDF Report
            </a>
          )}
          {tool.videoUrl && (
            <a href={tool.videoUrl} target="_blank" rel="noopener noreferrer" aria-label={`Video Demo for ${tool.title}`} className="editorial-link pointer-events-auto inline-flex min-h-11 sm:min-h-6 items-center gap-1 text-xs font-medium">
              <Video className="h-3 w-3" /> Video Demo
            </a>
          )}
          {tool.playlistUrl && (
            <a href={tool.playlistUrl} target="_blank" rel="noopener noreferrer" aria-label={`Playlist for ${tool.title}`} className="editorial-link pointer-events-auto inline-flex min-h-11 sm:min-h-6 items-center gap-1 text-xs font-medium">
              <ListVideo className="h-3 w-3" /> Playlist
            </a>
          )}
          {tool.mediaLinks?.map(link => (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open media link ${link.label} for ${tool.title}`}
              onClick={(e) => {
                e.stopPropagation();
              }}
              className="editorial-link pointer-events-auto inline-flex min-h-11 sm:min-h-6 items-center gap-1 text-xs sm:text-[10px] font-medium transition-colors cursor-pointer"
            >
              {link.type === 'video' ? <Video className="h-3 w-3" /> : link.type === 'pdf' ? <FileText className="h-3 w-3" /> : <ExternalLink className="h-3 w-3" />} {link.label}
            </a>
          ))}
        </div>
      )}
    </article>
  );
};

export default ToolCard;
