# House Jobs

A small personal app for keeping track of jobs around the house: repairs, upgrades,
upkeep, and bills or refunds that need chasing.

<p>
  <img src="screenshots/home.png" width="200" alt="Job list">
  <img src="screenshots/job.png" width="200" alt="A job with photos and details">
  <img src="screenshots/new.png" width="200" alt="Adding a new job">
  <img src="screenshots/dark.png" width="200" alt="Job list in dark mode">
</p>

It's styled like a native iPhone app: frosted-glass navigation bars and buttons,
large titles that collapse as you scroll, Settings-style grouped lists with coloured
icons, sliding segmented controls, floating sheets, a Dynamic Island-style
notification, slide transitions between screens, and automatic light/dark mode. On
Apple devices it uses the system San Francisco font.

## What it does

- **Log a job in seconds.** Snap a photo (or several), give it a name and a note on what
  needs doing. The date and time are logged automatically.
- **Job types**: Repair, Upgrade, Bill to chase, Upkeep, Other, each with its own colour.
- **Priority, room, due date, cost and who's involved** (tradesperson, supplier, or who
  owes you money).
- **Bills to chase**: tap *Log a chase*, pick how you chased (phone, email, letter…), add
  a note like a reference number, and set when to chase again. The app counts the chases
  and shows when you last chased.
- **History for every job**: started, done, notes, chases and edits, each with a date.
- **Home screen summary**: open jobs, overdue jobs and the total £ still to chase.
  Filter by type and status, search everything (including notes), and sort by urgency,
  date or due date.
- **Works offline** and installs to your phone's home screen like a normal app.
- **Backup and restore** to a single file (photos included), plus a CSV export for
  spreadsheets.
- Light and dark mode.

## Your data

Everything is stored **on your device only**, in the browser's built-in database
(IndexedDB). Nothing is uploaded and there's no account or server. That also means:

- Data on your phone and data on your laptop are separate.
- If you clear the browser's website data, or lose the phone, the jobs go with it, so use
  **Settings → Back up** now and then and keep the file in iCloud Drive or Google Drive.
  The app nudges you if you haven't backed up in 30 days.
- Photos are shrunk to 1600px before saving, so a few hundred jobs only take tens of MB.

## Put it online with GitHub Pages (free)

1. Merge this folder into your `main` branch (or pick this branch in step 3).
2. On GitHub, open the repo → **Settings** → **Pages**.
3. Under *Build and deployment*, choose **Deploy from a branch**, select `main` and
   `/ (root)`, then **Save**.
4. After a minute the app is at
   `https://<your-username>.github.io/<repo-name>/home-jobs/`

Then on your phone:

- **iPhone**: open that link in **Safari** → Share → **Add to Home Screen**.
- **Android**: open it in **Chrome** → ⋮ → **Install app**.

Opening it from the home screen gives you the full-screen app. On iPhone, installing it
also stops Safari from clearing its storage when you haven't used it for a while.

## Running it on your computer

No build step and nothing to install. Any static web server will do:

```sh
cd home-jobs
python3 -m http.server 8000
# open http://localhost:8000
```

(Opening `index.html` straight from disk won't work, because browsers block modules on
`file://` URLs.)

## Files

| File | What it is |
| --- | --- |
| `index.html` | Page shell |
| `app.js` | All the screens and logic (list, job, form, settings) |
| `db.js` | Saving jobs and photos in IndexedDB |
| `styles.css` | Look and feel, including dark mode |
| `sw.js` | Service worker for offline use |
| `manifest.webmanifest`, `icons/` | Home-screen app name and icons |

**Shipping a change:** bump `CACHE` in `sw.js` (for example `house-jobs-v2`) so phones pick
up the new files. Installed copies update the next time they're opened with a connection.
