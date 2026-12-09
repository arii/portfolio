import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { visualizer } from 'rollup-plugin-visualizer';
import { fileURLToPath } from 'url';
import fs from 'node:fs';
import path from 'node:path';

function indexNowPlugin(): Plugin {
  return {
    name: 'indexnow-key-generator',
    buildStart() {
      const key = (process.env.INDEXNOW_KEY || process.env.VITE_INDEXNOW_KEY || '').trim();
      if (!key) return;

      const rootDir = process.cwd();
      const publicDir = path.join(rootDir, 'public');
      if (fs.existsSync(publicDir)) {
        const publicFilePath = path.join(publicDir, `${key}.txt`);
        fs.writeFileSync(publicFilePath, `${key}\n`, 'utf-8');
        console.log(`[indexnow-plugin] Wrote verification file: ${publicFilePath}`);
      }
    },
    closeBundle() {
      const key = (process.env.INDEXNOW_KEY || process.env.VITE_INDEXNOW_KEY || '').trim();
      if (!key) return;

      const rootDir = process.cwd();
      const distDir = path.join(rootDir, 'dist');
      if (fs.existsSync(distDir)) {
        const distFilePath = path.join(distDir, `${key}.txt`);
        fs.writeFileSync(distFilePath, `${key}\n`, 'utf-8');
        console.log(`[indexnow-plugin] Wrote verification file to dist: ${distFilePath}`);
      }
    },
  };
}

function swBuildIdPlugin(): Plugin {
  return {
    name: 'sw-build-id',
    apply: 'build',
    closeBundle() {
      const swPath = path.join(process.cwd(), 'dist', 'sw.js');
      if (!fs.existsSync(swPath)) return;
      const buildId = (process.env.GITHUB_SHA || Date.now().toString(36)).slice(0, 12);
      fs.writeFileSync(swPath, fs.readFileSync(swPath, 'utf-8').replaceAll('__BUILD_ID__', buildId));
    },
  };
}

function getBasePath(): string {
  if (process.env.VERCEL === '1' || process.env.VERCEL) return '/';
  if (process.env.VITE_BASE_PATH) {
    return ('/' + process.env.VITE_BASE_PATH + '/').replace(/\/+/g, '/');
  }
  return '/';
}

export default defineConfig(({ isSsrBuild }) => {
  const base = getBasePath();

  return {
    plugins: isSsrBuild ? [react()] : [
      react(),
      indexNowPlugin(),
      swBuildIdPlugin(),
      visualizer({
        filename: 'artifacts/stats.html',
        open: false,
        gzipSize: true,
        brotliSize: true,
      }),
      {
        name: 'spa-preview-fallback',
        configurePreviewServer(server) {
          const baseWithSlash = base.endsWith('/') ? base : `${base}/`;
          const baseNoSlash = baseWithSlash.slice(0, -1);

          server.middlewares.use((req, res, next) => {
            try {
              const url = req.url ?? '/';
              const [pathname, rest] = url.split('?');
              const query = rest ? `?${rest}` : '';

              if (baseNoSlash && pathname === baseNoSlash) {
                req.url = `${baseWithSlash}index.html${query}`;
                if (req.originalUrl && req.originalUrl.startsWith(baseNoSlash)) {
                  req.originalUrl = req.originalUrl.replace(baseNoSlash, baseWithSlash);
                }
              } else if (
                pathname.startsWith(baseWithSlash) &&
                !pathname.startsWith(`${baseWithSlash}assets/`) &&
                !pathname.match(/\.(html|js|css|png|jpg|jpeg|webp|avif|svg|ico|woff2?|ttf|eot|map|json|txt|xml)$/)
              ) {
                const route = pathname.slice(baseWithSlash.length).replace(/\/$/, '');
                const suffix = route ? route + '/index.html' : 'index.html';
                req.url = baseWithSlash + (fs.existsSync(path.join('dist', suffix)) ? suffix : '404.html') + query;
              }
            } catch (error) {
              console.error('[spa-preview-fallback] Error processing URL fallback rewrite logic:', error);
            }

            next();
          });
        },
      },
    ],
    base,
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    build: isSsrBuild ? { copyPublicDir: false, emptyOutDir: true } : {
      rollupOptions: {
        output: {
          entryFileNames: 'assets/[name]-[hash].js',
          chunkFileNames: 'assets/[name]-[hash].js',
          assetFileNames: 'assets/[name]-[hash][extname]',
          manualChunks(id) {
            if (
              id.includes('node_modules/react/') ||
              id.includes('node_modules/react-dom/') ||
              id.includes('node_modules/react-router/') ||
              id.includes('node_modules/react-router-dom/') ||
              id.includes('node_modules/react-helmet-async/')
            ) {
              return 'vendor-react';
            }
          },
        },
      },
    },
  };
});
