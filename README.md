# Travel with Roshan

## Run locally (Node 20.19+ or 22)
1. Open this folder in VS Code. In backend, copy `.env.example` to `.env` and configure your existing MongoDB URI, JWT secret and admin credentials. The existing database name and JWT issuer are intentionally unchanged for compatibility.
2. In backend run `npm ci`, then `npm run seed` only if you need to create an admin or sample tours (existing passwords are not reset). Run `npm run dev`.
3. In a second terminal, enter frontend, copy `.env.example` to `.env`, set API URL and verify your WhatsApp number and Instagram username (existing component defaults retained). Run `npm ci` and `npm run dev`.
4. Visit http://localhost:5173; private login is http://localhost:5173/admin. No public admin link.
5. Admin: create/edit a tour, upload cover, add stops, upload each photo, reorder stops, enter inclusions/exclusions one per line, publish and save. Public tours have category filters and full itineraries; enquiries select the package in the existing planner.

## Deployment
Set production API URL and CLIENT_ORIGIN. Serve the SPA with fallback to index.html, including /admin. Use HTTPS. Uploaded images live in backend/uploads; use persistent storage and backups, or migrate to object storage. Uploads are authenticated, limited to 5 MB and JPG/PNG/WebP signatures; full decoding/re-encoding, quotas and orphan cleanup are not implemented. Existing login rate limiting and JWT authorization remain. Admin noindex is client-side; configure an X-Robots-Tag header for /admin on production hosting. Hidden links are not access control. Existing database name is retained intentionally.

## Verification
Frontend JSX/JS syntax parsed successfully with TypeScript parser; backend JS syntax checked with Node. npm offline install failed because yallist was not cached; production build and live MongoDB/browser tests were not performed. Test login, uploads, tour CRUD, itinerary display and enquiry submission locally before deployment. No real .env or node_modules included.

### Dedicated journey pages
Each published tour links to `/journeys/<MongoDB ID>`. Refresh and shared links work with Vite; production static hosting must rewrite non-file frontend paths to `index.html` (including `/admin` and `/journeys/*`). The detail page includes the existing inquiry form with the journey preselected.
