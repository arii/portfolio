import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { createBrowserRouter } from 'react-router-dom';
import App from '@/App';
import { registerServiceWorker } from '@/registerServiceWorker';
import { GlobalErrorBoundary } from '@/components/GlobalErrorBoundary';
import { routes } from '@/routes';
import '@/index.css';

registerServiceWorker();

const basename = import.meta.env.BASE_URL;
const redirect = sessionStorage.getItem('ghpages_redirect');
if (redirect) {
  sessionStorage.removeItem('ghpages_redirect');
  window.history.replaceState(null, '', redirect);
}

const router = createBrowserRouter(routes, { basename });
const root = document.getElementById('root')!;
const app = (
  <React.StrictMode>
    <GlobalErrorBoundary>
      <App router={router} />
    </GlobalErrorBoundary>
  </React.StrictMode>
);

if (root.hasAttribute('data-prerendered')) {
  hydrateRoot(root, app);
} else {
  document.head.querySelectorAll('[data-rh="true"]').forEach((tag) => tag.remove());
  createRoot(root).render(app);
}
