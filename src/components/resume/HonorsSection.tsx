import React from 'react';
import { Award, ExternalLink } from 'lucide-react';
import { ResumeHonor } from '@/data/resume';

export interface HonorsSectionProps {
  honors: ResumeHonor[];
  isCollapsible?: boolean;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
}

export const HonorsSection: React.FC<HonorsSectionProps> = ({
  honors,
  isCollapsible,
  isExpanded,
  onToggleExpand
}) => {
  const displayedHonors = isCollapsible && !isExpanded ? honors.slice(0, 1) : honors;

  return (
    <section id="honors" className="print:mb-8 print:break-inside-avoid scroll-mt-24">
      <div className="flex items-center justify-between mb-5 sm:mb-6 border-b border-border/40 pb-2 print:border-b-2 print:border-black">
        <div className="flex items-center space-x-3">
          <Award className="h-6 w-6 text-primary print:text-black" />
          <h2 className="text-2xl font-semibold text-foreground print:text-black">Honors & Recognition</h2>
        </div>
        {isCollapsible && onToggleExpand && (
          <button
            type="button"
            onClick={onToggleExpand}
            className="text-xs font-semibold text-primary hover:text-primary/80 bg-primary/10 hover:bg-primary/20 px-3 py-1.5 rounded-md transition-colors print:hidden min-h-[44px] min-w-[80px]"
            aria-expanded={isExpanded}
            aria-controls="honors-content"
          >
            {isExpanded ? 'Collapse' : 'Expand'}
          </button>
        )}
      </div>
      <div id="honors-content" className="space-y-3">
        {displayedHonors.map((honor, idx) => {
          const trimmed = honor.title.trim();
          const splitIdx = trimmed.lastIndexOf(' ');
          const leading = splitIdx > 0 ? `${trimmed.slice(0, splitIdx)} ` : '';
          const trailing = splitIdx > 0 ? trimmed.slice(splitIdx + 1) : trimmed;
          return (
            <div key={idx} className="flex items-start justify-between gap-3 text-sm">
              <div className="space-y-0.5">
                <span className="font-semibold text-foreground print:text-black block leading-snug">
                  {honor.link ? (
                    <>
                      {leading}
                      <span className="whitespace-nowrap">
                        {trailing}
                        <a href={honor.link} target="_blank" rel="noopener noreferrer" aria-label={`Learn more about ${honor.title}`} className="ml-1 relative after:absolute after:-inset-2.5 lg:after:hidden inline-flex min-h-6 min-w-6 items-center justify-center align-middle text-muted-foreground hover:text-primary transition-colors print:hidden">
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </span>
                    </>
                  ) : (
                    honor.title
                  )}
                </span>
                {honor.organization && (
                  <span className="text-xs text-muted-foreground print:text-text-dim block">{honor.organization}</span>
                )}
              </div>
              <span className="text-xs text-muted-foreground font-medium print:text-text-dim whitespace-nowrap shrink-0">{honor.year}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
};
