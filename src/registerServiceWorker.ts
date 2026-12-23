export function registerServiceWorker(): void {
  if (typeof window !== 'undefined' && 'serviceWorker' in navigator && import.meta.env.PROD) {
    const baseUrl = import.meta.env.BASE_URL || '/';
    // PR previews must never be cached: a preview service worker keeps
    // serving the previous preview build after a new deploy, so screenshots
    // show stale markup. Unregister any preview-scope worker and stop.
    if (baseUrl !== '/') {
      navigator.serviceWorker
        .getRegistrations()
        .then((registrations) => {
          registrations
            .filter((registration) => registration.scope.includes('/preview/'))
            .forEach((registration) => {
              void registration.unregister();
            });
        })
        .catch((error) => {
          console.error('Service Worker unregistration failed:', error);
        });
      return;
    }
    window.addEventListener('load', () => {
      const cleanBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
      const swUrl = `${cleanBase}sw.js`;

      navigator.serviceWorker
        .register(swUrl)
        .then((registration) => {
          registration.onupdatefound = () => {
            const installingWorker = registration.installing;
            if (installingWorker) {
              installingWorker.onstatechange = () => {
                if (installingWorker.state === 'installed') {
                  if (navigator.serviceWorker.controller) {
                    console.log('New content available; please refresh.');
                  } else {
                    console.log('Content is cached for offline use.');
                  }
                }
              };
            }
          };
        })
        .catch((error) => {
          console.error('Service Worker registration failed:', error);
        });
    });
  }
}
