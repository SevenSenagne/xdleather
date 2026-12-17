import crypto from 'node:crypto';
import type { Config, Context } from '@netlify/functions';
import { getStore } from '@netlify/blobs';
import { ATELIER_PRODUCTS, BUNDLES, type ProductItem } from '../../src/data/catalog';

export const config: Config = {
  path: ['/api/*', '/assets/uploads/*', '/healthz', '/sitemap.xml'],
};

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

interface LoginAttemptRecord {
  failures: number;
  lockedUntil: number;
}

export interface BlobStoreLike {
  get(key: string, options?: { type?: 'json' | 'text' | 'arrayBuffer' }): Promise<unknown>;
  set(
    key: string,
    data: string | ArrayBuffer | Blob,
    options?: { metadata?: Record<string, unknown> }
  ): Promise<unknown>;
  setJSON(key: string, data: unknown): Promise<unknown>;
  getWithMetadata(
    key: string,
    options: { type: 'arrayBuffer' }
  ): Promise<{ data: ArrayBuffer | null; metadata?: Record<string, unknown> } | null>;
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
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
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

function jsonResponse(
  status: number,
  data: unknown,
  extraHeaders?: Record<string, string>
): Response {
  const headers = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Cache-Control': 'no-store',
  });
  if (extraHeaders) {
    for (const [k, v] of Object.entries(extraHeaders)) {
      headers.set(k, v);
    }
  }
  return new Response(JSON.stringify(data), { status, headers });
}

function parseCookies(cookieHeader: string | null): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    const key = part.slice(0, eq).trim();
    const val = part.slice(eq + 1).trim();
    if (key) {
      try {
        out[key] = decodeURIComponent(val);
      } catch {
        out[key] = val;
      }
    }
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

function buildSessionCookieHeader(req: Request, url: URL, token: string, maxAgeSeconds: number): string {
  const fwdProto = req.headers.get('x-forwarded-proto')?.split(',')[0].trim().toLowerCase();
  const isHttps = url.protocol === 'https:' || fwdProto === 'https';
  const secureAttr = isHttps ? '; Secure' : '';
  return `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAgeSeconds}${secureAttr}`;
}

function getClientIp(req: Request, context?: Context): string {
  if (context?.ip) return context.ip;
  const nf = req.headers.get('x-nf-client-connection-ip');
  if (nf) return nf.trim();
  const fwd = req.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  return 'unknown';
}

async function readJsonBody(req: Request): Promise<Record<string, unknown>> {
  const raw = await req.text();
  if (raw.length > 8 * 1024 * 1024) {
    throw new Error('Payload too large');
  }
  if (!raw.trim()) return {};
  return JSON.parse(raw) as Record<string, unknown>;
}

async function loadAuth(dataStore: BlobStoreLike): Promise<AuthRecord> {
  const existing = (await dataStore.get('auth', { type: 'json' })) as AuthRecord | null;
  if (existing && existing.passwordHash && existing.salt && existing.sessionSecret) {
    return existing;
  }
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
  await dataStore.setJSON('auth', initial);
  return initial;
}

async function loadDb(dataStore: BlobStoreLike): Promise<StoreDatabase> {
  const existing = (await dataStore.get('store', { type: 'json' })) as StoreDatabase | null;
  if (existing && Array.isArray(existing.products)) {
    return existing;
  }
  const seed = createInitialDatabase();
  await dataStore.setJSON('store', seed);
  return seed;
}

function getDefaultStores(): { dataStore: BlobStoreLike; uploadStore: BlobStoreLike } {
  const dataStore = getStore({ name: 'xd-leather-data', consistency: 'strong' }) as unknown as BlobStoreLike;
  const uploadStore = getStore({ name: 'xd-leather-uploads', consistency: 'strong' }) as unknown as BlobStoreLike;
  return { dataStore, uploadStore };
}

export async function handleApiRequest(
  req: Request,
  injectedStores?: { dataStore: BlobStoreLike; uploadStore: BlobStoreLike },
  context?: Context
): Promise<Response> {
  const url = new URL(req.url);
  const urlPath = url.pathname;
  const method = req.method.toUpperCase();

  // Dynamic XML sitemap
  if (urlPath === '/sitemap.xml' && (method === 'GET' || method === 'HEAD')) {
    const baseUrl = process.env.SITE_URL?.trim().replace(/\/+$/, '') || url.origin;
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
    return new Response(method === 'HEAD' ? null : xml, {
      status: 200,
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
      },
    });
  }

  // Health check
  if (urlPath === '/healthz' && (method === 'GET' || method === 'HEAD')) {
    if (method === 'HEAD') return new Response(null, { status: 200 });
    return jsonResponse(200, { ok: true, service: 'xd-leather-accessories', runtime: 'netlify' });
  }

  const { dataStore, uploadStore } = injectedStores ?? getDefaultStores();

  // Serve dynamically uploaded product photos from Netlify Blobs
  if (urlPath.startsWith('/assets/uploads/') && (method === 'GET' || method === 'HEAD')) {
    const rawName = decodeURIComponent(urlPath.slice('/assets/uploads/'.length));
    const safeName = rawName.split('/').pop() || '';
    if (!safeName || safeName === '.' || safeName === '..') {
      return new Response('Not found', { status: 404 });
    }
    const blobEntry = await uploadStore.getWithMetadata(safeName, { type: 'arrayBuffer' });
    if (!blobEntry || !blobEntry.data) {
      return new Response('Not found', { status: 404 });
    }
    const ext = safeName.split('.').pop()?.toLowerCase() || '';
    const ct =
      typeof blobEntry.metadata?.contentType === 'string'
        ? blobEntry.metadata.contentType
        : UPLOAD_MIME_TYPES[ext] || 'application/octet-stream';
    return new Response(method === 'HEAD' ? null : blobEntry.data, {
      status: 200,
      headers: {
        'Content-Type': ct,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  }

  if (!urlPath.startsWith('/api/')) {
    return jsonResponse(404, { error: 'Route not found' });
  }

  try {
    const auth = await loadAuth(dataStore);
    const cookies = parseCookies(req.headers.get('cookie'));
    const isAuthenticated = verifySessionToken(cookies[SESSION_COOKIE_NAME], auth.sessionSecret);
    const clientIp = getClientIp(req, context);
    const ipHash = crypto.createHash('sha256').update(clientIp).digest('hex').slice(0, 16);

    // PUBLIC: GET /api/store (Active catalog only, no PII or revenue)
    if (urlPath === '/api/store' && method === 'GET') {
      const db = await loadDb(dataStore);
      const publicProducts = db.products
        .filter((p) => p.status !== 'draft')
        .map(({ views: _v, addToCarts: _a, purchases: _p, revenue: _r, ...pub }) => pub);
      return jsonResponse(200, { products: publicProducts });
    }

    // AUTH: GET /api/admin/session
    if (urlPath === '/api/admin/session' && method === 'GET') {
      return jsonResponse(200, {
        authenticated: isAuthenticated,
        mustChangePassword: isAuthenticated ? auth.mustChangePassword : false,
      });
    }

    // AUTH: POST /api/admin/login
    if (urlPath === '/api/admin/login' && method === 'POST') {
      const now = Date.now();
      const attemptKey = `login-attempts-${ipHash}`;
      const record = (await dataStore.get(attemptKey, { type: 'json' })) as LoginAttemptRecord | null;
      if (record && record.lockedUntil > now) {
        const mins = Math.max(1, Math.ceil((record.lockedUntil - now) / 60_000));
        return jsonResponse(429, {
          error: `Too many failed attempts. Please try again in ${mins} minute(s).`,
        });
      }

      const body = await readJsonBody(req);
      const password = String(body.password || '');
      if (!password || !verifyPassword(password, auth)) {
        const prev = record && record.lockedUntil <= now ? record : { failures: 0, lockedUntil: 0 };
        const failures = prev.failures + 1;
        const lockedUntil = failures >= MAX_LOGIN_FAILURES ? now + LOGIN_LOCKOUT_MS : 0;
        await dataStore.setJSON(attemptKey, { failures, lockedUntil });
        if (lockedUntil > 0) {
          return jsonResponse(429, {
            error: 'Too many failed attempts. Portal locked for 15 minutes.',
          });
        }
        return jsonResponse(401, { error: 'Incorrect password.' });
      }

      if (record && (record.failures > 0 || record.lockedUntil > 0)) {
        await dataStore.setJSON(attemptKey, { failures: 0, lockedUntil: 0 });
      }
      const token = signSessionToken(auth.sessionSecret);
      return jsonResponse(
        200,
        { ok: true, mustChangePassword: auth.mustChangePassword },
        { 'Set-Cookie': buildSessionCookieHeader(req, url, token, SESSION_TTL_MS / 1000) }
      );
    }

    // AUTH: POST /api/admin/logout
    if (urlPath === '/api/admin/logout' && method === 'POST') {
      return jsonResponse(
        200,
        { ok: true },
        { 'Set-Cookie': buildSessionCookieHeader(req, url, '', 0) }
      );
    }

    // AUTH PROTECTED: POST /api/admin/change-password
    if (urlPath === '/api/admin/change-password' && method === 'POST') {
      if (!isAuthenticated) {
        return jsonResponse(401, { error: 'Owner authentication required.' });
      }
      const body = await readJsonBody(req);
      const currentPassword = String(body.currentPassword || '');
      const newPassword = String(body.newPassword || '');

      if (!verifyPassword(currentPassword, auth)) {
        return jsonResponse(401, { error: 'Current password is incorrect.' });
      }
      if (
        newPassword.length < 8 ||
        !/[A-Za-z]/.test(newPassword) ||
        !/\d/.test(newPassword)
      ) {
        return jsonResponse(400, {
          error: 'New password must be at least 8 characters and include letters and numbers.',
        });
      }

      const newSalt = crypto.randomBytes(16).toString('hex');
      const nextAuth: AuthRecord = {
        salt: newSalt,
        passwordHash: hashPassword(newPassword, newSalt),
        sessionSecret: crypto.randomBytes(32).toString('hex'),
        mustChangePassword: false,
        updatedAt: new Date().toISOString(),
      };
      await dataStore.setJSON('auth', nextAuth);

      const freshToken = signSessionToken(nextAuth.sessionSecret);
      return jsonResponse(
        200,
        { ok: true },
        { 'Set-Cookie': buildSessionCookieHeader(req, url, freshToken, SESSION_TTL_MS / 1000) }
      );
    }

    // PROTECTED: GET /api/admin/store
    if (urlPath === '/api/admin/store' && method === 'GET') {
      if (!isAuthenticated) {
        return jsonResponse(401, { error: 'Owner authentication required.' });
      }
      const db = await loadDb(dataStore);
      return jsonResponse(200, db);
    }

    // PROTECTED: POST /api/upload
    if (urlPath === '/api/upload' && method === 'POST') {
      if (!isAuthenticated) {
        return jsonResponse(401, { error: 'Owner authentication required.' });
      }
      const body = await readJsonBody(req);
      const dataUrl = String(body.dataUrl || '');
      const filename = String(body.filename || 'product.jpg');
      const match = /^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/i.exec(dataUrl);
      if (!match) {
        return jsonResponse(400, {
          error: 'Invalid image format. Please use PNG, JPG, or WEBP.',
        });
      }
      const ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
      const buffer = Buffer.from(match[2], 'base64');
      if (buffer.length > MAX_UPLOAD_BYTES || !hasValidImageMagicBytes(buffer, ext)) {
        return jsonResponse(400, {
          error: 'Image must be a valid PNG, JPG, or WEBP file up to 5MB.',
        });
      }

      const safeBase = filename
        .replace(/\.[^.]+$/, '')
        .replace(/[^a-zA-Z0-9_-]/g, '-')
        .slice(0, 40);
      const outName = `${Date.now()}-${safeBase || 'item'}.${ext}`;
      const ab = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);
      await uploadStore.set(outName, ab, {
        metadata: { contentType: UPLOAD_MIME_TYPES[ext] || 'image/jpeg' },
      });
      return jsonResponse(201, { url: `/assets/uploads/${outName}` });
    }

    // PROTECTED: POST /api/products
    if (urlPath === '/api/products' && method === 'POST') {
      if (!isAuthenticated) {
        return jsonResponse(401, { error: 'Owner authentication required.' });
      }
      const body = await readJsonBody(req);
      const db = await loadDb(dataStore);
      const name = sanitizeText(body.name, 80);
      const price = Number(body.price || 0);
      if (!name || Number.isNaN(price) || price <= 0) {
        return jsonResponse(400, { error: 'Product name and valid ZAR price are required.' });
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
      await dataStore.setJSON('store', db);
      return jsonResponse(201, record);
    }

    // PROTECTED: PUT /api/products/:id or DELETE /api/products/:id
    if (urlPath.startsWith('/api/products/')) {
      if (!isAuthenticated) {
        return jsonResponse(401, { error: 'Owner authentication required.' });
      }
      const id = decodeURIComponent(urlPath.slice('/api/products/'.length));
      const db = await loadDb(dataStore);
      const idx = db.products.findIndex((p) => p.id === id);
      if (idx === -1) {
        return jsonResponse(404, { error: 'Product not found' });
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
        await dataStore.setJSON('store', db);
        return jsonResponse(200, updated);
      }

      if (method === 'DELETE') {
        db.products.splice(idx, 1);
        await dataStore.setJSON('store', db);
        return jsonResponse(200, { deleted: id });
      }
    }

    // PUBLIC: POST /api/track
    if (urlPath === '/api/track' && method === 'POST') {
      const body = await readJsonBody(req);
      const productId = sanitizeText(body.productId, 80);
      const event = sanitizeText(body.event, 32);
      const db = await loadDb(dataStore);
      const item = db.products.find((p) => p.id === productId);
      if (item && (event === 'view' || event === 'add_to_cart')) {
        if (event === 'view') item.views += 1;
        if (event === 'add_to_cart') item.addToCarts += 1;
        await dataStore.setJSON('store', db);
      }
      return jsonResponse(200, { ok: true });
    }

    // PUBLIC: POST /api/orders
    if (urlPath === '/api/orders' && method === 'POST') {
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
        return jsonResponse(400, {
          error: 'Complete customer delivery details and items are required.',
        });
      }

      const db = await loadDb(dataStore);
      const verifiedItems: OrderRecord['items'] = [];

      for (const rawLine of rawItems as Array<Record<string, unknown>>) {
        const productId = sanitizeText(rawLine.productId, 80);
        const qty = Math.floor(Number(rawLine.quantity || 0));
        if (!productId || Number.isNaN(qty) || qty < 1 || qty > 50) {
          return jsonResponse(400, { error: 'Invalid cart item quantity.' });
        }
        const catalogItem = db.products.find(
          (prod) => prod.id === productId && prod.status !== 'draft'
        );
        if (!catalogItem) {
          return jsonResponse(400, { error: `Unknown or unavailable product: ${productId}` });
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
      await dataStore.setJSON('store', db);
      return jsonResponse(201, {
        id: order.id,
        createdAt: order.createdAt,
        customerName: order.customerName,
        items: order.items,
        total: order.total,
        status: order.status,
      });
    }

    // PROTECTED: PATCH /api/orders/:id
    if (urlPath.startsWith('/api/orders/') && method === 'PATCH') {
      if (!isAuthenticated) {
        return jsonResponse(401, { error: 'Owner authentication required.' });
      }
      const id = decodeURIComponent(urlPath.slice('/api/orders/'.length));
      const body = await readJsonBody(req);
      const nextStatus = body.status as OrderRecord['status'];
      if (!ALLOWED_ORDER_STATUSES.has(nextStatus)) {
        return jsonResponse(400, { error: 'Invalid order status.' });
      }
      const db = await loadDb(dataStore);
      const order = db.orders.find((o) => o.id === id);
      if (!order) {
        return jsonResponse(404, { error: 'Order not found' });
      }
      order.status = nextStatus;
      await dataStore.setJSON('store', db);
      return jsonResponse(200, order);
    }

    // PUBLIC: POST /api/inquiries
    if (urlPath === '/api/inquiries' && method === 'POST') {
      const body = await readJsonBody(req);
      const name = sanitizeText(body.name, 80);
      const email = sanitizeText(body.email, 120).toLowerCase();
      if (!name || !EMAIL_REGEX.test(email)) {
        return jsonResponse(400, { error: 'Valid name and email address required.' });
      }
      const db = await loadDb(dataStore);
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
      await dataStore.setJSON('store', db);
      return jsonResponse(201, { id: inquiry.id, status: inquiry.status });
    }

    // PROTECTED: PATCH /api/inquiries/:id
    if (urlPath.startsWith('/api/inquiries/') && method === 'PATCH') {
      if (!isAuthenticated) {
        return jsonResponse(401, { error: 'Owner authentication required.' });
      }
      const id = decodeURIComponent(urlPath.slice('/api/inquiries/'.length));
      const body = await readJsonBody(req);
      const nextStatus = body.status as BespokeInquiryRecord['status'];
      if (!ALLOWED_INQUIRY_STATUSES.has(nextStatus)) {
        return jsonResponse(400, { error: 'Invalid inquiry status.' });
      }
      const db = await loadDb(dataStore);
      const inquiry = db.inquiries.find((q) => q.id === id);
      if (!inquiry) {
        return jsonResponse(404, { error: 'Inquiry not found' });
      }
      inquiry.status = nextStatus;
      await dataStore.setJSON('store', db);
      return jsonResponse(200, inquiry);
    }

    // PUBLIC: POST /api/subscribers
    if (urlPath === '/api/subscribers' && method === 'POST') {
      const body = await readJsonBody(req);
      const email = sanitizeText(body.email, 120).toLowerCase();
      if (!EMAIL_REGEX.test(email)) {
        return jsonResponse(400, { error: 'Valid email required' });
      }
      const db = await loadDb(dataStore);
      if (!db.subscribers.some((s) => s.email.toLowerCase() === email)) {
        db.subscribers.unshift({ email, subscribedAt: new Date().toISOString() });
        await dataStore.setJSON('store', db);
      }
      return jsonResponse(201, { email });
    }

    // PROTECTED: DELETE /api/subscribers/:email
    if (urlPath.startsWith('/api/subscribers/') && method === 'DELETE') {
      if (!isAuthenticated) {
        return jsonResponse(401, { error: 'Owner authentication required.' });
      }
      const email = decodeURIComponent(urlPath.slice('/api/subscribers/'.length)).toLowerCase();
      const db = await loadDb(dataStore);
      db.subscribers = db.subscribers.filter((s) => s.email.toLowerCase() !== email);
      await dataStore.setJSON('store', db);
      return jsonResponse(200, { deleted: email });
    }

    return jsonResponse(404, { error: 'API route not found' });
  } catch (err) {
    return jsonResponse(500, { error: err instanceof Error ? err.message : 'Server error' });
  }
}

export default async function handler(req: Request, context: Context): Promise<Response> {
  return handleApiRequest(req, undefined, context);
}
