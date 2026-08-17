# Operation Greek God — Training Tracker

A single-page tracker built for your Recomposition → Hyrox (Jan 2027) program. No backend, no account, no app store — it's four files that run entirely in your browser, hosted free on GitHub Pages so you can open it from your phone, laptop, or any device.

## What it does

- **Today** — shows the correct workout for today automatically, lets you check off exercises and log weights/reps, saves a daily bodyweight/sleep/energy check-in.
- **Week** — the full 7-day split at a glance; tap any day to preview or log it, flags deload weeks automatically (every 6th week).
- **Nutrition** — your exact 3 meals + snack options from the plan, with live macro totals against your 2150 kcal / 175g protein targets, plus a weekly cheat-meal tracker.
- **Progress** — bodyweight and sleep trend charts, auto-tracked PRs on your 5 main lifts, and a DEXA/InBody checkpoint log with fat-mass math done for you.
- **Log Book** — full chronological history of every session and check-in, plus JSON export/import so you can back up or move your data.

Your race countdown and current program week are calculated automatically in the top bar.

## How your data works

All data is stored **locally in your browser** (`localStorage`) — nothing is sent to a server, because there is no server. This means:

- Your data stays private to that browser on that device.
- If you use it on your phone and your laptop, they'll have **separate data** unless you export from one and import into the other (Log Book tab → Export/Import).
- Clearing your browser's site data/cache will erase your log. **Export a backup periodically** — it's one click.
- Do NOT clear your browser history/cache for this site without exporting first.

## Hosting it on GitHub Pages (free, ~5 minutes)

1. Go to [github.com](https://github.com) and log in (or create a free account).
2. Click the **+** in the top right → **New repository**.
3. Name it anything, e.g. `greek-god-tracker`. Set it to **Public**. Click **Create repository**.
4. Click **Add file → Upload files**, then drag in all 4 files from this folder: `index.html`, `style.css`, `app.js`, `plan-data.js`.
5. Scroll down, click **Commit changes**.
6. Go to the repo's **Settings** tab → **Pages** (left sidebar).
7. Under "Build and deployment", set **Source** to **Deploy from a branch**, branch = `main`, folder = `/ (root)`. Click **Save**.
8. Wait ~1 minute, then refresh — GitHub will show your live URL, something like:
   `https://yourusername.github.io/greek-god-tracker/`

Open that URL on your phone, bookmark it, or add it to your home screen (Safari/Chrome → Share → "Add to Home Screen") so it opens like an app.

## Editing your plan

Everything program-specific lives in **`plan-data.js`** — the weekly workout split, exercises, sets/reps, meals, macros, and race date. If your training or nutrition plan changes, edit that file (it's plain, readable JavaScript) and re-upload it to GitHub — no need to touch anything else.

Two dates to check/update at the top of `plan-data.js`:
- `RACE_DATE` — set to your actual confirmed Hyrox India date once registered.
- `PROGRAM_START` — set to the actual day you started Phase 1, so the week counter and deload weeks line up correctly.

## Updating the site later

Any time you want to change the plan or fix something: edit the file locally, then on GitHub go to the file → pencil icon (Edit) → paste in the new content → Commit changes. The live site updates within a minute.
