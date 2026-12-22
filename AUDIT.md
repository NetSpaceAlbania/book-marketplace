# Marketplace maintenance review

22 December 2026 · Local worktree based on `f2f88ce`

## Release priorities

1. Revoke the SMTP credential that appeared in tracked settings. Rotate any deployed signing keys derived from this repository. Review access to historical SQLite snapshots and old builds. Their removal from the checkout leaves Git history intact.
2. Confirm the intended data source before release. The documented Django application now handles authentication and listings together. Express remains standalone. No production data was imported, assigned to sellers or published.
3. Back up the database and media, check existing prices and rehearse migrations 0003 and 0004. Migration 0004 preserves image paths and moves validation to the upload handlers. Migration 0003 preserves the five photo columns from migration 0002, adds ownership and contact details, and requires nonnegative prices. Only listings with owners reach the public catalog. Phone numbers and social handles on new listings appear publicly.
4. Verify HTTPS, proxy headers, SMTP delivery, static files and uploads in the deployment environment. See [deployment instructions](README.md). The local checks do not establish production behavior.

## Changes and evidence

| Area | Prior behavior | Local result |
| --- | --- | --- |
| Site integration | One localhost address mixed Express listing routes with Django account routes. The checked-in build could drift from source. | Vite builds assets and a manifest. Django supplies first-load data and metadata at the requested URL. |
| Catalog | Fixed result count, inactive filters and placeholder actions | Search supports Albanian accents. City, university, year, price and sorting work. Seller workflows create, edit and delete owned listings. |
| Accounts | Activation displayed success without a confirmed response. Password reset URLs disagreed. | Account screens use server responses. Registration, activation, recovery and login passed with a test mailbox. |
| Uploads | Model, serializer and migrations disagreed about photos. | Up to five JPEG, PNG or WebP photos are limited by size and pixel count, resized and encoded to WebP. Replaced and deleted photos are checked for remaining references after commit. |
| Express | Reversible password storage, unrestricted write fields and incomplete file handling | New credentials use scrypt. Optional transition at login, scoped writes, bounded uploads, serialized file changes and CSV responses are implemented. |
| Tooling | No GitHub workflow and stale lockfiles | Pinned actions, read-only repository access, weekly dependency checks, clean installs, unit tests, mobile flows and Lighthouse gates. |

## Local validation

Two clean npm installs and both npm audits passed. Eight Django tests, four Express tests and one frontend test passed. Both Django projects passed migration checks and deployment checks under the CI HTTPS settings. The JavaScript bundle measured 76.88 kB gzipped and the stylesheet 3.86 kB gzipped. One self-hosted DM Sans variable font adds 36.93 kB on first load.

Playwright tested 19 states in Chromium and WebKit. Widths were 320, 375, 430, 768 and 1366 CSS pixels. The checks found no horizontal overflow. Axe reported no violations at 375 pixels. Screens included the catalog, device-local favorites, detail, account pages, both password link formats, email change, activation, signed-out gates, signed-in creation, editing and management, missing listings, 404 and both legacy pages. Screen reader testing on physical devices remains outstanding.

### Mobile Lighthouse

| Local route or state | Performance | Accessibility | Best practices | SEO |
| --- | ---: | ---: | ---: | ---: |
| Catalog | 100 | 100 | 100 | 100 |
| Listing detail | 100 | 100 | 100 | 100 |
| Sign-in, registration, activation, recovery and email confirmation | 100 | 100 | 100 | 66 |
| Saved books, seller pages and sign-in gates | 100 | 100 | 100 | 66 |
| Legacy catalog and registration | 100 | 100 | 100 | 63 |

Account, saved, seller and prototype pages intentionally use `noindex`. Missing pages return HTTP 404 and have no valid Lighthouse navigation score. Public pages have canonical URLs, Open Graph and Twitter cards, sitemap entries and a robots policy. Account link tokens stay out of social tags.

On the local production build with 24 sample records, the redesigned catalog initially scored 98 for performance. Preloading the illustration reduced measured largest contentful paint from 2.4 s to 1.1 s. The final catalog run had 0.9 s first contentful paint and 20 ms total blocking time. Listing detail had 0.8 s first and largest contentful paints and 10 ms total blocking time. Both public pages had zero layout shift. These are lab measurements. Network conditions, uploaded covers, catalog size and production hosting can change them. Field INP was unavailable.

## Dependency and performance changes

- Both npm audits and the combined Python requirements audit found zero known vulnerabilities without any exceptions. Both npm projects reported no outdated direct packages. The projects now use Django 6.1.4. Djoser 2.3.5 constrains social-auth-app-django to versions below 8. That package in turn requires social-auth-core below 7. The installed versions are 7.2.0 and 6.2.0 respectively.
- Removed Pillow and the earlier audit exception. The shared image handler calls explicit libvips decoders, limits source sizes, resizes covers and strips metadata. Tests cover all three supported formats, oversized files, oversized dimensions and unsupported inputs.
- The catalog returns at most 16 initial summaries plus filter choices. Small catalogs filter locally. Larger catalogs use a paginated search endpoint with delayed input handling and cancellation of stale requests. The server test searches 52 sample listings. The browser test loads a second page, saves a book, verifies it on the saved page and removes it.

## Outstanding checks

- Distinct city and university lists can grow with inventory. Test realistic traffic before selecting database indexes or a caching policy. The standalone JSON store supports one writer process.
- Verification covered defensive source review and local functional checks. No independent penetration test, live MongoDB, Cloudinary, production mailbox, deployed site or hosted CI run was included. The Express transition test uses synthetic credentials and a simulated write.
- Vite reports client-directive warnings for the icon package. The build is client-rendered and the tested icons and controls work in both engines.
