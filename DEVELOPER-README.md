# UploadSift — production candidate
Owner-controlled Next.js + Payload CMS project. UI reuses the approved working demo, but blog content, media, admin and presets use a real authenticated CMS. This archive contains source and lockfile, not accounts or an already-deployed site.

## Architecture
- Next.js 16.5.3, React 19.2.9, TypeScript, Payload 3.97.0; Node 24.22.3+ within v24.
- Public routes server-render semantic content/metadata; only compressor/checker interaction is client JS. Selected photos preview immediately using the mobile-compatible browser-local canvas introduced in v1.0.4; no tool-selected user files go to server. Advanced compressor dimensions, format and fit remain available in a collapsible section.
- `src/app/(site)`: public routes; `src/app/(payload)`: Payload admin/API.
- `src/lib/fragments.json`: trusted static content markup for approved tool UI; `public/assets/tools-v1.0.4.js`: client engine (older assets retained for cached HTML) with compressor/checker functions. `ToolView.tsx`: loading and preset integration. Add a separate component and route for any truly new tool engine; add link and page in sitemap list. Do not make untested marketing claims.
- `src/collections`: editable Posts (drafts/versions), Media (blog assets only), Presets, Users; `src/globals/Settings.ts`: editable brand, tagline, support address.
- `src/lib/site.ts`: server metadata, sanitized brand/preset interpolation, public content query. Drafts are not returned by public read or routes/sitemap.
- Dedicated Postgres schema `uploadsift` (not public, don't add to Supabase Data API exposed schemas). S3-compatible object storage is separate. Supabase project can provide both. Only public blog media should be uploaded in admin. Keep S3 access keys server-only. Direct browser image processing does not touch it.
- On every deployment, the default `npm run build` (or compatibility alias `npm run build:hostinger`) initializes dedicated schema, applies migrations and seeds admin + starter content before building. `npm start` safely checks initialization and starts Next. Both must use the same environment and dedicated DB.
- `src/migrations` contains the initial PostgreSQL migration plus an additive v1.1.0 migration adding author, publication date, focus keyword and noindex to both posts and versions; existing SEO and slug fields retain their original column names. Never erase applied migration history; generate a new migration for schema changes.
- To launch indexable pages, set SITE_URL (HTTPS), actual contact email in settings, SITE_INDEXABLE=true. Otherwise page-level noindex, empty sitemap. Admin/API carry X-Robots-Tag noindex. No fake reviews or copied keyword pages. Metadata, canonical links, sitemap, mobile CSS, semantic content, real 404 routes. Actual search indexing and performance audit after domain setup.
- Configure SMTP for real recovery emails before relying on password reset. Without SMTP, Payload's default adapter logs email locally; production operator should configure SMTP and verify recovery delivery. Admin password and Payload secret should be unique and stored in password manager.

## SEO editor (v1.1.0)
- Content/SEO tabs use unnamed Payload tabs, preserving all existing field paths.
- Sidebar slug generation is limited to new posts unless the editor explicitly changes the slug. The live sidebar and full SEO tab read the actual form state; src/lib/seo.ts contains the documented 100-point editorial heuristic.
- Focus keyword is admin-only, never a meta keywords tag. No keyword-density or fixed word-count targets. The preview is illustrative; Google may rewrite snippets. scripts/qa-seo.ts tests scoring and formatting.
- The published page uses the exact custom SEO title/description when supplied, otherwise existing headline/site brand and summary; canonical URL, robots metadata, social card using the cover image, and Article JSON-LD are rendered from content. Noindex posts are omitted from the sitemap without being made private. Global launch indexing guard remains authoritative.
- Back up the existing Postgres schema and S3 media separately before applying the new additive migration. Use the same environment; never reset database or create a duplicate project. Rollback to compatible previous source if necessary; do not run destructive down migrations on a live site merely to undo the UI.
- Guidance: https://developers.google.com/search/docs/fundamentals/seo-starter-guide ; https://developers.google.com/search/docs/appearance/title-link ; https://developers.google.com/search/docs/appearance/snippet .

## Cover image workflow (v1.1.1)
- The Posts cover field now has an explicit local file chooser, preview, required alt text, upload/cancel/status, and a searchable existing Media picker. Selecting an asset sets the same existing cover relationship; selected-cover preview uses that value. Removing a cover only clears the post relation, never deletes the Media object. Advanced native Payload Media controls remain available.
- Media is still stored server-side in the private S3 bucket; no keys are sent to the browser. S3 retrieval is through the same-origin /api/media/file route, avoiding stale absolute preview URLs after changes of domain. The official Supabase S3 project endpoint is normalized to the direct storage hostname when applicable. Other providers and local endpoints are preserved.
- S3 request timeouts are bounded, retries limited and optional AWS checksum headers suppressed for S3-compatible providers. Browser direct upload cancels at 55 seconds and displays an actionable error. 8 MB per media file; actual hosting proxy limits may be lower. No new schema migration.
- For production failures check the current Hostinger Runtime logs and Supabase Storage logs with secrets redacted. A mock S3 service tests the upload integration but cannot verify the owner's real keys, network, bucket, or quota.
- Supabase S3 authentication: https://supabase.com/docs/guides/storage/s3/authentication ; compatibility: https://supabase.com/docs/guides/storage/s3/compatibility .

## Local development
From root: `npm ci`, copy `.env.example` to `.env`, set local SQLite DATABASE_URL and unique PAYLOAD_SECRET, ADMIN_EMAIL/ADMIN_PASSWORD. `npm run seed`, `npm run dev`. Login /admin. SQLite is local-only; never deploy it on replaceable hosting. `npm run typecheck`; `npm run build`. For testing production build locally set ALLOW_LOCAL_SQLITE=true (never set on Hostinger). `npm run test:local` creates a synthetic test media/post on the local SQLite database only. Remove the QA entries manually or use disposable local DB. Never point it at a real production database.

## Backup and handoff
1. Store this exact source plus package-lock.json in an owner-controlled private Git repo. Never commit .env, database files, media, secrets or node_modules. Give future developers scoped access; revoke access when finished.
2. Save a logical PostgreSQL backup to encrypted owner-controlled storage; use Supabase CLI or platform backups per plan. Verify `uploadsift` schema included. Free plans have limitations; schedule off-site exports appropriate to publish frequency. Backup of database metadata does not restore S3 objects.
3. Export all objects from dedicated storage bucket separately with S3-compatible client. Keep key names/paths intact. Store credentials in a password manager; do not include them in backups or copy logs.
4. Test restoration in a new private staging project: restore DB schema/data, restore media objects in identical bucket paths, configure staging environment; verify a known post/cover, admin access and tool output. Record date/result. Never restore over live DB without explicit confirmation and a fresh backup.
5. References: [Supabase database backups](https://supabase.com/docs/guides/platform/backups), [storage download](https://supabase.com/docs/guides/storage/management/download-objects), [Payload migrations](https://payloadcms.com/docs/database/migrations).
6. Before new feature release: test in staging, preserve data and rollback by deploying prior commit only if schema-compatible.

## Scope and caveats
This is a deployment candidate; external Hostinger and Supabase accounts weren't accessed or configured. Verify actual Node patch, build limits, PostgreSQL/S3 connectivity, migration, media persistence and backup restore on the owner's account. Do not enable public indexing or ads until this acceptance test completes. Search traffic and AdSense approval cannot be guaranteed. Google policies: https://support.google.com/adsense/answer/7299563 ; https://developers.google.com/search/docs/essentials/spam-policies.
