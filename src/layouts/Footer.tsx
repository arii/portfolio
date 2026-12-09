import React from 'react';
import { Link } from 'react-router-dom';
import SocialIcons from '@/components/SocialIcons';
import { AUTHOR_EMAIL } from '@/utils/schema';

export interface FooterProps {
  className?: string;
}

const Footer: React.FC<FooterProps> = ({ className = '' }) => {
  return (
    <footer
      className={`w-full border-t border-border/40 bg-background/95 py-8 transition-colors duration-200 ${className}`}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex flex-col gap-1">
            <p className="text-xs text-text-body font-medium">
              &copy; {new Date().getFullYear()} Ariel Anders, PhD
            </p>
            <p className="text-xs text-text-body/90">
              <Link
                to="/consulting/"
                className="font-semibold text-text-body hover:text-accent transition-colors"
              >
                Ariel Anders Consulting
              </Link>
              <span className="text-text-dim"> · robotics &amp; AI consulting</span>
            </p>
            <p className="text-xs text-text-body/90">
              <a
                href={`mailto:${AUTHOR_EMAIL}`}
                className="font-semibold text-text-body hover:text-accent transition-colors"
              >
                {AUTHOR_EMAIL}
              </a>
            </p>
            <p className="text-xs italic text-text-body/90 font-serif">
              &ldquo;Try to be a rainbow in someone&rsquo;s cloud.&rdquo; &ndash; Maya Angelou
            </p>
          </div>
          <div className="flex items-center justify-center sm:justify-end">
            <SocialIcons />
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
