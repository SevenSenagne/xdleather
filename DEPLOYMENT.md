# XD Leather Accessories Deployment Guide

## Architecture
- **Frontend:** React 19 + TypeScript + Tailwind CSS v4 + GSAP + Lenis, built cleanly into `dist/` with split vendor chunks and lazy-loaded `/admin`.
- **Backend & CMS API:** Zero-dependency Node HTTP server (`server/prodServer.ts` + `server/cmsCore.ts`) compiled to `dist-server/prodServer.js`. Serves the storefront SPA, public assets, `/healthz`, authenticated `/api/admin/*` endpoints, and persistent product photo uploads (`/assets/uploads/*`).
- **Storage:** JSON store (`store.json`), salted `scrypt` owner credentials (`auth.json`), and uploaded product images (`uploads/`) live under `DATA_DIR` (defaults to `./data`).

## Local Production Preview
```sh
npm ci
npm run build
npm start
```
Then open `http://127.0.0.1:3000/`.

## Environment Variables
See `.env.example`:
- `PORT` (default `3000`)
- `HOST` (default `0.0.0.0`)
- `DATA_DIR` (default `./data`; point this to a mounted persistent volume in cloud hosting)
- `ADMIN_INITIAL_PASSWORD` (used only on first boot when `auth.json` does not exist yet)

## Deploying to Cloud Hosting

### Option A: Netlify (`netlify.toml` + Netlify Functions & Blobs included)
1. Push this repository to GitHub (`SevenSenagne/xdleather`).
2. Connect the repository in Netlify (or link your existing Netlify site). Netlify reads [netlify.toml](netlify.toml) automatically (`npm run build`, publishes `dist/`, and deploys `netlify/functions/api.mts`).
3. Storefront data, salted owner credentials, and uploaded product images persist automatically via Netlify Blobs (`xd-leather-data` and `xd-leather-uploads`).
4. Optionally set `ADMIN_INITIAL_PASSWORD` in Netlify **Site settings -> Environment variables** before your first sign-in (defaults to `XDLeather@2020`).

### Option B: Render (`render.yaml` included)
1. Push this repository to GitHub/GitLab (`XD LEATHER/` is excluded automatically via `.gitignore`).
2. Create a **New Blueprint** on Render pointing to the repository.
3. Set `ADMIN_INITIAL_PASSWORD` when prompted and attach the 1 GB persistent disk at `/app/data`.

### Option C: Docker / Fly.io / Railway / VPS (`Dockerfile` included)
```sh
docker build -t xd-leather-accessories .
docker run -d -p 3000:3000 -v xd_data:/app/data --name xd-leather xd-leather-accessories
```

## Owner Portal First-Time Setup
1. Visit `/admin` or click **Owner Portal** in the footer.
2. Sign in with your initial setup password (`ADMIN_INITIAL_PASSWORD`, default `XDLeather@2020`).
3. Open the **Security** tab immediately and set your private owner password (at least 8 characters with letters and numbers).
