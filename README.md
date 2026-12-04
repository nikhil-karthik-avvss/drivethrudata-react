# DriveThruData Website

Marketing website for DriveThruData, built with React 18, React Router 7 and Vite 5.

It is a **static single-page application (SPA)**: there is no backend, database, API or environment variable to configure. The build output is a folder of plain HTML/CSS/JS files that any static host can serve.

## Contents

- [Requirements](#requirements)
- [Quick start (local)](#quick-start-local)
- [Scripts](#scripts)
- [Project structure](#project-structure)
- [Routes](#routes)
- [Building for production](#building-for-production)
- [Deployment](#deployment)
  - [Vercel (current setup)](#vercel-current-setup)
  - [Netlify](#netlify)
  - [Nginx / Apache / any server](#nginx--apache--any-server)
  - [Docker](#docker)
- [Post-deploy checklist](#post-deploy-checklist)
- [Troubleshooting](#troubleshooting)
- [Updating content](#updating-content)

## Requirements

- **Node.js 18 or newer** (developed on Node 22) and npm
- Git

## Quick start (local)

```bash
git clone https://github.com/nikhil-karthik-avvss/drivethrudata-react.git
cd drivethrudata-react
npm install
npm run dev
```

The dev server starts at http://localhost:5173 with hot reload.

## Scripts

| Command           | What it does                                              |
| ----------------- | --------------------------------------------------------- |
| `npm run dev`     | Start the Vite dev server with hot reload                 |
| `npm run build`   | Create the production build in `dist/`                    |
| `npm run preview` | Serve the built `dist/` locally to test it before deploy  |
| `npm run lint`    | Run ESLint                                                |

## Project structure

```
.
├── index.html            # HTML entry point
├── vite.config.js        # Vite config (React plugin only)
├── vercel.json           # SPA rewrite rule for Vercel
├── public/               # Static files copied as-is to dist/ (served from "/")
│   ├── logos/            # Partner / client logos
│   ├── offerings/        # Offering posters
│   ├── objectives/       # Business Objective illustrations (SVG)
│   └── favicon.*, logo-transparent.png, ...
└── src/
    ├── main.jsx          # App bootstrap, wraps App in BrowserRouter
    ├── App.jsx           # Route table
    ├── index.css         # Global styles and design tokens (colors, fonts)
    ├── components/       # Page sections (Hero, Insight, MissionVision, Footer, ...)
    └── pages/            # One file per route
```

Each component in `src/components/` has a matching `.css` file next to it.

## Routes

Defined in `src/App.jsx`:

`/`, `/about`, `/solutions`, `/offerings`, `/industries`, `/technology`, `/platforms`, `/careers`, `/contact`, `/founder`

The app uses `BrowserRouter` (clean URLs, no `#`). This matters for deployment: see [SPA routing](#spa-routing-important) below.

## Building for production

```bash
npm ci          # clean, reproducible install from package-lock.json
npm run build
npm run preview # optional: check the build at http://localhost:4173
```

The deployable output is the **`dist/`** folder. Do not commit it (it is gitignored).

## Deployment

### SPA routing (important)

Because the site uses `BrowserRouter`, routes such as `/about` do not exist as real files. If someone opens or refreshes `https://yoursite.com/about`, the server must return `index.html` instead of a 404, and React Router then renders the right page.

Every host below needs this "fallback to `index.html`" rule. Without it, the home page works but direct links and page refreshes show 404 errors.

### Vercel (current setup)

`vercel.json` already contains the required rewrite:

```json
{ "rewrites": [{ "source": "/(.*)", "destination": "/" }] }
```

1. Import the GitHub repository in Vercel.
2. Framework preset: **Vite** (auto-detected).
3. Build command: `npm run build`. Output directory: `dist`.
4. Deploy. Every push to the connected branch redeploys automatically.

Or from the CLI:

```bash
npm i -g vercel
vercel --prod
```

### Netlify

Create `public/_redirects` containing:

```
/*  /index.html  200
```

Then set build command `npm run build` and publish directory `dist`.

### Nginx / Apache / any server

Build, then copy the contents of `dist/` to your web root.

**Nginx**

```nginx
server {
    listen 80;
    server_name example.com;
    root /var/www/drivethrudata/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Hashed build assets can be cached for a long time
    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

**Apache** (`.htaccess` in the web root, requires `mod_rewrite`)

```apache
RewriteEngine On
RewriteBase /
RewriteRule ^index\.html$ - [L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.html [L]
```

Enable HTTPS (for example with Let's Encrypt / certbot) on any self-managed server.

### Docker

A minimal setup, if you prefer containers. Create these two files (they are not in the repo yet).

`Dockerfile`

```dockerfile
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
```

`nginx.conf`

```nginx
server {
    listen 80;
    root /usr/share/nginx/html;
    index index.html;
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

```bash
docker build -t drivethrudata-web .
docker run -d -p 8080:80 drivethrudata-web
```

## Post-deploy checklist

- [ ] Home page loads and images (hero, Business Objective, logos) display.
- [ ] Open a deep link directly, for example `/about`, and refresh it. It should not 404.
- [ ] Check every page in the navbar and the footer links.
- [ ] Business Objective section cycles through its three slides and the image changes with each.
- [ ] Contact details are correct (email addresses are hard-coded in `Navbar.jsx`, `Footer.jsx`, `Contact.jsx` and `FounderPage.jsx`).
- [ ] Site works over HTTPS and on mobile.

## Troubleshooting

| Problem                                         | Fix                                                                                   |
| ----------------------------------------------- | ------------------------------------------------------------------------------------- |
| 404 on refresh or direct link to `/about` etc.  | Add the SPA fallback rule for your host (see above).                                  |
| Blank page after deploy                         | Open the browser console. If assets 404, the site is probably served from a sub-path: set `base: '/your-subpath/'` in `vite.config.js` and set `basename` on `BrowserRouter` in `src/main.jsx`. |
| `npm install` fails                             | Check `node -v` is 18 or newer. Delete `node_modules` and retry with `npm ci`.        |
| Old content still showing                       | Hard refresh (Ctrl+Shift+R) or clear the CDN cache; build files are hashed so a new deploy normally updates automatically. |
| `npm audit` warnings                            | These come from dev dependencies and do not ship in the production bundle. Review before running `npm audit fix --force`, which can introduce breaking upgrades. |

## Updating content

Most text lives directly in the components:

| Section                      | File                                |
| ---------------------------- | ----------------------------------- |
| Business Objective (3 slides)| `src/components/Insight.jsx` (images in `public/objectives/`) |
| Mission, Vision and the 6 cards | `src/components/MissionVision.jsx` |
| Navbar and top bar           | `src/components/Navbar.jsx`         |
| Footer and contact links     | `src/components/Footer.jsx`         |
| Colors, fonts, spacing tokens| `src/index.css` (`:root` variables) |

After editing, run `npm run build` to confirm it compiles, then commit and push. If the repo is connected to Vercel, the deploy happens automatically.
