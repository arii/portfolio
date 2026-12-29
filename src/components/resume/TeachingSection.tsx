import React from 'react';
import { BookOpen } from 'lucide-react';
import { ResumeTeaching } from '@/data/resume';
import { ResumeSectionHeader } from './ResumeSectionHeader';

export interface TeachingSectionProps {
  teaching: ResumeTeaching[];
  isCollapsible?: boolean;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
}

export const TeachingSection: React.FC<TeachingSectionProps> = ({
  teaching,
  isCollapsible,
  isExpanded,
  onToggleExpand
}) => {
  const displayedTeaching = isCollapsible && !isExpanded ? teaching.slice(0, 1) : teaching;

  return (
    <section id="teaching" className="print:mb-8 print:break-inside-avoid scroll-mt-24">
      <ResumeSectionHeader
        icon={BookOpen}
        title="Teaching & Leadership"
        contentId="teaching-content"
        isCollapsible={isCollapsible}
        isExpanded={isExpanded}
        onToggleExpand={onToggleExpand}
      />
      <div id="teaching-content" className="space-y-4">
        {displayedTeaching.map((item, idx) => (
          <div key={idx} className="space-y-1">
            <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between sm:gap-2 print:flex-row print:justify-between print:gap-2">
              <h3 className="text-sm font-bold text-foreground print:text-black">{item.title}</h3>
              <span className="text-xs text-muted-foreground font-medium print:text-text-dim shrink-0">{item.period}</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed print:text-text-body">{item.details}</p>
          </div>
        ))}
      </div>
    </section>
  );
};
