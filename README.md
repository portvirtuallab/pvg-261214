# Port Virtual Game – pilot 261214PVG website

Static site for students (GitHub Pages) plus one Google Apps Script that writes every answer to Google Sheets in the course folder.

| Page | What it does | Where the data goes |
|---|---|---|
| `index.html` | Landing page with links and dates | – |
| `workbook.html` | Team Workbook: one tab per challenge (1.1, 2.1, 3.1, 4.1, 5.1) plus the B.1 bonus tab (SDG Lines, SDG Airlines, Click & Cargo), automatic calculations, autosave, submit, PDF | `PVG_261214PVG_Team_Workbook_Submissions` (course folder), one tab per challenge |

## 1. Deploy the backend (Google Apps Script, 5 minutes)

1. Sign in with the account that owns the two sheets (coursemanager).
2. Go to https://script.google.com › **New project**. Name it `PVG 261214PVG backend`.
3. Replace the contents of `Code.gs` with `apps-script/Code.gs` from this folder. Save.
4. **Deploy › New deployment** › type **Web app**. Execute as: **Me**. Who has access: **Anyone**. Deploy and authorise.
5. Copy the web app URL (ends in `/exec`). Open it in a browser: you should see `{"ok":true,...}`.

## 2. Connect the site

Open `assets/config.js` and paste the URL into `ENDPOINT`. Until you do, the pages run in preview mode: they work but send nothing.

## 3. Publish on GitHub Pages

1. Create a repository (for example `pvg-261214`) and upload every file of this folder, keeping the `assets/` folder.
2. **Settings › Pages** › Source: **Deploy from a branch** › `main` / root › Save.
3. After about a minute the site is live at `https://<user>.github.io/pvg-261214/`.

## 4. Test before sharing

- Workbook: open `workbook.html?staff=1` (unlocks every tab), choose team `TEST Team`, submit each tab; check the tabs created in the submissions sheet. Delete the test rows afterwards.

## Links to paste in each Port Virtual Game challenge

Each challenge opens its own tab with `?c=`: `workbook.html?c=1.1`, `?c=2.1`, `?c=3.1`, `?c=4.1`, `?c=5.1`, `?c=B.1`.

## Notes

- Workbook tabs unlock at the times in `assets/config.js` (CET), by day, 10 minutes before each session: 1.1, 2.1, 3.1 and B.1 on Monday 14 December at 15:20; 4.1 and 5.1 on Wednesday 16 December at 15:20. The lock is a convenience, not security: the carrier rates and the incident are only published in Port Virtual Game News.
- Work is saved automatically in the browser. Teams should submit from one laptop.
- Each submission is a new row; the latest row per team and challenge is the one to mark.
- “Submit and download PDF” sends the answers to the Google Sheet and saves a branded PDF (jsPDF, bundled in assets/vendor, no external CDN). Teams upload that PDF to the matching challenge in Port Virtual Game. “Download PDF only” saves the PDF without sending. If the PDF library fails to load, the page falls back to the browser print dialog (“Save as PDF”).
