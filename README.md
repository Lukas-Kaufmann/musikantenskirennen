# Musikantenskirennen

One web page for the Vorarlberger Musikantenskirennen, a yearly ski race for music clubs: from the
registration e-mails to the printed results. It replaces an Excel/VBA workbook from 2011.

**Open the page: https://musikantenskirennen.pages.dev**

## What it does

Five steps, in the order they come up during the year:

1. **Startliste aus Anmeldungen**: paste the registration e-mails; the page builds the Startliste
   and lists everything that needs a decision.
2. **Starterliste**: printed in start-number order, it doubles as the chart at the finish.
3. **Renndaten**: type the times from the chart, mark NAS/NIZ/DIS, add late entries.
4. **Prüfen**: open items, and the Kontrollliste to compare against the chart.
5. **Ergebnisse**: categories, roles, run times and teams, printed or saved as PDF.

A Probelauf with made-up data rehearses every step on the team's laptop and printer.

## Race data stays on the laptop

The page has no server side; Cloudflare only serves the file. Racer data lives in the browser as an
autosaved working copy and in the Renndatei, a file the race admin saves. Browsers can clear stored
data, so the Renndatei is the record: save it after every step. The page also works saved to disk
and opened without internet.

## Rules

- [rules.md](rules.md): how results are computed, in English and German.
- [requirements.md](requirements.md): data checks and re-running after corrections.

## Development

Node 22, no dependencies. Open `page/index.html` directly while developing.

```sh
npm test             # unit tests
npm run build        # dist/Musikantenskirennen.html, one file to use from disk
npm run build:site   # dist/site/index.html, what Cloudflare Pages serves
```

Every push to `master` goes live on Cloudflare Pages. Don't push close to race day; earlier
deployments can be restored in the Pages dashboard.

Never commit real registrations, Renndateien or exports: they hold personal data. Tests use the
made-up registrations in `tools/testdata/`.

---

🤖 claude opus 5.5 contributed
