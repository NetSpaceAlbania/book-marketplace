# BMPlace

The Albanian marketplace runs as one site. Django in `bookmarketplace-backend2` serves the React build, account endpoints, listings and page metadata. It requires Python 3.12 and Node 24. The separate Express API and the earlier Django prototype use independent data stores.

## Local setup

From the project root on Windows, run the following in PowerShell.

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r bookmarketplace-backend2/requirements.txt
npm ci --prefix bookmarketplace-frontend
npm run build --prefix bookmarketplace-frontend
$env:DJANGO_SECRET_KEY = python -c "import secrets; print(secrets.token_urlsafe(64))"
$env:DJANGO_DEBUG = "1"
python bookmarketplace-backend2/manage.py migrate
python bookmarketplace-backend2/manage.py runserver
```

On Linux or macOS use `source .venv/bin/activate` and set the two variables with `export`. Open [the marketplace](http://127.0.0.1:8000). Development email appears in the local server terminal. Register, open the activation link and confirm before signing in. The new database starts empty. Saved books use local storage in this browser, with a limit of 250. Use `npm start --prefix bookmarketplace-frontend` in a second shell for watched builds.

## Checks

Activate the environment above. Run `python manage.py test` from each Django directory. Run `npm ci` and `npm test` in `backend-node-express`. From the frontend directory run the following.

```sh
npm run lint
npm test
npm run build
npx playwright install chromium webkit
npm run e2e
npm run e2e -- --browser=webkit
npm run lighthouse
```

The browser tests start temporary Django servers on loopback ports 8184 and 8185. Those ports must be free. Screenshots or Lighthouse JSON appear in `test-results` for the most recent command. Set a separate Playwright `--output` directory to retain multiple runs.

## Deployment

- Back up the database and media. Check for negative prices before applying migration 0003. Migration 0004 and the prototype’s migration 0002 retain file paths and switch validation to explicit JPEG, PNG and WebP decoding with libvips. Keep the shared root module `market_media.py` in the release. Install the pinned image libraries on the deployment platform and confirm that importing `pyvips` succeeds. Existing records with no owner stay out of public pages. Assign owners only after reviewing publication rights. Express records and users are separate and are never copied automatically.
- Set a new random `DJANGO_SECRET_KEY`, exact comma-separated `DJANGO_ALLOWED_HOSTS`, `SITE_DOMAIN` without a scheme, and durable `DB_PATH` and `MEDIA_ROOT` locations. Leave debug disabled. Never reuse secrets from repository history.
- Configure `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD` and `DEFAULT_FROM_EMAIL` for SMTP with STARTTLS. Check activation and recovery links on the deployed hostname.
- Serve HTTPS. Use `DJANGO_HTTPS=1` for application redirects. Enable `DJANGO_TRUST_PROXY=1` only behind a trusted proxy that overwrites the forwarded protocol header. Confirm HTTPS coverage before choosing `DJANGO_HSTS_SECONDS`. Subdomains and preload are separate opt-ins through `DJANGO_HSTS_SUBDOMAINS` and `DJANGO_HSTS_PRELOAD`. The CI deployment check uses a synthetic HTTPS configuration.
- Build the frontend first. Keep its `dist` directory available to Django for the asset manifest. Run migrations and `manage.py collectstatic --noinput` from the Django app directory. Route `/static/` to collected files and `/media/` to the upload directory. Limit request sizes at the proxy to accommodate at most five 5 MB photos plus form overhead. Avoid logging account link tokens.
- Run `python manage.py check --deploy` against actual deployment settings. Use a production WSGI or ASGI server. The catalog returns 16 books per page. Monitor search query costs and distinct filter values as inventory grows.

## Other applications

The older `bookmarketplace-backend` runs its own catalog and registration pages. Use its requirements and a separate database and signing key. It uses the same frontend build for fonts and branding. Its pages opt out of search indexing.

For the standalone API run `npm ci` and `npm start` in `backend-node-express`. Supply `MONGO_URL` and a random `SECRET_KEY` of at least 32 bytes in its ignored `.env` file. Optional settings include `CLIENT_ORIGIN`, `PORT`, `HOST`, `CLOUDINARY_URL` and `LISTINGS_FILE`. Use one writer process and a persistent writable file. The bundled sample records initialize the catalog until the first write. Ownerless samples can only be managed by administrators.

Express clients must sign in again and pass a Bearer token for mutations. New passwords require 12–256 characters. To transition existing encrypted passwords, configure the prior key separately as `LEGACY_PASSWORD_KEY` for a limited period. A successful login replaces the old value with a salted hash. Retire the prior key and arrange resets for any remaining users. Verify existing email casing and uniqueness before migrating accounts.

See [the audit and release notes](AUDIT.md) for results and outstanding checks.
