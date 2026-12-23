/**
 * CONTENT OWNERSHIP RULE:
 * Overview's teaser cards and icon-feature rows must stay concise (1-2 sentences)
 * and must never be edited to match full text on Portfolio/Resume/About.
 */

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Bot, Cpu, Compass, Server, Cloud, Laptop } from 'lucide-react';
import { heroContent, PHILOSOPHY_TENETS, FEATURE_CALLOUTS } from '@/data/home';
import { FEATURED_CARDS } from '@/config/content';
import HeroPathCard from '@/components/ui/HeroPathCard';
import SEO from '@/components/SEO';
import { getPersonAndProfileSchema } from '@/utils/schema';

interface HomeProps {
  onNavigate?: (tab: string) => void;
}

const Home: React.FC<HomeProps> = ({ onNavigate }) => {
  const navigate = useNavigate();

  const handleNav = (tab: string) => {
    if (onNavigate) {
      onNavigate(tab);
    } else {
      navigate(tab.startsWith('/') ? tab : `/${tab}`);
    }
  };

  const getCalloutIcon = (iconName: string) => {
    switch (iconName) {
      case 'compass':
        return <Compass className="w-5 h-5 text-slate-blue shrink-0 mt-0.5" />;
      case 'workflow':
        return <Bot className="w-5 h-5 text-slate-blue shrink-0 mt-0.5" />;
      case 'laptop':
        return <Laptop className="w-5 h-5 text-slate-blue shrink-0 mt-0.5" />;
      case 'server':
        return <Server className="w-5 h-5 text-slate-blue shrink-0 mt-0.5" />;
      case 'cloud':
        return <Cloud className="w-5 h-5 text-slate-blue shrink-0 mt-0.5" />;
      default:
        return <Cpu className="w-5 h-5 text-slate-blue shrink-0 mt-0.5" />;
    }
  };

  const homeSchemas = getPersonAndProfileSchema('/');

  return (
    <>
      <SEO
        description="Ariel Anders Consulting in San Francisco: robotics, AI implementation, teaching, and technical writing. Explore Ariel’s open-source work and research."
        canonicalUrl="/"
        jsonLd={homeSchemas}
      />
      <div className="space-y-8 sm:space-y-14">
        <header className="space-y-5 border-b border-line/20 pb-6 sm:pb-8">
          <div className="space-y-2">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-text-main leading-tight text-balance">
              {heroContent.name}
            </h1>
            <p className="text-text-body font-semibold text-lg sm:text-xl text-balance">
              {heroContent.title}
            </p>
          </div>

          <div className="space-y-3 text-text-body text-base sm:text-lg leading-relaxed max-w-3xl text-pretty">
            {heroContent.bioParagraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>

          <nav aria-label="Featured sections" className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
            <Link
              to="/consulting/"
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  handleNav('consulting');
                }
              }}
              className="inline-flex items-center gap-1.5 text-text-main underline underline-offset-4 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
            >
              <span>Explore Consulting</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/devai/"
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  handleNav('devai');
                }
              }}
              className="inline-flex items-center gap-1.5 text-text-main underline underline-offset-4 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
            >
              <span>View Agentic DevAI Work</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/research/"
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  handleNav('research');
                }
              }}
              className="inline-flex items-center gap-1.5 text-text-main underline underline-offset-4 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
            >
              <span>View Robotics Research</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </nav>
        </header>

        <section className="space-y-5">
          <h2 className="text-xl sm:text-2xl font-bold text-text-main tracking-tight">Engineering Philosophy</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {PHILOSOPHY_TENETS.map((tenet) => (
              <div key={tenet.id} className="space-y-1.5">
                <h3 className="text-sm sm:text-base font-bold text-text-main text-balance">{tenet.title}</h3>
                <p className="text-sm text-text-body leading-relaxed text-pretty">{tenet.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-5 sm:space-y-8">
          <h2 className="text-xl sm:text-2xl font-bold text-text-main tracking-tight">Featured Work</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            {FEATURED_CARDS.map((card) => (
              <HeroPathCard key={card.id} card={card} onNavigate={handleNav} />
            ))}
          </div>
        </section>

        <section className="space-y-5">
          <h2 className="text-xl sm:text-2xl font-bold text-text-main tracking-tight">Core Capabilities</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {FEATURE_CALLOUTS.map((feature) => (
              <Link key={feature.id} to={feature.href} className="group flex gap-3.5 items-start rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
                {getCalloutIcon(feature.iconName)}
                <div className="space-y-1">
                  <h3 className="text-sm sm:text-base font-bold text-text-main text-balance group-hover:underline underline-offset-4">{feature.title}</h3>
                  <p className="text-xs sm:text-sm text-text-dim leading-relaxed text-pretty">{feature.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
};

export default Home;
