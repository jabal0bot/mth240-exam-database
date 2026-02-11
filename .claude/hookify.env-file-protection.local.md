---
name: warn-env-file-edits
enabled: true
event: file
conditions:
  - field: file_path
    operator: regex_match
    pattern: \.env
---

⚠️ **Editing sensitive .env file**

You're modifying a `.env` file which typically contains secrets and configuration.

**Security checklist:**
- [ ] Is this file in `.gitignore`? (Should be!)
- [ ] Are you adding actual secrets or just config?
- [ ] Should this value be in D1 database instead?
- [ ] Will this break the Cloudflare Workers deployment?

**Arkived-specific notes:**
- Cloudflare Workers use `wrangler.toml` for most config
- Secrets should use `wrangler secret put`
- D1 database config is in `wrangler.toml`, not `.env`
- Frontend env vars must be prefixed with `VITE_`

**If adding API keys:**
Make sure the file is gitignored and the key is rotated if it was ever committed.
