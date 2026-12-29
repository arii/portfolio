import React from 'react';
import { Code2 } from 'lucide-react';
import { ResumeSkillGroup } from '@/data/resume';
import { ResumeSectionHeader } from './ResumeSectionHeader';

export interface SkillsSectionProps {
  skills: ResumeSkillGroup[];
  isCollapsible?: boolean;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
}

export const SkillsSection: React.FC<SkillsSectionProps> = ({
  skills,
  isCollapsible,
  isExpanded,
  onToggleExpand
}) => {
  const displayedSkills = isCollapsible && !isExpanded ? skills.slice(0, 2) : skills;

  return (
    <section id="skills" className="print:mb-8 print:break-inside-avoid scroll-mt-24">
      <ResumeSectionHeader
        icon={Code2}
        title="Technical Skills"
        contentId="skills-content"
        isCollapsible={isCollapsible}
        isExpanded={isExpanded}
        onToggleExpand={onToggleExpand}
      />
      <div id="skills-content" className="space-y-6">
        {displayedSkills.map((skillGroup, idx) => {
          const skillsList = Array.isArray(skillGroup.skills)
            ? skillGroup.skills
            : (skillGroup.skills as string).split(',').map(s => s.trim());

          return (
            <div key={idx} className="space-y-2">
              <h3 className="text-sm font-semibold font-sans text-muted-foreground print:text-black">
                {skillGroup.category}
              </h3>
              <p className="text-sm text-foreground print:text-black">
                {skillsList.join(' · ')}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
};
