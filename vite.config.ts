import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function normalizeBasePath(rawBase?: string): string {
  const trimmed = (rawBase ?? '').trim();
  if (!trimmed || trimmed === '/') return '/';
  const withoutEdgeSlashes = trimmed.replace(/^\/+|\/+$/g, '');
  return withoutEdgeSlashes ? `/${withoutEdgeSlashes}/` : '/';
}

/**
 * Serves local-only textbook images (`5fzmlxy5_files/OEBPS/images`) and
 * extracted JSON (`local-book-data`) during dev and preview without
 * copying copyrighted material into `public/` or committing it to Git.
 */
function localBookAssetsPlugin(basePath: string): Plugin {
  const rootDir = __dirname;
  const basePrefix = basePath === '/' ? '' : basePath.replace(/\/+$/, '');
  const mounts: Array<{ prefix: string; dir: string }> = [
    { prefix: '/book-assets/images/', dir: path.join(rootDir, '5fzmlxy5_files', 'OEBPS', 'images') },
    { prefix: '/local-book-data/', dir: path.join(rootDir, 'local-book-data') },
  ];

  const mimeTypes: Record<string, string> = {
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.svg': 'image/svg+xml',
  };

  const attach = (middlewares: { use: (fn: (req: { url?: string }, res: { statusCode: number; setHeader: (k: string, v: string) => void; end: (data: Buffer | string) => void }, next: () => void) => void) => void }) => {
    middlewares.use((req, res, next) => {
      const reqPath = (req.url ?? '').split('?')[0];
      const normalizedPath =
        basePrefix && reqPath.startsWith(`${basePrefix}/`)
          ? reqPath.slice(basePrefix.length)
          : reqPath;

      for (const mount of mounts) {
        if (!normalizedPath.startsWith(mount.prefix)) continue;
        const rel = decodeURIComponent(normalizedPath.slice(mount.prefix.length));
        const resolved = path.resolve(mount.dir, rel);
        // Prevent directory traversal outside the mounted folder
        if (!resolved.startsWith(path.resolve(mount.dir) + path.sep) && resolved !== path.resolve(mount.dir)) {
          res.statusCode = 403;
          res.end('Forbidden');
          return;
        }
        if (fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
          const ext = path.extname(resolved).toLowerCase();
          res.setHeader('Content-Type', mimeTypes[ext] ?? 'application/octet-stream');
          res.end(fs.readFileSync(resolved));
          return;
        }
      }
      next();
    });
  };

  return {
    name: 'local-book-assets',
    configureServer(server) {
      attach(server.middlewares);
    },
    configurePreviewServer(server) {
      attach(server.middlewares);
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const base = normalizeBasePath(process.env.VITE_BASE_PATH ?? env.VITE_BASE_PATH);

  return {
    base,
    plugins: [react(), tailwindcss(), localBookAssetsPlugin(base)],
    server: {
      host: true,
      port: 5173,
    },
    preview: {
      host: true,
      port: 4173,
    },
  };
});
