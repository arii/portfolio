import React from 'react';
import { GraduationCap } from 'lucide-react';
import { ResumeEducation } from '@/data/resume';
import { ResumeSectionHeader } from './ResumeSectionHeader';

export interface EducationSectionProps {
  education: ResumeEducation[];
  isCollapsible?: boolean;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
}

export const EducationSection: React.FC<EducationSectionProps> = ({
  education,
  isCollapsible,
  isExpanded,
  onToggleExpand
}) => {
  const displayedEducation = isCollapsible && !isExpanded ? education.slice(0, 1) : education;

  return (
    <section id="education" className="print:mb-8 print:break-inside-avoid scroll-mt-24">
      <ResumeSectionHeader
        icon={GraduationCap}
        title="Education"
        contentId="education-content"
        isCollapsible={isCollapsible}
        isExpanded={isExpanded}
        onToggleExpand={onToggleExpand}
      />
      <div id="education-content" className="space-y-6 print:space-y-4">
        {displayedEducation.map((edu, idx) => (
          <div key={idx} className="space-y-1.5">
            <div className="flex flex-col justify-between gap-1">
              <h3 className="text-sm font-bold text-foreground print:text-black leading-snug">{edu.degree}</h3>
              <span className="text-xs text-muted-foreground font-medium print:text-text-dim">{edu.period}</span>
            </div>
            <div className="text-xs font-semibold text-primary print:text-black">{edu.institution}</div>
            {edu.details && (
              <p className="text-xs text-muted-foreground italic print:text-text-body">{edu.details}</p>
            )}
            {edu.researchFocus && (
              <div className="mt-2 p-3 bg-secondary/30 rounded-xl border border-border/60 print:bg-transparent print:border-l-2 print:border-black print:rounded-none print:p-0 print:pl-3">
                <p className="text-xs text-muted-foreground leading-relaxed print:text-text-body">{edu.researchFocus}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};
