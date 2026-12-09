import React from 'react';
import { renderToString } from 'react-dom/server';
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { GlobalErrorBoundary } from '@/components/GlobalErrorBoundary';
import { routes } from '@/routes';

const basename = import.meta.env.BASE_URL;
const handler = createStaticHandler(routes, { basename });

export async function renderPage(route: string) {
  const url = new URL(basename + (route ? route + '/' : ''), 'https://arii.github.io');
  const context = await handler.query(new Request(url));
  if (context instanceof Response || context.statusCode !== 200) {
    throw new Error('Cannot prerender ' + url.pathname);
  }
  const router = createStaticRouter(handler.dataRoutes, context);
  return renderToString(
    <React.StrictMode>
      <GlobalErrorBoundary>
        <HelmetProvider>
          <StaticRouterProvider router={router} context={context} hydrate={false} />
        </HelmetProvider>
      </GlobalErrorBoundary>
    </React.StrictMode>
  );
}
