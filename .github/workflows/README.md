# GitHub Actions Auto-Import Pipeline

This workflow automatically validates, generates SQL, and imports exam questions to the database when you push JSON files to the `Exam database/` folder.

## How It Works

```
You push JSON → GitHub Action runs → Validates → Generates SQL → Imports to D1
```

## Setup Required

### 1. Add GitHub Secrets

Go to **Settings → Secrets and variables → Actions** and add:

| Secret | Value | How to Get |
|--------|-------|------------|
| `CLOUDFLARE_API_TOKEN` | Your API token | Cloudflare Dashboard → My Profile → API Tokens → Create Token |
| `CLOUDFLARE_ACCOUNT_ID` | Your account ID | Cloudflare Dashboard → right sidebar |

**Creating the API Token:**
1. Go to https://dash.cloudflare.com/profile/api-tokens
2. Click "Create Token"
3. Use the "Edit Cloudflare Workers" template
4. Add these permissions:
   - `Cloudflare Workers:Edit`
   - `Account:Read`
   - `D1:Edit`
5. Include your account and the `testament-db` database

### 2. How to Use

**Add new exam questions:**

1. Save Gemini output to: `Exam database/winter-2026-midterm.json`

2. Commit and push:
```bash
git add "Exam database/winter-2026-midterm.json"
git commit -m "Add Winter 2026 midterm questions"
git push origin main
```

3. GitHub Action automatically:
   - Validates the JSON
   - Generates SQL file
   - Imports to remote D1 database
   - Commits the generated SQL back to repo

**Add new patterns:**

Same process - save to `Exam database/patterns-new.json` and push.

### 3. Workflow Triggers

The workflow runs when:
- You push any `.json` file to `Exam database/` on main branch
- Manually triggered via "Run workflow" button

### 4. Validate Only Mode

To validate without importing:
1. Go to **Actions → Auto-Import Exam Questions**
2. Click "Run workflow"
3. Set `validate_only` to `true`

## Monitoring

Check the Actions tab to see:
- ✅ Validation passed/failed
- ✅ SQL generated
- ✅ Database import status

## Troubleshooting

**Validation fails:**
- Check the Actions log for specific errors
- Fix the JSON and push again

**Import fails:**
- Verify `CLOUDFLARE_API_TOKEN` has D1 edit permissions
- Check the database ID in `wrangler.toml` matches

**No workflow triggered:**
- Ensure file is in `Exam database/` folder
- Ensure file extension is `.json`
