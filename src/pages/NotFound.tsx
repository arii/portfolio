import React from 'react';
import { Link } from 'react-router-dom';
import SEO from '@/components/SEO';

const NotFound: React.FC = () => (
  <section className="mx-auto max-w-2xl px-6 py-24 text-center">
    <SEO
      title="Page not found"
      description="This page doesn't exist or has moved."
      canonicalUrl={false}
      noIndex
    />
    <p className="text-sm font-semibold">404</p>
    <h1 className="mt-2 text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-text-main">Page not found</h1>
    <p className="mt-4">This page doesn&apos;t exist or has moved.</p>
    <p className="mt-6 flex justify-center gap-6">
      <Link to="/" className="inline-flex min-h-[44px] items-center underline">Home</Link>
      <Link to="/research/" className="inline-flex min-h-[44px] items-center underline">Research</Link>
      <Link to="/devai/" className="inline-flex min-h-[44px] items-center underline">DevAI</Link>
    </p>
  </section>
);

export default NotFound;
