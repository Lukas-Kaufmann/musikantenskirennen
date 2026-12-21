# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Purpose

Registrations to results of the Vorarlberger Musikantenskirennen, a ski race for music clubs. It
replaces an old Excel/VBA tool with one HTML page, served at https://musikantenskirennen.pages.dev
and also working opened from disk: Startliste from the registration e-mails, printouts, times
typed in the page, results as PDF. Plan: `docs/plans/2026-12-14-0928-feat-race-page-plan.md`.

```sh
npm test             # Node 22: node --test "page/test/*.test.mjs"
npm run build        # dist/Musikantenskirennen.html, the file to hand out for use from disk
npm run build:site   # dist/site/index.html, what Cloudflare Pages serves
```

- `rules.md`: how results are computed, in English and German. Source of truth; keep both
  languages in sync. Its "Notes on the old Excel tool" list where the old tool deviates from the
  rules; those deviations must not be ported.
- `requirements.md`: agreed requirements for the new implementation beyond the rules (data
  checks, re-run behaviour).
- `page/`: the page. Classic scripts under `window.MSK` in `page/js/`, loaded in the order of
  `page/index.html` (browsers refuse ES modules from disk), no dependencies. Open
  `page/index.html` directly while developing; tests load the same scripts into a Node `vm`
  context (`page/test/load.mjs`). `dist/` is built, not committed.
- `tools/testdata/`: made-up registration e-mails and the expected Startliste the page is tested
  against.
- `tools/renndatei_aus_xlsm.py`: converts an old workbook into a Renndatei (the page's save file)
  to compare results: `uv run tools/renndatei_aus_xlsm.py <workbook.xlsm> -o sandbox/claude/x.json`.
- Real registrations, Renndateien and exports hold personal data: keep them in `sandbox/`. The
  repo is public, so no real names in code, comments or commits either.

## Deploy

- Cloudflare Pages project `musikantenskirennen`, connected to the GitHub repo: every push to
  `master` goes live (build command `npm run build:site`, output directory `dist/site`). Don't
  push close to race day; roll back to an earlier deployment in the Pages dashboard.
- `.envrc` (gitignored, direnv) unsets the default `CLOUDFLARE_API_TOKEN`, so `npx wrangler` here
  uses the personal `npx wrangler login`.

## Old Excel tool

Reference workbook: `sandbox/Musikantenskirennen 2025 mit Fahnrich.xlsm`. `sandbox/` is
gitignored; the workbook holds real racer names and birth years, keep it out of git.

Read the VBA source and the sheet data:

```sh
uvx --from oletools olevba --decode -c "sandbox/Musikantenskirennen 2025 mit Fahnrich.xlsm"
uv run --no-project --with openpyxl python -I -W ignore <script.py> "sandbox/Musikantenskirennen 2025 mit Fahnrich.xlsm"
```

Workbook layout (the macros delete and regenerate every `(Druckversion)` sheet):

- `Startliste`: one row per racer, columns A–N = St.Nr, Name, Verein, Jhg, Kap, Ob, Fähn, NAS,
  NIZ, DIS, Laufzeit, AP, Bonus, Gesamtzeit. Flags are `x`. AP, Bonus and Gesamtzeit are written
  by the macros. The category comes from the row block: Damen Alpin 10–158, Damen Snowboard
  162–211, Herren Snowboard 216–255, Herren Alpin 260–523 (table sizing only, not a limit).
- `Daten`: race header in C2–C6, best time in C20 (written by the macros), cutoff year for age
  points in C28 (entered by hand), bonus per age point in C29 (`=C20*0.005`).

VBA modules: `Main.Main` (button "Wertung erstellen") runs `Startliste` (best time, age bonus),
`Wertung_Laufzeit`, `Einzelwertung` and `Mannschaft` in that order. `Beschriftungen` and
`Starterliste` are layout and the printable start list only.
