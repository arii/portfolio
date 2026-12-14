import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { FeaturedCardItem } from '@/config/content';

export interface HeroPathCardProps {
  card: FeaturedCardItem;
  onNavigate?: (href: string) => void;
}

const getCardContext = (id: string) => {
  switch (id) {
    case 'consulting':
      return 'Now booking';
    case 'devai':
    case 'devai-products':
    case 'devai-tools':
      return 'Agentic DevAI Platform';
    case 'robotics-research':
      return 'MIT CSAIL · PhD';
    default:
      return null;
  }
};

const HeroPathCard: React.FC<HeroPathCardProps> = ({ card, onNavigate }) => {
  const handleClick = (e: React.MouseEvent) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(card.href);
    }
  };

  const context = getCardContext(card.id);

  return (
    <article
      className="editorial-panel relative text-left w-full group hover:bg-surface/90 hover:border-accent/40 hover:-translate-y-1 hover:shadow-lg p-5 sm:p-6 transition-all duration-300 flex flex-col justify-between space-y-3.5 h-full focus-within:ring-2 focus-within:ring-accent/50 focus-within:outline-none"
    >
      <div className="space-y-2.5">
        {context && (
          <span className="editorial-label">
            {context}
          </span>
        )}
        <h3 className="text-xl sm:text-2xl font-extrabold text-text-main group-hover:text-accent transition-colors tracking-tight text-balance">
          {card.title}
        </h3>
        <p className="text-sm text-text-body leading-relaxed text-pretty">
          {card.description}
        </p>
      </div>
      <div className="mt-auto pt-2">
        <Link
          to={card.href}
          onClick={handleClick}
          className="inline-flex items-center gap-1.5 editorial-link text-xs sm:text-sm font-bold focus:outline-none after:absolute after:inset-0"
          aria-label={`${card.title} - ${card.ctaText}`}
        >
          <span>{card.ctaText}</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
    </article>
  );
};

export default HeroPathCard;
