import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createCmsMiddleware } from './cmsCore';
import { ROUTE_SEO } from '../src/utils/seo';
import type { PageRoute } from '../src/types/routes';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || '0.0.0.0';

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.woff2': 'font/woff2',
  '.map': 'application/json; charset=utf-8',
};

const cmsHandler = createCmsMiddleware({ rootDir });

function applySecurityHeaders(res: http.ServerResponse) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
}

function escapeHtmlAttr(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function injectRouteSeoHtml(html: string, routePath: string, req: http.IncomingMessage): string {
  const cleanRoute = (routePath.replace(/\/+$/, '') || '/') as PageRoute;
  const seo = ROUTE_SEO[cleanRoute] || ROUTE_SEO['/'];
  const canonicalPath = cleanRoute === '/' ? '/' : cleanRoute;
  const hostHeader = req.headers.host || '';
  const protoHeader = req.headers['x-forwarded-proto'];
  const proto =
    typeof protoHeader === 'string' && protoHeader.split(',')[0].trim().toLowerCase() === 'https'
      ? 'https'
      : 'http';
  const baseUrl = process.env.SITE_URL?.trim().replace(/\/+$/, '') || (hostHeader ? `${proto}://${hostHeader}` : '');
  const fullCanonical = baseUrl ? `${baseUrl}${canonicalPath}` : canonicalPath;
  const fullImage = baseUrl ? `${baseUrl}${seo.image}` : seo.image;

  return html
    .replace(/<title>[^<]*<\/title>/, `<title>${escapeHtmlAttr(seo.title)}</title>`)
    .replace(
      /(<meta\s+name="description"\s+content=")[^"]*("\s*\/>)/s,
      `$1${escapeHtmlAttr(seo.description)}$2`
    )
    .replace(
      /(<meta\s+name="robots"\s+content=")[^"]*("\s*\/>)/s,
      `$1${escapeHtmlAttr(seo.robots)}$2`
    )
    .replace(
      /(<link\s+rel="canonical"\s+href=")[^"]*("\s*\/>)/s,
      `$1${escapeHtmlAttr(fullCanonical)}$2`
    )
    .replace(
      /(<meta\s+property="og:title"\s+content=")[^"]*("\s*\/>)/s,
      `$1${escapeHtmlAttr(seo.title)}$2`
    )
    .replace(
      /(<meta\s+property="og:description"\s+content=")[^"]*("\s*\/>)/s,
      `$1${escapeHtmlAttr(seo.description)}$2`
    )
    .replace(
      /(<meta\s+property="og:image"\s+content=")[^"]*("\s*\/>)/s,
      `$1${escapeHtmlAttr(fullImage)}$2`
    )
    .replace(
      /(<meta\s+name="twitter:title"\s+content=")[^"]*("\s*\/>)/s,
      `$1${escapeHtmlAttr(seo.title)}$2`
    )
    .replace(
      /(<meta\s+name="twitter:description"\s+content=")[^"]*("\s*\/>)/s,
      `$1${escapeHtmlAttr(seo.description)}$2`
    )
    .replace(
      /(<meta\s+name="twitter:image"\s+content=")[^"]*("\s*\/>)/s,
      `$1${escapeHtmlAttr(fullImage)}$2`
    );
}

function serveStaticFile(
  req: http.IncomingMessage,
  res: http.ServerResponse,
  filePath: string,
  cacheControl: string
) {
  const ext = path.extname(filePath).toLowerCase();
  res.statusCode = 200;
  res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
  res.setHeader('Cache-Control', cacheControl);
  if ((req.method || 'GET').toUpperCase() === 'HEAD') {
    res.end();
    return;
  }
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer((req, res) => {
  applySecurityHeaders(res);

  cmsHandler(req, res, () => {
    const rawUrl = (req.url || '/').split('?')[0];
    let decodedPath = '/';
    try {
      decodedPath = decodeURIComponent(rawUrl);
    } catch {
      res.statusCode = 400;
      res.end('Bad Request');
      return;
    }

    const relativePath = decodedPath.replace(/^\/+/, '');
    const candidatePath = path.resolve(distDir, relativePath || 'index.html');

    // Prevent directory traversal outside dist/
    if (candidatePath !== distDir && !candidatePath.startsWith(distDir + path.sep)) {
      res.statusCode = 403;
      res.end('Forbidden');
      return;
    }

    if (
      decodedPath !== '/' &&
      fs.existsSync(candidatePath) &&
      fs.statSync(candidatePath).isFile()
    ) {
      const isHtml = path.extname(candidatePath).toLowerCase() === '.html';
      const isHashedOrAsset = decodedPath.startsWith('/assets/');
      const cacheControl = isHtml
        ? 'no-cache'
        : isHashedOrAsset
          ? 'public, max-age=31536000, immutable'
          : 'public, max-age=3600';
      serveStaticFile(req, res, candidatePath, cacheControl);
      return;
    }

    // SPA fallback to dist/index.html with server-rendered route metadata
    const indexPath = path.join(distDir, 'index.html');
    if (fs.existsSync(indexPath)) {
      const rawHtml = fs.readFileSync(indexPath, 'utf-8');
      const renderedHtml = injectRouteSeoHtml(rawHtml, decodedPath, req);
      res.statusCode = 200;
      res.setHeader('Content-Type', MIME_TYPES['.html']);
      res.setHeader('Cache-Control', 'no-cache');
      if ((req.method || 'GET').toUpperCase() === 'HEAD') {
        res.end();
        return;
      }
      res.end(renderedHtml);
      return;
    }

    res.statusCode = 404;
    res.end('Not Found');
  });
});

server.listen(port, host, () => {
  console.log(`XD Leather production server running at http://${host}:${port}`);
});

const shutdown = () => {
  server.close(() => {
    process.exit(0);
  });
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
