import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { ATELIER_PRODUCTS, BUNDLES, type ProductItem } from '../src/data/catalog';

export interface StoreProductRecord extends ProductItem {
  stock: number;
  status: 'active' | 'sold_out' | 'draft';
  views: number;
  addToCarts: number;
  purchases: number;
  revenue: number;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  items: {
    productId: string;
    name: string;
    colorway: string;
    price: number;
    quantity: number;
  }[];
  total: number;
  status: 'New' | 'Crafting' | 'Dispatched' | 'Delivered';
}

export interface BespokeInquiryRecord {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  pieceType: string;
  monogram: string;
  notes: string;
  status: 'Pending' | 'Quoted' | 'Approved' | 'Completed';
}

export interface SubscriberRecord {
  email: string;
  subscribedAt: string;
}

export interface StoreDatabase {
  products: StoreProductRecord[];
  orders: OrderRecord[];
  inquiries: BespokeInquiryRecord[];
  subscribers: SubscriberRecord[];
}

interface AuthRecord {
  salt: string;
  passwordHash: string;
  sessionSecret: string;
  mustChangePassword: boolean;
  updatedAt: string;
}

const SESSION_COOKIE_NAME = 'xd_admin_session';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const MAX_LOGIN_FAILURES = 5;
const LOGIN_LOCKOUT_MS = 15 * 60 * 1000;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_ORDER_STATUSES = new Set<OrderRecord['status']>([
  'New',
  'Crafting',
  'Dispatched',
  'Delivered',
]);
const ALLOWED_INQUIRY_STATUSES = new Set<BespokeInquiryRecord['status']>([
  'Pending',
  'Quoted',
  'Approved',
  'Completed',
]);
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const UPLOAD_MIME_TYPES: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

const BASELINE_METRICS: Record<
  string,
  { stock: number; views: number; addToCarts: number; purchases: number }
> = {
  'fikile-crossbody': { stock: 9, views: 412, addToCarts: 84, purchases: 27 },
  'bundle-homegoing': { stock: 5, views: 348, addToCarts: 61, purchases: 19 },
  'thandiwe-bucket': { stock: 7, views: 295, addToCarts: 52, purchases: 16 },
  'bundle-sebenza': { stock: 6, views: 264, addToCarts: 45, purchases: 15 },
  'bundle-phandle': { stock: 8, views: 229, addToCarts: 39, purchases: 14 },
  'bundle-julile': { stock: 12, views: 278, addToCarts: 56, purchases: 22 },
  'cardholder-duo': { stock: 18, views: 310, addToCarts: 74, purchases: 34 },
  'heritage-journal-cover': { stock: 11, views: 215, addToCarts: 43, purchases: 18 },
  'artisan-watch-straps': { stock: 14, views: 190, addToCarts: 34, purchases: 12 },
  'literary-bookmarks': { stock: 28, views: 242, addToCarts: 68, purchases: 41 },
  'mmathapelo-tote': { stock: 4, views: 176, addToCarts: 29, purchases: 9 },
  'executive-laptop-brief': { stock: 5, views: 188, addToCarts: 31, purchases: 11 },
  'everyday-wrist-clutch': { stock: 10, views: 154, addToCarts: 28, purchases: 10 },
  'round-sculptural-bag': { stock: 3, views: 204, addToCarts: 41, purchases: 13 },
  'artisan-leather-apron': { stock: 6, views: 132, addToCarts: 19, purchases: 6 },
  'handcrafted-dress-belt': { stock: 15, views: 168, addToCarts: 36, purchases: 16 },
};

function createInitialDatabase(): StoreDatabase {
  const seen = new Set<string>();
  const combined: ProductItem[] = [];
  for (const item of [...ATELIER_PRODUCTS, ...BUNDLES]) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      combined.push(item);
    }
  }

  const products: StoreProductRecord[] = combined.map((item) => {
    const m = BASELINE_METRICS[item.id] ?? {
      stock: 8,
      views: 120,
      addToCarts: 18,
      purchases: 5,
    };
    return {
      ...item,
      stock: m.stock,
      status: m.stock > 0 ? 'active' : 'sold_out',
      views: m.views,
      addToCarts: m.addToCarts,
      purchases: m.purchases,
      revenue: m.purchases * item.price,
    };
  });

  const orders: OrderRecord[] = [
    {
      id: 'XD-1042',
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      customerName: 'Nomsa M.',
      customerEmail: 'nomsa.m@example.co.za',
      customerPhone: '082 555 0142',
      deliveryAddress: '45 Rivonia Rd, Sandton, Johannesburg',
      items: [
        {
          productId: 'bundle-homegoing',
          name: 'Homegoing',
          colorway: 'Two-Toned Cognac & Black',
          price: 2575,
          quantity: 1,
        },
      ],
      total: 2575,
      status: 'Dispatched',
    },
    {
      id: 'XD-1043',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      customerName: 'Thato K.',
      customerEmail: 'thato.k@example.co.za',
      customerPhone: '073 555 0198',
      deliveryAddress: '18 Kloof St, Gardens, Cape Town',
      items: [
        {
          productId: 'fikile-crossbody',
          name: 'Fikile',
          colorway: 'Classic Black',
          price: 1650,
          quantity: 1,
        },
        {
          productId: 'cardholder-duo',
          name: '2-Slot Pocket Cardholder',
          colorway: 'Olive Moss',
          price: 420,
          quantity: 1,
        },
      ],
      total: 2070,
      status: 'Crafting',
    },
  ];

  const inquiries: BespokeInquiryRecord[] = [
    {
      id: 'INQ-201',
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
      name: 'Lerato D.',
      email: 'lerato.d@example.co.za',
      pieceType: 'Personalised Bible or Journal Cover',
      monogram: 'L.D. 2026',
      notes: 'Saddle Tan hide, standard study Bible 23cm x 16cm.',
      status: 'Quoted',
    },
  ];

  const subscribers: SubscriberRecord[] = [
    { email: 'nomsa.m@example.co.za', subscribedAt: new Date(Date.now() - 86400000 * 5).toISOString() },
    { email: 'sipho.n@example.co.za', subscribedAt: new Date(Date.now() - 86400000 * 2).toISOString() },
  ];

  return { products, orders, inquiries, subscribers };
}

function sanitizeText(val: unknown, maxLen: number): string {
  return String(val ?? '')
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;
    let settled = false;
    req.on('data', (chunk: Buffer) => {
      if (settled) return;
      totalBytes += chunk.length;
      if (totalBytes > 8 * 1024 * 1024) {
        settled = true;
        reject(new Error('Payload too large'));
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (settled) return;
      try {
        const raw = Buffer.concat(chunks).toString('utf-8');
        resolve(raw ? (JSON.parse(raw) as Record<string, unknown>) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', (err) => {
      if (!settled) reject(err);
    });
  });
}

function sendJson(res: ServerResponse, statusCode: number, data: unknown) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}

function getClientIp(req: IncomingMessage): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'local';
}

function isHttpsRequest(req: IncomingMessage): boolean {
  const proto = req.headers['x-forwarded-proto'];
  if (typeof proto === 'string' && proto.split(',')[0].trim().toLowerCase() === 'https') {
    return true;
  }
  return Boolean((req.socket as { encrypted?: boolean } | undefined)?.encrypted);
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    const key = part.slice(0, eq).trim();
    const val = part.slice(eq + 1).trim();
    if (key) out[key] = decodeURIComponent(val);
  }
  return out;
}

function hashPassword(password: string, saltHex: string): string {
  return crypto.scryptSync(password, saltHex, 64).toString('hex');
}

function verifyPassword(password: string, auth: AuthRecord): boolean {
  const candidate = crypto.scryptSync(password, auth.salt, 64);
  const stored = Buffer.from(auth.passwordHash, 'hex');
  if (candidate.length !== stored.length) return false;
  return crypto.timingSafeEqual(candidate, stored);
}

function signSessionToken(sessionSecret: string): string {
  const payload = {
    role: 'owner',
    exp: Date.now() + SESSION_TTL_MS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto.createHmac('sha256', sessionSecret).update(payloadB64).digest('hex');
  return `${payloadB64}.${sig}`;
}

function verifySessionToken(token: string | undefined, sessionSecret: string): boolean {
  if (!token) return false;
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return false;
  const payloadB64 = token.slice(0, dotIdx);
  const sigHex = token.slice(dotIdx + 1);
  if (!/^[a-f0-9]{64}$/i.test(sigHex)) return false;

  const expectedSig = crypto.createHmac('sha256', sessionSecret).update(payloadB64).digest();
  const providedSig = Buffer.from(sigHex, 'hex');
  if (expectedSig.length !== providedSig.length) return false;
  if (!crypto.timingSafeEqual(expectedSig, providedSig)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf-8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'owner' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function hasValidImageMagicBytes(buf: Buffer, ext: string): boolean {
  if (buf.length < 12) return false;
  if (ext === 'png') {
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (ext === 'jpg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (ext === 'webp') {
    return (
      buf.slice(0, 4).toString('ascii') === 'RIFF' &&
      buf.slice(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

export function createCmsMiddleware(options: { rootDir: string }) {
  const { rootDir } = options;

  const getDataDir = () =>
    process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(rootDir, 'data');
  const getStorePath = () => path.join(getDataDir(), 'store.json');
  const getAuthPath = () => path.join(getDataDir(), 'auth.json');
  const getUploadDir = () => path.join(getDataDir(), 'uploads');
  const getLegacyUploadDir = () => path.join(rootDir, 'public', 'assets', 'uploads');

  const loginAttempts = new Map<string, { failures: number; lockedUntil: number }>();
  const publicWriteBuckets = new Map<string, { count: number; resetAt: number }>();

  const checkPublicWriteLimit = (ip: string): boolean => {
    const now = Date.now();
    const bucket = publicWriteBuckets.get(ip);
    if (!bucket || bucket.resetAt <= now) {
      publicWriteBuckets.set(ip, { count: 1, resetAt: now + 60_000 });
      return true;
    }
    if (bucket.count >= 30) {
      return false;
    }
    bucket.count += 1;
    return true;
  };

  const loadAuth = (): AuthRecord => {
    const authPath = getAuthPath();
    fs.mkdirSync(path.dirname(authPath), { recursive: true });
    if (!fs.existsSync(authPath)) {
      const salt = crypto.randomBytes(16).toString('hex');
      const envPass = process.env.ADMIN_INITIAL_PASSWORD?.trim();
      const seedPassword = envPass && envPass.length >= 8 ? envPass : 'XDLeather@2020';
      const initial: AuthRecord = {
        salt,
        passwordHash: hashPassword(seedPassword, salt),
        sessionSecret: crypto.randomBytes(32).toString('hex'),
        mustChangePassword: !envPass,
        updatedAt: new Date().toISOString(),
      };
      fs.writeFileSync(authPath, JSON.stringify(initial, null, 2), 'utf-8');
      return initial;
    }
    const raw = fs.readFileSync(authPath, 'utf-8');
    return JSON.parse(raw) as AuthRecord;
  };

  const saveAuth = (auth: AuthRecord) => {
    const authPath = getAuthPath();
    fs.mkdirSync(path.dirname(authPath), { recursive: true });
    fs.writeFileSync(authPath, JSON.stringify(auth, null, 2), 'utf-8');
  };

  const loadDb = (): StoreDatabase => {
    const storePath = getStorePath();
    fs.mkdirSync(path.dirname(storePath), { recursive: true });
    if (!fs.existsSync(storePath)) {
      const seed = createInitialDatabase();
      fs.writeFileSync(storePath, JSON.stringify(seed, null, 2), 'utf-8');
      return seed;
    }
    try {
      const raw = fs.readFileSync(storePath, 'utf-8');
      return JSON.parse(raw) as StoreDatabase;
    } catch {
      const seed = createInitialDatabase();
      fs.writeFileSync(storePath, JSON.stringify(seed, null, 2), 'utf-8');
      return seed;
    }
  };

  const saveDb = (db: StoreDatabase) => {
    const storePath = getStorePath();
    fs.mkdirSync(path.dirname(storePath), { recursive: true });
    fs.writeFileSync(storePath, JSON.stringify(db, null, 2), 'utf-8');
  };

  const setSessionCookie = (
    req: IncomingMessage,
    res: ServerResponse,
    token: string,
    maxAgeSeconds: number
  ) => {
    const secureAttr = isHttpsRequest(req) ? '; Secure' : '';
    res.setHeader(
      'Set-Cookie',
      `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAgeSeconds}${secureAttr}`
    );
  };

  const isAuthenticated = (req: IncomingMessage, auth: AuthRecord): boolean => {
    const cookies = parseCookies(req.headers.cookie);
    return verifySessionToken(cookies[SESSION_COOKIE_NAME], auth.sessionSecret);
  };

  const requireAdmin = (
    req: IncomingMessage,
    res: ServerResponse,
    auth: AuthRecord
  ): boolean => {
    if (!isAuthenticated(req, auth)) {
      sendJson(res, 401, { error: 'Owner authentication required.' });
      return false;
    }
    return true;
  };

  return async (
    req: IncomingMessage & { url?: string; method?: string },
    res: ServerResponse,
    next: () => void
  ) => {
    const urlPath = (req.url || '').split('?')[0];
    const method = (req.method || 'GET').toUpperCase();

    // Dynamic XML sitemap for search engine crawlers
    if (urlPath === '/sitemap.xml' && (method === 'GET' || method === 'HEAD')) {
      const configuredBase = process.env.SITE_URL?.trim().replace(/\/+$/, '');
      const proto = isHttpsRequest(req) ? 'https' : 'http';
      const hostHeader = req.headers.host || '127.0.0.1:5173';
      const baseUrl = configuredBase || `${proto}://${hostHeader}`;
      const urls = [
        { path: '/', changefreq: 'weekly', priority: '1.0' },
        { path: '/shop', changefreq: 'daily', priority: '0.9' },
        { path: '/craft', changefreq: 'monthly', priority: '0.8' },
        { path: '/maker', changefreq: 'monthly', priority: '0.8' },
        { path: '/bespoke', changefreq: 'monthly', priority: '0.85' },
        { path: '/stories', changefreq: 'monthly', priority: '0.75' },
      ];
      const xml =
        `<?xml version="1.0" encoding="UTF-8"?>\n` +
        `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
        urls
          .map(
            (u) =>
              `  <url>\n    <loc>${baseUrl}${u.path}</loc>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
          )
          .join('\n') +
        `\n</urlset>\n`;
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      if (method === 'HEAD') {
        res.end();
        return;
      }
      res.end(xml);
      return;
    }

    // Health check endpoint for cloud load balancers / containers
    if (urlPath === '/healthz' && (method === 'GET' || method === 'HEAD')) {
      if (method === 'HEAD') {
        res.statusCode = 200;
        res.end();
        return;
      }
      sendJson(res, 200, { ok: true, service: 'xd-leather-accessories' });
      return;
    }

    // Serve dynamically uploaded product photos from persistent DATA_DIR/uploads
    if (urlPath.startsWith('/assets/uploads/') && (method === 'GET' || method === 'HEAD')) {
      const safeName = path.basename(decodeURIComponent(urlPath.slice('/assets/uploads/'.length)));
      if (!safeName || safeName === '.' || safeName === '..') {
        res.statusCode = 404;
        res.end('Not found');
        return;
      }
      const candidates = [
        path.join(getUploadDir(), safeName),
        path.join(getLegacyUploadDir(), safeName),
      ];
      const hit = candidates.find((p) => fs.existsSync(p) && fs.statSync(p).isFile());
      if (!hit) {
        res.statusCode = 404;
        res.end('Not found');
        return;
      }
      const ext = path.extname(safeName).toLowerCase();
      res.statusCode = 200;
      res.setHeader('Content-Type', UPLOAD_MIME_TYPES[ext] || 'application/octet-stream');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      if (method === 'HEAD') {
        res.end();
        return;
      }
      fs.createReadStream(hit).pipe(res);
      return;
    }

    if (!urlPath.startsWith('/api/')) {
      next();
      return;
    }

    const clientIp = getClientIp(req);

    try {
      const auth = loadAuth();

      // PUBLIC: GET /api/store (Active public catalog only, no PII or private metrics)
      if (urlPath === '/api/store' && method === 'GET') {
        const db = loadDb();
        const publicProducts = db.products
          .filter((p) => p.status !== 'draft')
          .map(({ views: _v, addToCarts: _a, purchases: _p, revenue: _r, ...pub }) => pub);
        sendJson(res, 200, { products: publicProducts });
        return;
      }

      // AUTH: GET /api/admin/session
      if (urlPath === '/api/admin/session' && method === 'GET') {
        const authenticated = isAuthenticated(req, auth);
        sendJson(res, 200, {
          authenticated,
          mustChangePassword: authenticated ? auth.mustChangePassword : false,
        });
        return;
      }

      // AUTH: POST /api/admin/login
      if (urlPath === '/api/admin/login' && method === 'POST') {
        const now = Date.now();
        const record = loginAttempts.get(clientIp);
        if (record && record.lockedUntil > now) {
          const mins = Math.max(1, Math.ceil((record.lockedUntil - now) / 60_000));
          sendJson(res, 429, {
            error: `Too many failed attempts. Please try again in ${mins} minute(s).`,
          });
          return;
        }

        const body = await readJsonBody(req);
        const password = String(body.password || '');
        if (!password || !verifyPassword(password, auth)) {
          const prev = record && record.lockedUntil <= now ? record : { failures: 0, lockedUntil: 0 };
          const failures = prev.failures + 1;
          const lockedUntil = failures >= MAX_LOGIN_FAILURES ? now + LOGIN_LOCKOUT_MS : 0;
          loginAttempts.set(clientIp, { failures, lockedUntil });
          if (lockedUntil > 0) {
            sendJson(res, 429, {
              error: 'Too many failed attempts. Portal locked for 15 minutes.',
            });
          } else {
            sendJson(res, 401, { error: 'Incorrect password.' });
          }
          return;
        }

        loginAttempts.delete(clientIp);
        const token = signSessionToken(auth.sessionSecret);
        setSessionCookie(req, res, token, SESSION_TTL_MS / 1000);
        sendJson(res, 200, {
          ok: true,
          mustChangePassword: auth.mustChangePassword,
        });
        return;
      }

      // AUTH: POST /api/admin/logout
      if (urlPath === '/api/admin/logout' && method === 'POST') {
        setSessionCookie(req, res, '', 0);
        sendJson(res, 200, { ok: true });
        return;
      }

      // AUTH PROTECTED: POST /api/admin/change-password
      if (urlPath === '/api/admin/change-password' && method === 'POST') {
        if (!requireAdmin(req, res, auth)) return;
        const body = await readJsonBody(req);
        const currentPassword = String(body.currentPassword || '');
        const newPassword = String(body.newPassword || '');

        if (!verifyPassword(currentPassword, auth)) {
          sendJson(res, 401, { error: 'Current password is incorrect.' });
          return;
        }
        if (
          newPassword.length < 8 ||
          !/[A-Za-z]/.test(newPassword) ||
          !/\d/.test(newPassword)
        ) {
          sendJson(res, 400, {
            error: 'New password must be at least 8 characters and include letters and numbers.',
          });
          return;
        }

        const newSalt = crypto.randomBytes(16).toString('hex');
        const nextAuth: AuthRecord = {
          salt: newSalt,
          passwordHash: hashPassword(newPassword, newSalt),
          sessionSecret: crypto.randomBytes(32).toString('hex'),
          mustChangePassword: false,
          updatedAt: new Date().toISOString(),
        };
        saveAuth(nextAuth);

        const freshToken = signSessionToken(nextAuth.sessionSecret);
        setSessionCookie(req, res, freshToken, SESSION_TTL_MS / 1000);
        sendJson(res, 200, { ok: true });
        return;
      }

      // PROTECTED: GET /api/admin/store
      if (urlPath === '/api/admin/store' && method === 'GET') {
        if (!requireAdmin(req, res, auth)) return;
        const db = loadDb();
        sendJson(res, 200, db);
        return;
      }

      // PROTECTED: POST /api/upload
      if (urlPath === '/api/upload' && method === 'POST') {
        if (!requireAdmin(req, res, auth)) return;
        const body = await readJsonBody(req);
        const dataUrl = String(body.dataUrl || '');
        const filename = String(body.filename || 'product.jpg');
        const match = /^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/i.exec(dataUrl);
        if (!match) {
          sendJson(res, 400, { error: 'Invalid image format. Please use PNG, JPG, or WEBP.' });
          return;
        }
        const ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
        const buffer = Buffer.from(match[2], 'base64');
        if (buffer.length > MAX_UPLOAD_BYTES || !hasValidImageMagicBytes(buffer, ext)) {
          sendJson(res, 400, {
            error: 'Image must be a valid PNG, JPG, or WEBP file up to 5MB.',
          });
          return;
        }

        const safeBase = filename
          .replace(/\.[^.]+$/, '')
          .replace(/[^a-zA-Z0-9_-]/g, '-')
          .slice(0, 40);
        const outName = `${Date.now()}-${safeBase || 'item'}.${ext}`;
        const uploadDir = getUploadDir();
        fs.mkdirSync(uploadDir, { recursive: true });
        fs.writeFileSync(path.join(uploadDir, outName), buffer);
        sendJson(res, 201, { url: `/assets/uploads/${outName}` });
        return;
      }

      // PROTECTED: POST /api/products
      if (urlPath === '/api/products' && method === 'POST') {
        if (!requireAdmin(req, res, auth)) return;
        const body = await readJsonBody(req);
        const db = loadDb();
        const name = sanitizeText(body.name, 80);
        const price = Number(body.price || 0);
        if (!name || Number.isNaN(price) || price <= 0) {
          sendJson(res, 400, { error: 'Product name and valid ZAR price are required.' });
          return;
        }
        const slug = name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');
        const id = `${slug || 'piece'}-${Date.now().toString().slice(-4)}`;
        const stock = Math.max(0, Math.min(999, Number(body.stock ?? 5)));
        const image = sanitizeText(body.image, 220) || '/assets/hero-thandiwe-bag.jpg';
        const record: StoreProductRecord = {
          id,
          name,
          subtitle: sanitizeText(body.subtitle, 100) || 'Full-Grain South African Hide',
          category: (body.category as StoreProductRecord['category']) || 'Bags',
          price,
          priceDisplay: `R${price}`,
          image,
          gallery: Array.isArray(body.gallery)
            ? (body.gallery as string[]).map((g) => sanitizeText(g, 220)).filter(Boolean)
            : [image],
          description:
            sanitizeText(body.description, 500) ||
            'Handcrafted from genuine full-grain South African cowhide in our Johannesburg workshop.',
          leatherNotes:
            sanitizeText(body.leatherNotes, 140) ||
            'Full-grain cowhide with solid brass hardware.',
          dimensions: sanitizeText(body.dimensions, 80) || 'Standard Atelier Size',
          colorways: Array.isArray(body.colorways)
            ? (body.colorways as string[]).map((c) => sanitizeText(c, 40)).filter(Boolean)
            : ['Classic Black', 'Cognac'],
          badge: body.badge ? sanitizeText(body.badge, 32) : undefined,
          stock,
          status:
            (body.status as StoreProductRecord['status']) ||
            (stock > 0 ? 'active' : 'sold_out'),
          views: 0,
          addToCarts: 0,
          purchases: 0,
          revenue: 0,
        };
        db.products.unshift(record);
        saveDb(db);
        sendJson(res, 201, record);
        return;
      }

      // PROTECTED: PUT /api/products/:id or DELETE /api/products/:id
      if (urlPath.startsWith('/api/products/')) {
        if (!requireAdmin(req, res, auth)) return;
        const id = decodeURIComponent(urlPath.slice('/api/products/'.length));
        const db = loadDb();
        const idx = db.products.findIndex((p) => p.id === id);
        if (idx === -1) {
          sendJson(res, 404, { error: 'Product not found' });
          return;
        }

        if (method === 'PUT') {
          const body = await readJsonBody(req);
          const current = db.products[idx];
          const nextPrice =
            body.price !== undefined ? Math.max(1, Number(body.price)) : current.price;
          const nextStock =
            body.stock !== undefined
              ? Math.max(0, Math.min(999, Number(body.stock)))
              : current.stock;
          const updated: StoreProductRecord = {
            ...current,
            name: body.name !== undefined ? sanitizeText(body.name, 80) : current.name,
            subtitle:
              body.subtitle !== undefined ? sanitizeText(body.subtitle, 100) : current.subtitle,
            category:
              body.category !== undefined
                ? (body.category as StoreProductRecord['category'])
                : current.category,
            price: nextPrice,
            priceDisplay: `R${nextPrice}`,
            image: body.image !== undefined ? sanitizeText(body.image, 220) : current.image,
            description:
              body.description !== undefined
                ? sanitizeText(body.description, 500)
                : current.description,
            leatherNotes:
              body.leatherNotes !== undefined
                ? sanitizeText(body.leatherNotes, 140)
                : current.leatherNotes,
            dimensions:
              body.dimensions !== undefined
                ? sanitizeText(body.dimensions, 80)
                : current.dimensions,
            colorways: Array.isArray(body.colorways)
              ? (body.colorways as string[]).map((c) => sanitizeText(c, 40)).filter(Boolean)
              : current.colorways,
            badge:
              body.badge !== undefined ? sanitizeText(body.badge, 32) || undefined : current.badge,
            stock: nextStock,
            status:
              body.status !== undefined
                ? (body.status as StoreProductRecord['status'])
                : current.status,
          };
          db.products[idx] = updated;
          saveDb(db);
          sendJson(res, 200, updated);
          return;
        }

        if (method === 'DELETE') {
          db.products.splice(idx, 1);
          saveDb(db);
          sendJson(res, 200, { deleted: id });
          return;
        }
      }

      // PUBLIC: POST /api/track
      if (urlPath === '/api/track' && method === 'POST') {
        const body = await readJsonBody(req);
        const productId = sanitizeText(body.productId, 80);
        const event = sanitizeText(body.event, 32);
        const db = loadDb();
        const item = db.products.find((p) => p.id === productId);
        if (item && (event === 'view' || event === 'add_to_cart')) {
          if (event === 'view') item.views += 1;
          if (event === 'add_to_cart') item.addToCarts += 1;
          saveDb(db);
        }
        sendJson(res, 200, { ok: true });
        return;
      }

      // PUBLIC: POST /api/orders (authoritative server-side price & stock lookup)
      if (urlPath === '/api/orders' && method === 'POST') {
        if (!checkPublicWriteLimit(clientIp)) {
          sendJson(res, 429, { error: 'Too many requests. Please wait a moment.' });
          return;
        }
        const body = await readJsonBody(req);
        const customerName = sanitizeText(body.customerName, 80);
        const customerEmail = sanitizeText(body.customerEmail, 120).toLowerCase();
        const customerPhone = sanitizeText(body.customerPhone, 30);
        const deliveryAddress = sanitizeText(body.deliveryAddress, 240);
        const rawItems = Array.isArray(body.items) ? body.items : [];

        if (
          !customerName ||
          !EMAIL_REGEX.test(customerEmail) ||
          !customerPhone ||
          !deliveryAddress ||
          rawItems.length === 0
        ) {
          sendJson(res, 400, {
            error: 'Complete customer delivery details and items are required.',
          });
          return;
        }

        const db = loadDb();
        const verifiedItems: OrderRecord['items'] = [];

        for (const rawLine of rawItems as Array<Record<string, unknown>>) {
          const productId = sanitizeText(rawLine.productId, 80);
          const qty = Math.floor(Number(rawLine.quantity || 0));
          if (!productId || Number.isNaN(qty) || qty < 1 || qty > 50) {
            sendJson(res, 400, { error: 'Invalid cart item quantity.' });
            return;
          }
          const catalogItem = db.products.find(
            (prod) => prod.id === productId && prod.status !== 'draft'
          );
          if (!catalogItem) {
            sendJson(res, 400, { error: `Unknown or unavailable product: ${productId}` });
            return;
          }
          verifiedItems.push({
            productId: catalogItem.id,
            name: catalogItem.name,
            colorway: sanitizeText(rawLine.colorway, 40) || 'Signature Hide',
            price: catalogItem.price,
            quantity: qty,
          });
        }

        let total = 0;
        for (const line of verifiedItems) {
          const p = db.products.find((prod) => prod.id === line.productId);
          if (p) {
            p.purchases += line.quantity;
            p.revenue += line.price * line.quantity;
            p.stock = Math.max(0, p.stock - line.quantity);
            if (p.stock === 0) p.status = 'sold_out';
          }
          total += line.price * line.quantity;
        }

        const order: OrderRecord = {
          id: `XD-${1044 + db.orders.length}`,
          createdAt: new Date().toISOString(),
          customerName,
          customerEmail,
          customerPhone,
          deliveryAddress,
          items: verifiedItems,
          total,
          status: 'New',
        };
        db.orders.unshift(order);
        saveDb(db);
        sendJson(res, 201, {
          id: order.id,
          createdAt: order.createdAt,
          customerName: order.customerName,
          items: order.items,
          total: order.total,
          status: order.status,
        });
        return;
      }

      // PROTECTED: PATCH /api/orders/:id
      if (urlPath.startsWith('/api/orders/') && method === 'PATCH') {
        if (!requireAdmin(req, res, auth)) return;
        const id = decodeURIComponent(urlPath.slice('/api/orders/'.length));
        const body = await readJsonBody(req);
        const nextStatus = body.status as OrderRecord['status'];
        if (!ALLOWED_ORDER_STATUSES.has(nextStatus)) {
          sendJson(res, 400, { error: 'Invalid order status.' });
          return;
        }
        const db = loadDb();
        const order = db.orders.find((o) => o.id === id);
        if (!order) {
          sendJson(res, 404, { error: 'Order not found' });
          return;
        }
        order.status = nextStatus;
        saveDb(db);
        sendJson(res, 200, order);
        return;
      }

      // PUBLIC: POST /api/inquiries
      if (urlPath === '/api/inquiries' && method === 'POST') {
        if (!checkPublicWriteLimit(clientIp)) {
          sendJson(res, 429, { error: 'Too many requests. Please wait a moment.' });
          return;
        }
        const body = await readJsonBody(req);
        const name = sanitizeText(body.name, 80);
        const email = sanitizeText(body.email, 120).toLowerCase();
        if (!name || !EMAIL_REGEX.test(email)) {
          sendJson(res, 400, { error: 'Valid name and email address required.' });
          return;
        }
        const db = loadDb();
        const inquiry: BespokeInquiryRecord = {
          id: `INQ-${202 + db.inquiries.length}`,
          createdAt: new Date().toISOString(),
          name,
          email,
          pieceType: sanitizeText(body.pieceType, 80) || 'Bespoke Piece',
          monogram: sanitizeText(body.monogram, 60),
          notes: sanitizeText(body.notes, 500),
          status: 'Pending',
        };
        db.inquiries.unshift(inquiry);
        saveDb(db);
        sendJson(res, 201, { id: inquiry.id, status: inquiry.status });
        return;
      }

      // PROTECTED: PATCH /api/inquiries/:id
      if (urlPath.startsWith('/api/inquiries/') && method === 'PATCH') {
        if (!requireAdmin(req, res, auth)) return;
        const id = decodeURIComponent(urlPath.slice('/api/inquiries/'.length));
        const body = await readJsonBody(req);
        const nextStatus = body.status as BespokeInquiryRecord['status'];
        if (!ALLOWED_INQUIRY_STATUSES.has(nextStatus)) {
          sendJson(res, 400, { error: 'Invalid inquiry status.' });
          return;
        }
        const db = loadDb();
        const inquiry = db.inquiries.find((q) => q.id === id);
        if (!inquiry) {
          sendJson(res, 404, { error: 'Inquiry not found' });
          return;
        }
        inquiry.status = nextStatus;
        saveDb(db);
        sendJson(res, 200, inquiry);
        return;
      }

      // PUBLIC: POST /api/subscribers
      if (urlPath === '/api/subscribers' && method === 'POST') {
        if (!checkPublicWriteLimit(clientIp)) {
          sendJson(res, 429, { error: 'Too many requests. Please wait a moment.' });
          return;
        }
        const body = await readJsonBody(req);
        const email = sanitizeText(body.email, 120).toLowerCase();
        if (!EMAIL_REGEX.test(email)) {
          sendJson(res, 400, { error: 'Valid email required' });
          return;
        }
        const db = loadDb();
        if (!db.subscribers.some((s) => s.email.toLowerCase() === email)) {
          db.subscribers.unshift({ email, subscribedAt: new Date().toISOString() });
          saveDb(db);
        }
        sendJson(res, 201, { email });
        return;
      }

      // PROTECTED: DELETE /api/subscribers/:email
      if (urlPath.startsWith('/api/subscribers/') && method === 'DELETE') {
        if (!requireAdmin(req, res, auth)) return;
        const email = decodeURIComponent(urlPath.slice('/api/subscribers/'.length)).toLowerCase();
        const db = loadDb();
        db.subscribers = db.subscribers.filter((s) => s.email.toLowerCase() !== email);
        saveDb(db);
        sendJson(res, 200, { deleted: email });
        return;
      }

      sendJson(res, 404, { error: 'API route not found' });
    } catch (err) {
      sendJson(res, 500, { error: err instanceof Error ? err.message : 'Server error' });
    }
  };
}
