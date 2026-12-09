import React from 'react';
import { Calendar, Clock, ArrowRight } from 'lucide-react';
import { ResearchPost } from '@/types/research';
import { getPrimarySection } from '@/data/researchSections';

export interface ResearchCardProps {
  post: ResearchPost;
  onSelect?: (slug: string) => void;
  basePath?: string;
}

const ResearchCard: React.FC<ResearchCardProps> = ({ post, onSelect, basePath }) => {
  const pathPrefix = basePath || `/${getPrimarySection(post)}`;
  const targetPath = `${pathPrefix}/${post.slug}/`;

  const handleClick = (e: React.MouseEvent) => {
    if (onSelect && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      onSelect(post.slug);
    }
  };

  return (
    <article className="relative group flex flex-col justify-between rounded-xl border border-border bg-card hover:bg-muted/50 p-6 shadow-sm transition-all hover:border-primary/50 hover:shadow-md overflow-hidden text-foreground">
      <div className="flex-grow flex flex-col justify-between">
        <div>
          {post.tags.length > 0 && (
            <p className="mb-2 text-xs font-medium text-muted-foreground leading-relaxed">
              {post.tags.slice(0, 3).join(' · ')}
            </p>
          )}
          <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors flex items-start space-x-1">
            <a
              href={targetPath}
              onClick={handleClick}
              className="no-underline text-inherit rounded-sm after:absolute after:inset-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              {post.title}
            </a>
          </h3>
          <p className="mt-2 text-sm text-muted-foreground line-clamp-3 leading-relaxed">
            {post.summary}
          </p>
        </div>

        <div className="mt-6 flex items-center justify-between text-xs text-muted-foreground border-t border-border pt-4">
          <div className="flex items-center space-x-4">
            <span className="flex items-center space-x-1">
              <Calendar className="h-3.5 w-3.5" />
              <time dateTime={post.date}>{post.date}</time>
            </span>
            <span className="flex items-center space-x-1">
              <Clock className="h-3.5 w-3.5" />
              <span>{post.readingTime}</span>
            </span>
          </div>
          <ArrowRight className="h-4 w-4 text-primary transition-transform group-hover:translate-x-1" />
        </div>
      </div>
    </article>
  );
};

export default ResearchCard;
