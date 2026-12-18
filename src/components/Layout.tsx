import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navigation from './Navigation';
import Footer from '../layouts/Footer';

export interface LayoutProps {
  className?: string;
}

const Layout: React.FC<LayoutProps> = ({ className }) => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      try {
        if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
          window.scrollTo(0, 0);
        }
      } catch {
        // Ignore jsdom scrollNotImplemented warnings
      }
      return;
    }

    const id = hash.replace('#', '');
    let attempts = 0;
    let timer: number | undefined;

    const scrollToHash = () => {
      const element = document.getElementById(id);
      if (element) {
        if (typeof element.scrollIntoView === 'function') {
          element.scrollIntoView({ behavior: 'smooth' });
        }
        return;
      }
      // Lazy-loaded routes may not have rendered the target yet; retry
      // briefly instead of falling back to the top of the page.
      attempts += 1;
      if (attempts < 20) {
        timer = window.setTimeout(scrollToHash, 50);
      }
    };

    scrollToHash();
    return () => window.clearTimeout(timer);
  }, [pathname, hash]);

  return (
    <div className={`min-h-screen flex flex-col bg-background text-muted-foreground relative ${className || ''}`}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-md focus:bg-background focus:text-foreground focus:ring-2 focus:ring-ring"
      >
        Skip to main content
      </a>
      <Navigation />

      {/* Main Outlet Page Container */}
      <main id="main-content" tabIndex={-1} className="flex-grow w-full relative pb-12 sm:pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-8">
          <Outlet />
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Layout;
