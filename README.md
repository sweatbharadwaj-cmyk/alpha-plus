# Alpha Plus

An editorial software release catalog built with React, TypeScript, Vite, and Three.js. Its cinematic ink-and-gold art, layered interface studies, and scroll-responsive scenes are authored locally in CSS, SVG, and code. No external image service or remote font is required. The initial catalog is intentionally empty: no product names, package identifiers, releases, or download URLs have been provided.

## Requirements

- Node.js 20 or newer
- npm

## Develop and verify

```sh
npm ci
npm run dev
npm run typecheck
npm run build
npm run preview
```

Vite serves the project locally at the address printed by `npm run dev`. The production build is written to `dist/`.

## Add a verified product

Edit `src/data/catalog.ts` and add a `Product` object to the `products` array. The model is typed: each product has an `id`, `name`, `description`, one or more `platforms`, and an ordered `releases` array. Supported platform values are **Windows**, **Android phone**, and **Android tablet**.

Optionally add `iconPath` for an app icon stored in the repository's `public/` folder, or `rating` only when there is a real rating and source to substantiate it. The interface displays “Not rated” and disables downloads when this metadata or a verified release URL is absent.

The page includes a clearly labeled product-detail layout preview; it is illustrative only and does not represent a real application or release. Actual catalog cards and version history are rendered only from entries in `src/data/catalog.ts`.

Each release can include:

- `version`: the actual version identifier
- `releasedAt`: publication date in `YYYY-MM-DD` format
- `downloadUrl`: an absolute URL to the verified binary (optional until available)
- `notes` and `fileSize`: optional release details

Keep releases newest-first. Only add download links to binaries you have verified and are authorized to distribute. Prefer a trusted release host or object-storage/CDN URL; avoid committing large binaries or private/signed URLs to this public static site. An omitted `downloadUrl` is shown as “Link unavailable,” not as a fabricated download.

## GitHub Pages

The Vite base path is already set to `/alpha-plus/` for a **public** repository named `alpha-plus`. The workflow at `.github/workflows/pages.yml` builds and publishes `dist/` on pushes to `main` and on manual workflow dispatch. In the repository’s Pages settings, select **GitHub Actions** as the build and deployment source.

The intended repository is [sweatbharadwaj-cmyk/alpha-plus](https://github.com/sweatbharadwaj-cmyk/alpha-plus), with the Pages address `https://sweatbharadwaj-cmyk.github.io/alpha-plus/`. The site metadata, sitemap, robots file, and Open Graph image already use that address.

## Video-referenced project

The linked video covers several unrelated repositories. OpenUI by Thesys is the closest match to this site because it renders model-generated interfaces, but its current React runtime targets React 19 and expects streamed model output from a backend. Alpha Plus is currently a React 18 static catalog hosted on GitHub Pages, so adding OpenUI without that backend would only create a nonfunctional demo. Keep model credentials on a server; never place them in this public client bundle.

## Accessibility and performance

The catalog supports keyboard navigation, visible focus, screen-reader labels, platform filtering, and search. The 3D illustration uses a CSS fallback when WebGL is unavailable, honors reduced-motion preferences, caps pixel density, and pauses rendering while out of view. All visual assets are local; system font stacks avoid remote font requests.
