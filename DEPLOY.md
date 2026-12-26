# Deploying

The site is static and runs on Cloudflare Pages' free plan. Every push to `main` runs the checks and then deploys.

## Once

1. Create a Pages project named `whatsmyblastradius` with the production branch `main`. Check its address: if the name is taken, Cloudflare gives a slightly
   different one, and `PUBLIC_SITE_URL` in `.github/workflows/deploy.yml` has to match. Don't connect the repository in the dashboard, so that Cloudflare builds nothing itself.
2. Create an API token with one permission, **Account > Cloudflare Pages > Edit**, and an expiry date.
3. Add two Actions secrets: `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
4. Optional: add the site to Cloudflare Web Analytics with automatic setup **off**, and store its public token as the Actions variable `PUBLIC_ANALYTICS_TOKEN`.
   The build adds the script to every page except the one with the picker. The one-click setup would add it there too.

## Settings for a public repository

- Actions: require approval for all external contributors, and read-only workflow permissions.
- Security: private vulnerability reporting, secret scanning with push protection, Dependabot alerts.
- Rules for `main`: block force pushes and deletions.

## When the token expires

The deploy step fails and the live site stays as it is. Make a new token as in step 2 and replace the secret.
