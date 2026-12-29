import React from 'react';
import type { LucideIcon } from 'lucide-react';

export interface ResumeSectionHeaderProps {
  icon: LucideIcon;
  title: string;
  contentId?: string;
  isCollapsible?: boolean;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
  children?: React.ReactNode;
}

// One heading row for every resume section, so size, spacing and the toggle stay identical.
export const ResumeSectionHeader: React.FC<ResumeSectionHeaderProps> = ({
  icon: Icon,
  title,
  contentId,
  isCollapsible,
  isExpanded,
  onToggleExpand,
  children,
}) => {
  const showToggle = Boolean(isCollapsible && onToggleExpand && contentId);

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 mb-5 sm:mb-6 border-b border-border/40 pb-2 print:border-b-2 print:border-black">
      <div className="flex items-center space-x-3">
        <Icon className="h-6 w-6 text-primary print:text-black" />
        <h2 className="text-2xl font-semibold text-foreground print:text-black">{title}</h2>
      </div>
      {(showToggle || children) && (
        <div className="flex items-center gap-3 print:hidden">
          {showToggle && (
            <button
              type="button"
              onClick={onToggleExpand}
              className="text-xs font-semibold text-primary hover:text-primary/80 bg-primary/10 hover:bg-primary/20 px-3 py-1.5 rounded-md transition-colors min-h-[44px] min-w-[80px]"
              aria-expanded={isExpanded}
              aria-controls={contentId}
            >
              {isExpanded ? 'Collapse' : 'Expand'}
            </button>
          )}
          {children}
        </div>
      )}
    </div>
  );
};
