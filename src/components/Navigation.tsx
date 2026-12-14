import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { heroContent } from '@/data/home';
import { NAV_ITEMS } from '@/data/navigation';
import ModalDialog from '@/components/ui/ModalDialog';

const Navigation: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const isActive = (path: string) => path === '/'
    ? location.pathname === '/'
    : `${location.pathname.replace(/\/$/, '')}/`.startsWith(path);
  const currentState = (path: string) => location.pathname.replace(/\/$/, '') === path.replace(/\/$/, '')
    ? 'page' as const : 'location' as const;

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 768px)');
    const closeOnDesktop = () => { if (desktop.matches) setIsOpen(false); };
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, []);

  useEffect(() => { setIsOpen(false); }, [location.pathname]);

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-line bg-bg">
        <div className="mx-auto flex h-14 sm:h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center space-x-3 group shrink-0">
            <div className="flex flex-col justify-center">
              <span className="text-sm sm:text-base font-bold tracking-tight text-foreground whitespace-nowrap">
                {heroContent.brandTitle}
              </span>
              <span className="hidden xl:block text-xs text-muted-foreground whitespace-nowrap">
                {heroContent.brandRole}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex md:items-center gap-1 lg:gap-2 xl:gap-3">
            {NAV_ITEMS.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.path);
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  aria-current={active ? currentState(link.path) : undefined}
                  className={`flex items-center space-x-1.5 lg:space-x-2 rounded-md px-2.5 lg:px-3.5 xl:px-4 py-2 text-xs lg:text-sm font-medium transition-colors min-h-[44px] ${
                    active
                      ? 'bg-secondary text-foreground'
                      : 'text-text-dim hover:bg-muted hover:text-foreground'
                  }`}
                >
                  {Icon && <Icon className="h-4 w-4 shrink-0" />}
                  <span className="whitespace-nowrap">{link.name}</span>
                </Link>
              );
            })}
          </nav>

          <Link
            to="/consulting/#contact"
            className="hidden md:inline-flex items-center rounded-md border border-border px-3 lg:px-4 py-2 text-xs lg:text-sm font-semibold text-text-main hover:bg-muted transition-colors min-h-[44px] whitespace-nowrap"
          >
            Work with me
          </Link>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-border text-muted-foreground hover:text-foreground md:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={isOpen}
          >
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Fixed Slide-over Modal Drawer */}
      {isOpen && (
        <ModalDialog
          className="flex justify-end"
          onClose={() => setIsOpen(false)}
          label="Mobile Navigation Menu"
        >
          <div
            className="w-72 h-full overflow-y-auto bg-bg border-l border-line p-6 shadow-2xl flex flex-col justify-between"
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-line">
                <span className="text-sm font-bold text-text-main">Navigation</span>
                <button
                  onClick={() => setIsOpen(false)}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-line text-text-body hover:text-text-main"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex flex-col space-y-2">
                {NAV_ITEMS.map((link) => {
                  const Icon = link.icon;
                  const active = isActive(link.path);
                  return (
                    <Link
                      key={link.name}
                      to={link.path}
                      aria-current={active ? currentState(link.path) : undefined}
                      onClick={() => setIsOpen(false)}
                      className={`flex items-center space-x-3 rounded-lg px-4 py-3 text-base font-semibold min-h-[44px] transition-colors ${
                        active
                          ? 'bg-accent/15 text-accent border border-accent/30'
                          : 'text-text-body hover:bg-surface hover:text-text-main'
                      }`}
                    >
                      {Icon && <Icon className="h-5 w-5" />}
                      <span>{link.name}</span>
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="pt-6 border-t border-line">
              <span className="text-xs text-text-dim">
                {heroContent.name} · {heroContent.brandRole}
              </span>
            </div>
          </div>
        </ModalDialog>
      )}
    </>
  );
};

export default Navigation;
