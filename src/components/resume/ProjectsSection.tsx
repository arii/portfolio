import React from 'react';
import { FolderGit2, ExternalLink } from 'lucide-react';
import { ResumeProject } from '@/data/resume';

export interface ProjectsSectionProps {
  projects: ResumeProject[];
  isCollapsible?: boolean;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
}

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  projects,
  isCollapsible,
  isExpanded,
  onToggleExpand
}) => {
  const displayedProjects = isCollapsible && !isExpanded ? projects.slice(0, 1) : projects;

  return (
    <section id="projects" className="print:mb-6 print:break-inside-avoid scroll-mt-24">
      <div className="flex items-center justify-between mb-5 sm:mb-6 border-b border-border/40 pb-2 print:border-b-2 print:border-black">
        <div className="flex items-center space-x-3">
          <FolderGit2 className="h-6 w-6 text-primary print:text-black" />
          <h2 className="text-2xl font-semibold text-foreground print:text-black">Impact Projects</h2>
        </div>
        {isCollapsible && onToggleExpand && (
          <button
            type="button"
            onClick={onToggleExpand}
            className="text-xs font-semibold text-primary hover:text-primary/80 bg-primary/10 hover:bg-primary/20 px-3 py-1.5 rounded-md transition-colors print:hidden min-h-[44px] min-w-[80px]"
            aria-expanded={isExpanded}
            aria-controls="projects-content"
          >
            {isExpanded ? 'Collapse' : 'Expand'}
          </button>
        )}
      </div>
      <div id="projects-content" className="space-y-3.5">
        {displayedProjects.map((project, idx) => (
          <div key={idx} className="bg-card border border-border/80 p-3.5 rounded-xl space-y-2 hover:border-primary/50 transition-colors print:border-none print:p-0 print:bg-transparent">
            <div className="flex flex-col-reverse items-start gap-1.5 sm:flex-row sm:justify-between sm:gap-2">
              <h3 className="text-sm lg:text-xs font-bold text-foreground print:text-black leading-snug">
                {project.link ? (() => {
                  const trimmed = project.title.trim();
                  const splitIdx = trimmed.lastIndexOf(' ');
                  const leading = splitIdx > 0 ? `${trimmed.slice(0, splitIdx)} ` : '';
                  const trailing = splitIdx > 0 ? trimmed.slice(splitIdx + 1) : trimmed;
                  return (
                    <>
                      {leading}
                      <span className="whitespace-nowrap">
                        {trailing}
                        <a href={project.link} target="_blank" rel="noopener noreferrer" className="ml-1 relative after:absolute after:-inset-2.5 lg:after:hidden inline-flex min-h-6 min-w-6 items-center justify-center align-middle text-muted-foreground hover:text-primary transition-colors print:hidden" aria-label={`Open ${project.title}`}>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </span>
                    </>
                  );
                })() : project.title}
              </h3>
              {project.metric && (
                <span className="shrink-0 px-2 py-0.5 text-xs lg:text-[10px] font-semibold rounded-md bg-primary/10 text-primary border border-primary/20 print:border-border print:text-black print:bg-transparent">
                  {project.metric}
                </span>
              )}
            </div>
            <p className="text-xs lg:text-[11px] text-muted-foreground leading-relaxed print:text-text-body">{project.description}</p>
            {project.techStack && (
              <div className="flex flex-wrap gap-1 pt-1 print:hidden">
                {project.techStack.map((tech, tIdx) => (
                  <span key={tIdx} className="px-1.5 py-0.5 text-xs lg:text-[9px] rounded-md bg-secondary/80 text-foreground border border-border/50">
                    {tech}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};
