---
title: Race page, from registrations to results - Plan
type: feat
date: 2026-12-14
topic: race-page
artifact_contract: ce-unified-plan/v1
product_contract_source: ce-brainstorm
execution: code
---

# Race page, from registrations to results - Plan

## Goal Capsule

- Objective: for the 2027 race, the race admin gets from the registration e-mails to printed
  results on their own laptop, without Excel macros, without Python and without the developer at
  their side.
- Means: one self-contained HTML page that walks through the year's steps, keeps a working copy
  in the browser and saves the race data to a Renndatei (KTD1, KTD2, KTD3).
- Product authority: [rules.md](../../rules.md) for results, [requirements.md](../../requirements.md)
  for data checks and re-runs, this Product Contract for the page. Hosting on Cloudflare is not
  active scope.
- Open blockers: none. Whether the page carries the 2027 race alone is decided after the
  Probelauf.
- Execution profile: build from U1 to U13 in order; pure modules test-first under Node, screens
  verified in a browser opened from disk.
- Stop conditions: stop and report when the page cannot match `tools/startliste.py` on the sample
  e-mails, or when a requirement proves infeasible for a page opened from disk.
- Finishing: the developer builds the file, sends it to the race admin and runs the Probelauf with
  them. The repo has no remote: work is committed on the default branch and not pushed.

---

## Product Contract

### Summary

One HTML file that takes the race admin through the year in five numbered steps: Startliste from
the pasted registration e-mails, Starterliste, times typed from the paper chart,
checks with Kontrollliste, Ergebnisse as PDF. The browser keeps an autosaved working copy, the
Renndatei is the record, and a one-way Excel export in the old Startliste layout keeps the old tool
as a fallback. A built-in Probelauf with made-up data lets the team rehearse every step.

### Problem Frame

The Musikantenskirennen is evaluated once a year with an Excel/VBA workbook last changed in 2011.
Office blocks macros in downloaded files, and the macros keep state between runs, so corrections
can leave wrong results (requirements.md, "Re-running after corrections"). Before that, the racers
from the website form's registration e-mails are typed into the workbook by hand.
`tools/startliste.py` automates that step, but it needs Python and a terminal, which the team does
not have.

The race admin is a volunteer, not technical, and does each step once a year, so every use is a
first use. On race day, times are written on a paper chart at the finish and copied by hand. One
wrong fast time shifts every age bonus (rules.md, rule 4).

### Terms

| Term | Meaning |
|---|---|
| Anmeldung | One registration e-mail from the website form, one per team |
| Startliste | The racers with start numbers, per category |
| Hinweis | A note from step 1 that needs a human decision |
| Starterliste | Printout of the Startliste in St.Nr order for the start, the finish and the clubs |
| Kontrollliste | Printout of the stored times, compared against the filled-in Starterliste |
| Offene Punkte | Data problems found by the checks |
| Ergebnisse | All result lists of rules.md, printed or saved as PDF |
| Renndatei | The file the page saves the race data to and opens it from |
| Probelauf | Rehearsal of every step with made-up data |

### Actors

- A1. Race admin: receives the registration e-mails, makes the Startliste, types the times, prints
  the results. Non-technical, Windows laptop, once a year.
- A2. Checker on race day: compares the Kontrollliste with the paper chart.
- A3. Developer: hands over the page file and runs the Probelauf with the team.

### Key Decisions

- **The whole page in one plan.** (session-settled: user-directed — chosen over planning the
  Startliste step or the evaluation step first: the new evaluation is meant for the 2027 race.)
- **Jahres-Fahrplan as the page structure.** (session-settled: user-directed — chosen over a start
  page with two buttons and over one drop area that guesses the input: the page doubles as the
  runbook, and steps done on paper stay visible.) Governs R1, R2.
- **Times and corrections are typed in the page.** (session-settled: user-directed — chosen over
  typing them into Excel and importing the workbook: values are checked while typing, and Excel's
  time values versus text no longer matter.) Governs R19, R20, R21, R22, R23.
- **The browser keeps a working copy; the Renndatei is the record.** (session-settled:
  user-approved — chosen over browser storage alone: browser data is tied to one browser and can
  be cleared silently.) Governs R6, R7, R8, R9.
- **The Renndatei is the page's own file; Excel is a one-way export in the old Startliste
  layout.** (session-settled: user-directed — chosen over an .xlsx save file the page reads back
  and over no Excel at all: keeps the old .xlsm as a fallback without an importer.) Governs R7,
  R11.
- **Late entries are typed by hand.** (session-settled: user-directed — chosen over merging new
  e-mails into an existing Startliste and over re-creating it: simpler, and the checks catch
  typos.) Governs R22.
- **Three printouts: Starterliste, Kontrollliste, Ergebnisse.** (session-settled:
  user-directed — chosen over printing only start list and results: paper chart and screen share
  one order, so copying errors are caught before the prize-giving. A separate Zielblatt was
  dropped once the Starterliste had the same columns: racers start by St.Nr, so the Starterliste
  in St.Nr order serves the finish too.) Governs R17, R18, R26, R27.
- **Open items warn, never block.** (session-settled: user-directed — chosen over a VORLÄUFIG stamp
  and over blocking until cleared: open items must not hold up the prize-giving.) Governs R25,
  R29.
- **One self-contained file; hosting later.** (session-settled: user-directed — chosen over
  hosting on Cloudflare from the start: works offline, needs no accounts yet, and the rehearsed
  file is the race-day file.) Governs R4.
- **Page text in German; outputs always German.** The user first set German, or English by
  browser language, then changed it to German always, with the English texts kept for later.
  (session-settled: user-approved — outputs stay German rather than following the page language:
  they go to the clubs.) Governs R3.
- **E-mail text is pasted.** The admin's mail program is unknown, and copying text works in all of
  them. Governs R13.
- **The cutoff year comes from the race date.** A typed cutoff year drifted in the 2025 workbook
  (ideation #6). Governs R12.

### Requirements

#### Page and flow

- R1. The page shows the year as five numbered steps: 1 Startliste aus Anmeldungen, 2 Starterliste,
  3 Renndaten, 4 Prüfen, 5 Ergebnisse. Each step says when in the year it happens
  and what it needs.
- R2. Every step can be opened at any time; a step that needs race data says so when none is
  loaded.
- R3. Page text is always German, whatever the browser language. The English texts stay in the
  page for later use; no other languages. Printouts and the Excel export are always German.
- R4. The page is one self-contained file that works when opened from disk without internet and
  loads nothing from the internet. The same file can later be served from a web address unchanged.
- R5. A Probelauf loads made-up race data so every step, printouts included, can be tried; it
  never changes the real race data.

#### Race data and saving

- R6. The page keeps the race data in the browser as a working copy, saved after every change, and
  continues from it when reopened in the same browser.
- R7. The Renndatei is the record: the page saves the race data to a file on request and restores
  it completely from that file on any laptop or browser.
- R8. The page shows when the Renndatei was last saved and whether there are changes since. It
  asks to save after step 1, after typing times, and before printing the Ergebnisse.
- R9. Starting a new Startliste or opening a Renndatei replaces the working copy, after a
  confirmation when the working copy has changes not saved to a Renndatei.
- R10. The race data holds only inputs: race header, racers, times, statuses and roles. Results are
  recomputed every time, per requirements.md "Re-running after corrections".
- R11. The Excel export writes the racers in the old tool's Startliste layout, as
  `tools/startliste.py` does, plus times and statuses when present, so the rows paste into the old
  .xlsm. The page never reads Excel files.

#### Step 1: Startliste from the Anmeldungen

- R12. Step 1 asks for the race date and the header text for printouts. The cutoff year (rules.md,
  rule 3) is derived from the date and shown, never typed.
- R13. The admin pastes the text of any number of registration e-mails at once; dropping saved
  e-mail text files works too.
- R14. Reading the e-mails, assigning start numbers and the Hinweise follow `tools/startliste.py`;
  `tools/testdata/README.md` lists the cases it covers.
- R15. Step 1 shows each Hinweis in plain words with the Anmeldung it came from, and the free start
  numbers per category for late entries.
- R16. Step 1 can be repeated with all e-mails until the Starterliste is sent out. Repeating it
  replaces the racers and may change start numbers; R9 applies.

#### Step 2: Starterliste

- R17. The Starterliste lists St.Nr, name, club and Jahrgang per category, for the start and the
  clubs. It looks like the old Excel tool's: the race header once, the categories one after
  another, empty NAS, NIZ, DIS and Laufzeit columns, every cell framed.
- R18. The Starterliste is in St.Nr order, the start order, so the finish crew fills it in by
  hand: a new category starts wherever the category changes, and a late entry numbered after the
  last category appears there, under their category's name.

#### Step 3: Renndaten

- R19. Times are typed in Starterliste order; each row shows St.Nr and name, and one key moves to
  the next row.
- R20. A time is checked while typing; a value that is not a valid time is marked at once and not
  stored as a time.
- R21. NAS, NIZ or DIS can be set per racer; a racer with one of them needs no time.
- R22. The admin can add a racer as a late entry. The page proposes the lowest free start number in
  the category's range, or the number after the highest start number when that range is used up.
- R23. The admin can correct any racer's name, club, Jahrgang, category, roles and start number,
  and remove a racer.

#### Step 4: Prüfen

- R24. Offene Punkte lists every check in requirements.md "Data checks", each naming the racers
  concerned and leading to where they are fixed.
- R25. A racer without time and without NAS/NIZ/DIS never counts as 0:00: they are in no ranking,
  not part of the best time, and listed as an Offener Punkt.
- R26. The Kontrollliste prints St.Nr, name and the stored time or status in Starterliste order, for
  a second person to compare with the paper chart.

#### Step 5: Ergebnisse

- R27. The Ergebnisse implement every rule in rules.md, including where the old tool deviates, as
  A4 pages that the browser's print dialog saves as PDF.
- R28. Each Ergebnisse page header names the race, the best time with its St.Nr, and the cutoff
  year.
- R29. Printing works with Offene Punkte open: the page shows them next to the print button, and
  the Ergebnisse end with a page that lists them. Without open items, that page is left out.

### Key Flows

```mermaid
flowchart TB
  M[Registration e-mails] -->|pasted| S1[1 Startliste]
  S1 --> D[(Race data, working copy in the browser)]
  D <-->|save and open| R[Renndatei]
  D --> S2[2 Starterliste]
  S2 --> P[Paper chart at the finish]
  P -->|typed| S3[3 Renndaten: times, late entries, corrections]
  S3 --> D
  D --> S4[4 Offene Punkte and Kontrollliste]
  D --> S5[5 Ergebnisse as PDF]
  D -->|one way| X[Excel export in the old Startliste layout]
```

- F1. Startliste after registration closes
  - Trigger: registration closes, December or January.
  - Actors: A1.
  - Steps: open the page file, step 1, enter race date and header, paste all e-mails, read the
    Hinweise, fix racers or ask the clubs, save the Renndatei, print the Starterliste and send it
    out, export to Excel if wanted.
  - Covered by: R8, R11, R12, R13, R14, R15, R16, R17.
- F2. Late entry
  - Trigger: a club registers or adds a racer after the Starterliste was sent out.
  - Actors: A1.
  - Steps: open the page, continue from the working copy or open the Renndatei, step 3, add the
    racer with the proposed start number, reprint the Starterliste if already printed,
    save the Renndatei.
  - Covered by: R6, R7, R17, R18, R22.
- F3. Race day
  - Trigger: the last racer is through the finish and the paper chart is complete.
  - Actors: A1, A2.
  - Steps: type times and statuses in step 3, save the Renndatei, step 4: read the Offene Punkte and
    print the Kontrollliste. A2 compares it with the paper chart; A1 fixes mismatches. Step 5:
    print the Ergebnisse or save them as PDF, save the Renndatei, export to Excel for the archive.
  - Covered by: R8, R19, R20, R21, R23, R24, R25, R26, R27, R28, R29.
- F4. Probelauf
  - Trigger: some weeks before the race.
  - Actors: A1, A3.
  - Steps: run every step with the made-up data on the team's laptop and printer.
  - Covered by: R5.

### Acceptance Examples

- AE1. Covers R25, R29. Given St.Nr 47 has no time and no status, when the admin prints the
  Ergebnisse, then 47 is in no ranking and not part of the best time, the Offene Punkte next to the
  print button list 47, and the last page of the Ergebnisse lists 47.
- AE2. Covers R6, R7, R8. Given 120 times were typed and the Renndatei was saved at 14:30, and 10
  more times were typed after that, when the browser data is cleared and the Renndatei is opened on
  another laptop, then the 120 times are there and the 10 are not. Before that, the page showed
  changes since 14:30.
- AE3. Covers R9, R16. Given the working copy has changes not in a Renndatei, when the admin starts
  step 1 again, then the page asks before replacing the racers.
- AE4. Covers R5. Given real race data in the working copy, when the admin runs the Probelauf and
  goes back, then the real race data is unchanged.
- AE5. Covers R3. Given the browser language is English, then the page text is German. Given the
  page is switched to English by hand, then the Starterliste and the Excel export stay German.
- AE6. Covers R22. Given Damen Alpin uses St.Nr 1–35 and 36–45 are free, when a Damen Alpin late
  entry is added, then the page proposes 36. Given 36–45 are all taken, then it proposes the number
  after the highest start number.
- AE7. Covers R20. Given the admin types "1:08,3x" as a time, then the field is marked and no time
  is stored for that racer.

### Success Criteria

- The race admin completes the Probelauf, all five steps and printouts on their own printer,
  without the developer's help, weeks before the race.
- The page gives the same Startliste and Hinweise as `tools/startliste.py` for
  `tools/testdata/anmeldungen` (17 registrations, 108 racers, 12 Hinweise); the script is then
  removed.
- The Ergebnisse for the 2025 race data differ from the old tool's printouts only where rules.md
  "Notes on the old Excel tool" says they should. This is a developer check; the 2025 data stays in
  `sandbox/`.
- Whether the old .xlsm runs alongside the page in 2027 is decided after the Probelauf.

### Scope Boundaries

#### Deferred for later

- Hosting on Cloudflare and club-owned accounts; R4 keeps the file unchanged for that.
- Merging new registration e-mails into an existing Startliste.
- Typing times on several laptops at once.
- A VORLÄUFIG or ENDGÜLTIG stamp, or a release step.
- Publishing results online.

#### Outside this page

- Reading Excel files, including old workbooks.
- Changes to the website's registration form.
- Timing hardware.

### Dependencies / Assumptions

- The admin's mail program is unknown; copying the e-mail text works in all of them.
- The team uses Windows laptops (ideation); the browser is assumed to be Edge or Chrome,
  unconfirmed.
- One laptop and one browser hold the working copy at a time; moving to another means opening the
  Renndatei.
- The 2027 race is presumably in late January 2027; the Probelauf has to fit before it.
- Who types the times on race day, and whether it is the same person as for step 1, is unknown.

### Sources / Research

- [rules.md](../../rules.md), [requirements.md](../../requirements.md): results and data checks.
- `tools/startliste.py`, `tools/testdata/README.md`: Startliste behaviour and test cases.
- [Ideation](../ideation/2026-12-11-evaluation-tool-platform-and-delivery-ideation.html): #1 static
  page (its Excel input is superseded here), #3 paper chart and Kontrollliste, #4 Übungsrennen, #6
  cutoff year from the race date, #7 Ergebnisse pack.
- `sandbox/Musikantenskirennen 2025 mit Fahnrich.xlsm`: the old tool, kept out of git. Its VBA
  (`uvx --from oletools olevba --decode -c <workbook>`) shows the print order in
  `Einzelwertung_Main` and that `Formatierung_überprüfen` rejects any Laufzeit cell whose number
  format is not `mm:ss.00`. Its `Daten` sheet holds the race header as Name des Rennens, Datum, Ort,
  Start and Kampfrichter.

---

## Planning Contract

Product Contract preservation: unchanged, except that its Outstanding Questions section was
removed: every question in it was deferred to planning and is answered by KTD3, KTD4, KTD5, KTD11,
U12 and the Assumptions below.

### Key Technical Decisions

- KTD1. **Classic scripts under one global namespace, no dependencies, no bundler.** Browsers
  refuse ES modules on a page opened from disk, but load classic `<script src>` files, so
  `page/index.html` runs by double-click during development. Tests load the same files into a
  Node `vm` context in the same order. Rejected: ES modules plus a bundler, which adds a
  toolchain the next maintainer has to keep alive.
- KTD2. **The one file is assembled by a dependency-free Node script.** `tools/build-page.mjs`
  inlines the stylesheet and scripts of `page/index.html` into `dist/Musikantenskirennen.html` and
  stamps the build date and git commit into the footer, so the rehearsed file can be told apart
  from a later one. `dist/` is not committed. (session-settled: user-directed — chosen over
  hosting on Cloudflare from the start: works offline, needs no accounts yet, and the rehearsed
  file is the race-day file.) Governs R4.
- KTD3. **Race data is one JSON object of inputs; the Renndatei is that object as a `.json`
  file.** It carries a format marker and a version, the race header, and the racers with start
  number, name, club, Jahrgang, category, roles, run time and status. Run times are whole
  hundredths of a second. File names carry the race year and the save time, for example
  `Musikantenskirennen-2027-Renndatei-2027-01-23-1430.json`. (session-settled: user-directed —
  chosen over an .xlsx save file read back by the page and over no Excel at all: keeps the old
  .xlsm fallback without an importer.) Governs R7, R10.
- KTD4. **The working copy lives in `localStorage` and is rewritten after every change.** The page
  asks the browser for persistent storage where it offers that. A Probelauf never touches
  `localStorage`; it runs in memory only. (session-settled: user-approved — chosen over browser
  storage alone: browser data is tied to one browser and can be cleared silently.) Governs R5,
  R6.
- KTD5. **Saving writes one file in place where the browser allows it, otherwise downloads a
  timestamped copy.** Edge and Chrome offer a save dialog whose file the page can overwrite on
  every later save in the same session. Other browsers fall back to a download whose time-stamped
  name keeps the newest copy findable. Opening uses a file chooser or drop. The in-place file
  belongs to the race it was saved from: the page forgets it whenever the race is replaced
  (Startliste created, Renndatei opened, Probelauf started or ended), so the next save asks for a
  file again and never overwrites another race's Renndatei. Governs R7, R8.
- KTD6. **The Startliste logic is a line-by-line port of `tools/startliste.py`, held to a golden
  fixture.** Before porting, the script's own functions write
  `tools/testdata/startliste-expected.json`
  (racers, numbers, free ranges, Hinweise with their source and line) from all sample e-mails. The
  page must reproduce it. Python's `casefold`, `\W` and `split()` need Unicode-aware equivalents
  (ß, umlauts, all whitespace). Governs R14.
- KTD7. **Results are computed in hundredths and rounded once.** Bonus = age points × 0.005 × best
  time, unrounded. Total = run time − bonus. Totals and team times round half up to the hundredth,
  with a tolerance far below a hundredth to absorb floating-point error. Ranks compare the rounded
  values. Ties list the older racer first, then the lower start number. The old tool rounded only
  for display (`mm:ss.00`), which is half-up. Governs R25, R27.
- KTD8. **The Excel export is a minimal .xlsx written by the page itself.** It is an uncompressed
  zip with inline strings, one bold style and the number format `mm:ss.00` on Laufzeit cells. The
  old macro rejects Laufzeit cells with any other format. Rows and category blocks match
  `tools/startliste.py`, including the shift when a category outgrows its block. Rejected: an
  Excel library, which is large and, in its free edition, cannot write the bold style.
  (session-settled: user-directed — chosen over an .xlsx save file and over no Excel: keeps the old
  .xlsm fallback without an importer.) Governs R11.
- KTD9. **Printouts are HTML print views.** The page renders one printout into a print area,
  print CSS hides everything else, and the browser's print dialog prints it or saves a PDF. A4
  portrait. The race header sits in the repeating table header, so every printed page carries it.
  Printouts and the Excel export use German strings directly, never the page language. Governs
  R3, R17, R18, R26, R27, R28, R29.
- KTD10. **Page language comes from `navigator.language`, the browser's first language.** A
  value starting with `de` selects German; anything else selects English. All page text goes
  through one string table with identical keys for both languages. Governs R3.
- KTD11. **Accepted time input: minutes optional, then seconds, then one or two decimals after a
  comma or a dot.** For example 1:08,34, 1:08.34, 68,34, 68.3. Seconds must be under 60 when
  minutes are given; hours, three decimals and anything else are invalid. Times display as
  `mm:ss.00`, the old tool's format the team knows (01:08.34). Governs R20.
- KTD12. **The Probelauf is the sample e-mails plus generated times.** `page/js/probelauf.js`
  embeds the made-up e-mails from `tools/testdata/anmeldungen/` and fills deterministic times with
  every rule edge: a tie, NAS, NIZ, DIS, one missing time, two roles on one racer, a team under
  five. Everything printed or saved in a Probelauf is marked PROBELAUF. Governs R5.

### Assumptions

These fill product gaps no one settled; each is the default the page implements.

- A racer without Jahrgang is ranked with 0 age points and listed as an Offener Punkt. Among equal
  times they come last. requirements.md only says such a racer is flagged.
- The Ergebnisse follow the old tool's order: Damen Alpin, Damen Snowboard, Herren Snowboard,
  Herren Alpin, Kapellmeister, Obmann, Fähnrich, NAS/NIZ/DIS, then the run-time list, then the
  teams, then the open-items page.
- A team lists its five counted racers as in the old tool: full result rows, rank and club
  spanning them, the team time in the last. Equal team times share a rank and are ordered by club
  name. Teams with fewer than five ranked racers follow, unranked.
- Ten start numbers stay free after each category, as in `tools/startliste.py`, until the
  organizers say otherwise.
- The similar-club-names Offener Punkt stays until the names are made equal or the race ends;
  there is no way to dismiss it, which keeps the race data free of decisions about warnings.
- The race header has the old `Daten` sheet's fields: Name des Rennens, Datum, Ort, Start,
  Kampfrichter. Only the date is required; the cutoff year comes from it.
- Edge and Chrome on Windows are the target. Firefox is expected to work; Safari is not tested.
- The developer compares the 2025 results by converting the old workbook into a Renndatei with a
  script in `tools/` and opening that in the page (U12).

### High-Level Technical Design

The scripts and their direction of use. Arrows point from user to used.

```mermaid
flowchart TB
  app[app.js: Fahrplan screens] --> text[text.js: DE and EN strings]
  app --> anm[anmeldungen.js: e-mails to Startliste]
  app --> race[race.js: race data and edits]
  app --> store[storage.js: working copy and Renndatei]
  app --> print[print.js: three printouts]
  app --> xlsx[xlsx.js: Excel export]
  app --> rules[rules.js: Ergebnisse]
  app --> checks[checks.js: Offene Punkte]
  app --> probe[probelauf.js: sample data]
  anm --> core[core.js: namespace and helpers]
  race --> time[time.js: parse and format times]
  rules --> time
  checks --> rules
  print --> rules
  print --> checks
  xlsx --> time
  store --> race
  probe --> anm
```

The race data's lifecycle, which drives the save indicator and the replace confirmation:

```mermaid
stateDiagram-v2
  [*] --> Empty
  Empty --> Changed: Startliste created
  Empty --> Saved: Renndatei opened
  Saved --> Changed: any edit
  Changed --> Saved: Renndatei saved
  Changed --> Changed: any edit, working copy rewritten
  Saved --> Empty: new race confirmed
  Changed --> Empty: new race confirmed after warning
  Empty --> Probelauf: Probelauf started
  Saved --> Probelauf: Probelauf started
  Changed --> Probelauf: Probelauf started
  Probelauf --> Empty: Probelauf ended, no working copy
  Probelauf --> Saved: Probelauf ended, saved working copy reloaded
  Probelauf --> Changed: Probelauf ended, working copy with unsaved changes reloaded
```

Evaluation as one pure function. This sketch shows direction only; it does not specify the
implementation.

```text
evaluate(race):
  classify each racer: ranked (time, no status) | out (NAS/NIZ/DIS) | open (no time, no status)
  best      = min run time over ranked
  cutoff    = year(race date) - 30
  perPoint  = best * 0.005
  for ranked: points = max(0, cutoff - year) or 0 without year
              total  = run - points * perPoint          (unrounded)
  categories = rank(ranked by category, key round(total), tie: older, number)
  roles      = rank(ranked with role R, same key) for R in Kap, Ob, Fähn
  runList    = rank(all ranked, key run time, tie: older, number)
  teams      = group ranked by trimmed club; ranked if >= 5: sum of 5 smallest totals
  open       = data checks from requirements.md
```

### Output Structure

```text
page/
  index.html            shell markup; lists style.css and the scripts in load order
  style.css             screen and print styles
  js/                   core, text, time, anmeldungen, race, storage, rules, checks,
                        print, xlsx, probelauf, app
  test/                 load.mjs plus one *.test.mjs per pure script
tools/
  build-page.mjs        assembles dist/Musikantenskirennen.html
  renndatei_aus_xlsm.py converts the old workbook into a Renndatei (developer only)
  testdata/startliste-expected.json
package.json            test and build scripts, no dependencies
```

### Implementation Constraints

- No runtime or development dependencies; Node 22 runs the tests and the build.
- Nothing the page loads comes from the internet (R4).
- Code comments and test names stand alone: no R, KTD, U or AE identifiers in them.
- Real race data never enters git; scratch files and the 2025 conversion output go to
  `sandbox/claude/`.
- Text files wrap around 100 characters.

### Risks

| Risk | Mitigation |
|---|---|
| A browser keeps no storage for a page opened from disk, or a cleanup tool wipes it | The Renndatei is the record (KTD3); the page asks to save at the points R8 names |
| The save dialog that overwrites one file is missing on the race laptop | Timestamped download fallback (KTD5); the Probelauf shows which path the laptop takes |
| The port drifts from `tools/startliste.py` | Golden fixture from the script itself (KTD6), kept after the script is removed |
| Floating-point error flips a rounded time | Hundredths, one rounding step with a tolerance (KTD7); tests on half-way values |
| Print layout differs on the team's printer | The Probelauf prints every printout on that printer weeks before the race |
| Excel export rejected by the old macro | `mm:ss.00` format on Laufzeit cells (KTD8); checked by opening the export in the old .xlsm |

---

## Implementation Units

| U-ID | Title | Key files | Depends on |
|---|---|---|---|
| U1 | Skeleton, build and test harness | `page/index.html`, `tools/build-page.mjs`, `page/test/load.mjs` | — |
| U2 | Run times | `page/js/time.js` | U1 |
| U3 | Anmeldungen to Startliste | `page/js/anmeldungen.js`, `tools/testdata/startliste-expected.json` | U1 |
| U4 | Race data, Renndatei and working copy | `page/js/race.js`, `page/js/storage.js` | U2, U3 |
| U5 | Ergebnisse and Offene Punkte | `page/js/rules.js`, `page/js/checks.js` | U2, U4 |
| U6 | Printouts | `page/js/print.js`, `page/style.css` | U5 |
| U7 | Excel export | `page/js/xlsx.js` | U2, U4 |
| U8 | Fahrplan shell, language, saving, Probelauf | `page/js/app.js`, `page/js/text.js`, `page/js/probelauf.js` | U4 |
| U9 | Steps 1 and 2 | `page/js/app.js` | U3, U6, U7, U8 |
| U10 | Step 3 Renndaten | `page/js/app.js` | U8 |
| U11 | Steps 4 and 5 | `page/js/app.js` | U5, U6, U8 |
| U12 | 2025 comparison converter | `tools/renndatei_aus_xlsm.py` | U4 |
| U13 | Retire `startliste.py`, update docs | `CLAUDE.md`, `tools/testdata/README.md` | U3, U9 |

### U1. Skeleton, build and test harness

**Goal:** an empty page that opens from disk, a build that turns it into one file, and a Node test
loader for the scripts.

**Requirements:** R4 (KTD1, KTD2)

**Dependencies:** none

**Files:** `page/index.html`, `page/style.css`, `page/js/core.js`, `tools/build-page.mjs`,
`page/test/load.mjs`, `page/test/build.test.mjs`, `package.json`, `.gitignore`

**Approach:**
1. `core.js` creates the single global namespace and the small shared helpers (HTML escaping,
   element creation).
2. `index.html` lists `style.css` and every script in load order; later units add their scripts
   there.
3. `build-page.mjs` reads `index.html`, replaces each `<link rel="stylesheet">` and `<script src>`
   with the file's content, stamps build date and `git rev-parse --short HEAD` (when available),
   and writes `dist/Musikantenskirennen.html`.
4. `load.mjs` reads the script list from `index.html` and runs the files in a `vm` context with a
   minimal `window`, so tests see what the browser sees.
5. `package.json` holds `test` and `build` scripts and no dependencies; `.gitignore` adds `dist/`.
   The test script is `node --test "page/test/*.test.mjs"`: a directory argument fails on Node 22,
   and the glob keeps `load.mjs` from running as a test.

**Test scenarios:**
- The built file contains no `<script src`, no `<link` to a stylesheet, and no `http://` or
  `https://` in any `src` or `href`.
- The built file contains each script's content exactly once, in the order of `index.html`.
- The built file carries the build stamp.
- The loader exposes the namespace from `core.js`; HTML escaping turns `<`, `&` and `"` into
  entities.

**Verification:** `page/index.html` and the built file both open from disk without console errors.

### U2. Run times

**Goal:** one place that reads typed run times and formats times for screen and print.

**Requirements:** R20 (KTD11)

**Dependencies:** U1

**Files:** `page/js/time.js`, `page/test/time.test.mjs`

**Approach:** parsing returns whole hundredths or an invalid marker; formatting turns hundredths
into `mm:ss.00`. Rounding of computed totals belongs to U5, not here.

**Execution note:** test-first; this is the contract every other module relies on.

**Test scenarios:**
- `1:08,34`, `1:08.34` and `68,34` all read as 6834 hundredths.
- `68,3` reads as 6830; `0:59,99` and `59,99` read as 5999.
- Surrounding spaces are ignored.
- Covers AE7. `1:08,3x` is invalid.
- Seconds over 59 after minutes are invalid: `1:68,00`.
- Three decimals are invalid: `1:08,345`.
- Hours, negative values and an empty string are invalid: `1:02:03,00`, `-5,00`, ``.
- 6834 formats as `01:08.34`; 0 formats as `00:00.00`; 61234 formats as `10:12.34`.

**Verification:** all scenarios pass under `npm test`.

### U3. Anmeldungen to Startliste

**Goal:** turn pasted or dropped registration e-mails into racers with start numbers, free
numbers per category and Hinweise, exactly as `tools/startliste.py` does.

**Requirements:** R13, R14, R15; F1 (KTD6)

**Dependencies:** U1

**Files:** `page/js/anmeldungen.js`, `page/test/anmeldungen.test.mjs`,
`tools/testdata/startliste-expected.json`

**Approach:**
1. Generate the fixture first: a throwaway script in `sandbox/claude/` imports
   `tools/startliste.py` and runs the same pipeline as its `main` on all files of
   `tools/testdata/anmeldungen/`: `parse`, the Hinweis for a mail without Datum/Uhrzeit, the
   stable sort by timestamp with undated registrations last, `check_registration`, `check_across`
   and `assign_numbers`. It writes racers, free ranges and Hinweise (source, line, message, in the
   order `main` emits them) as JSON. Commit only the JSON.
2. Port the parser, checks and numbering. Input is a list of sources, each a name (file name, or
   empty for pasted text) and its text.
3. Hinweise come out as a kind plus parameters plus the source, the line and the Anmeldung (club
   and timestamp) they belong to. U8's string table turns them into words.
4. The block-capacity Hinweis that `startliste.py` emits while writing the .xlsx is emitted here,
   from the category counts, so step 1 shows it.

**Patterns to follow:** `tools/startliste.py` function by function (`parse`, `name_key`,
`check_registration`, `check_across`, `assign_numbers`), plus the Hinweis and the sort that its
`main` adds between them.

**Test scenarios:**
- All 15 sample files give 17 Anmeldungen, 108 racers and 12 Hinweise.
- Every racer equals the fixture in start number, name, club, Jahrgang, category and roles.
- The Hinweise equal the fixture in order, source and line, and their kinds match the fixture
  messages.
- The free ranges per category equal the fixture.
- The text of all 15 files pasted as one source gives the same racers as the files.
- 03: Obmann and Kapellmeister on one racer.
- 04: Kapellmeister written as "Nachname Vorname" is still matched.
- 07: empty Jahrgang and "85" each give a Hinweis, and the racer is still in the list.
- 09: empty slot 4 is skipped and the team has 7 racers.
- 14: the forwarded, `>`-quoted mail is read; the mail without Datum/Uhrzeit comes last and gets a
  Hinweis.
- 15: Windows line endings give the same result as Unix ones.
- A text without any "Musikverein:" line gives an error kind, not an empty Startliste.
- A club name with "ß" and the same name with "ss" count as similar names, as Python's `casefold`
  does.
- 150 racers in Damen Alpin give the block-capacity Hinweis.

**Verification:** the parity scenarios pass.

### U4. Race data, Renndatei and working copy

**Goal:** the race data model with every edit the screens need, its Renndatei form, and the
working copy.

**Requirements:** R5, R6, R7, R8, R9, R10, R12, R21, R22, R23; AE2, AE3, AE4, AE6 (KTD3, KTD4,
KTD5)

**Dependencies:** U2, U3

**Files:** `page/js/race.js`, `page/js/storage.js`, `page/test/race.test.mjs`,
`page/test/storage.test.mjs`

**Approach:**
1. `race.js`: create a race from a header and U3's result. Edits are set time, set status, add
   racer, update racer and remove racer. The cutoff year is derived per R12, and the proposed
   start number per R22. Racers get a stable internal id, so a start-number change keeps their
   time.
2. Save state is kept beside the data, not in it: time of the last Renndatei save, and whether
   there are changes since.
3. `storage.js`: rewrites the working copy after each edit through an injected storage object
   (`localStorage` in the browser, a fake in tests). It serializes and parses the Renndatei and
   rejects other files with a reason. In the browser, it saves through the save dialog or the
   download fallback per KTD5.
4. The Probelauf is a mode of `storage.js`, not a property of a race. While it is on, nothing is
   written to the working copy, whether a race is created, opened or edited; ending it reloads the
   working copy (KTD4). Entering or leaving it, like replacing the race, forgets the in-place save
   file (KTD5).

**Test scenarios:**
- Covers AE6. With Damen Alpin on 1–35 and 36–45 free, the proposed number is 36; with 36–45
  taken it is one above the highest start number.
- A category without racers gets the number above the highest start number.
- The race date 2027-01-23 gives cutoff year 1997.
- Setting NAS on a racer with a time keeps the time but marks them out; clearing the status brings
  them back.
- Changing a start number keeps the racer's time and status.
- Renndatei round trip: serialize then parse gives equal race data.
- Parsing rejects invalid JSON, JSON without the format marker, and a newer version, each with its
  own reason.
- Covers AE2. After a save at 14:30 and one more edit, changes-since-save is true and the last save
  is 14:30; a fresh parse of the 14:30 file lacks the later edit.
- Covers AE3. Replacing a race that has unsaved changes reports that a confirmation is needed; a
  race without unsaved changes is replaced directly.
- Covers AE4. In Probelauf mode, editing times, creating a Startliste and opening a Renndatei
  leave the fake storage untouched; ending the mode restores the race from it.
- After a save, opening another Renndatei or starting a Probelauf forgets the saved file, so the
  next save asks for a file.
- Every edit of a real race writes the working copy once.

**Verification:** scenarios pass; in the browser, a reload continues from the working copy.

### U5. Ergebnisse and Offene Punkte

**Goal:** every rule of rules.md and every check of requirements.md as pure functions of the race
data.

**Requirements:** R24, R25, R27, R28; AE1 (KTD7)

**Dependencies:** U2, U4

**Files:** `page/js/rules.js`, `page/js/checks.js`, `page/test/rules.test.mjs`,
`page/test/checks.test.mjs`

**Approach:** follow the evaluation sketch in the High-Level Technical Design. `checks.js` returns
the Offene Punkte with the racers concerned. Nothing is cached between calls, so every evaluation
starts from the current data (R10).

**Execution note:** test-first from rules.md's numbered rules and its notes on the old tool.

**Test scenarios:**
- rules.md example: best time 50.29 s, Jahrgang 1983, cutoff 1996 gives 13 age points and a bonus
  of 3.26885 s, printed as 3.27.
- Two totals equal after rounding but different before share a rank: 1, 1, 3.
- Among equal totals, the older racer comes first, then the lower start number.
- A total exactly half-way between two hundredths rounds up.
- A racer born in or after the cutoff year gets 0 age points.
- NAS, NIZ and DIS racers are in no ranking and not part of the best time; they are listed in the
  out list.
- Covers AE1. A racer with neither time nor status is in no ranking, not part of the best time,
  and an Offener Punkt.
- The best time comes from any category.
- A racer who is Obmann and Fähnrich appears in both role rankings and in their category.
- Damen Snowboard racers are in the run-time list.
- A team of 6 ranked racers counts the 5 best unrounded totals and rounds the sum once.
- A team with 4 ranked racers and 1 DIS is listed unranked.
- " MV Au " and "MV Au" are one team; "MV Mellau Gruppe 1" and "MV Mellau Gruppe 2" are two.
- A racer without Jahrgang is ranked with 0 age points and is an Offener Punkt.
- Offene Punkte: missing Jahrgang, "MV Bizau" next to "MV-Bizau", two racers with St.Nr 12, and a
  racer without time and status each appear with the racers named.
- Correcting a wrongly fast time and evaluating again changes the best time and every bonus.

**Verification:** scenarios pass.

### U6. Printouts

**Goal:** Starterliste, Kontrollliste and Ergebnisse as A4 print views in German.

**Requirements:** R3, R17, R18, R26, R27, R28, R29; AE1, AE5 (KTD9)

**Dependencies:** U5

**Files:** `page/js/print.js`, `page/style.css`, `page/test/print.test.mjs`

**Approach:** each printout is a function from race data, and U5's evaluation where needed, to an
HTML string, in the look of the old Excel tool's printouts: centred race header, a title above
each table, a heavy frame around the column labels, page numbers and print date at the bottom.
Every table repeats its title and column labels on the next page. The Ergebnisse follow the order
in Assumptions as the old tool's three lists (Einzelwertung, Wertung nach Laufzeit, Mannschaft),
each starting on a new page, then the open-items page. Print CSS sets A4 portrait and hides the
app.

**Test scenarios:**
- The Starterliste lists every racer by St.Nr, a new category table wherever the category
  changes, with St.Nr., Name, Verein, Jhg and empty NAS, NIZ, DIS and Laufzeit, like the old
  tool's.
- The Kontrollliste shows a stored time as `mm:ss.00`, a status as its letters, and nothing for a
  missing time.
- The Ergebnisse header shows the best time with its St.Nr and the cutoff year.
- Covers AE1. With St.Nr 47 open, the Ergebnisse end with a page listing 47; with nothing open,
  that page is absent.
- Covers AE5. Printouts contain German headings whatever the page language is.
- Names with `<` or `&` are escaped.
- A Probelauf race prints PROBELAUF in the header.

**Verification:** scenarios pass; the browser print preview shows A4 pages with the header on
each page.

### U7. Excel export

**Goal:** the racers as an .xlsx in the old Startliste layout, pasteable into the old .xlsm.

**Requirements:** R11 (KTD8)

**Dependencies:** U2, U4

**Files:** `page/js/xlsx.js`, `page/test/xlsx.test.mjs`

**Approach:**
1. Write an uncompressed zip with CRC-32 and a central directory.
2. Add the parts a workbook needs: content types, relations, workbook, styles, one sheet
   "Startliste".
3. Lay out rows and blocks as `write_xlsx` in `tools/startliste.py`, plus Laufzeit as a fraction of
   a day with format `mm:ss.00` and `x` under NAS, NIZ or DIS.
4. Leave AP, Bonus and Gesamtzeit empty for the old macros.

**Patterns to follow:** `BLOCKS`, `HEADER`, `WIDTHS` and `write_xlsx` in `tools/startliste.py`.

**Test scenarios:**
- The zip has valid local headers and central directory, and each entry's CRC matches its bytes.
- The first Damen Alpin racer is in row 10, columns A to G; the header is row 9; the block title
  row 7; Herren Alpin starts at row 260.
- 6834 hundredths is written as 68.34 / 86400 of a day, styled with `mm:ss.00`.
- A NIZ racer has `x` in column I and no Laufzeit.
- With 150 Damen Alpin racers, every later block moves down by one row.
- `&`, `<` and umlauts in names come out intact.

**Verification:** scenarios pass; the exported Probelauf file opens with openpyxl, and in Excel or
LibreOffice, with the expected values and the `mm:ss.00` format.

### U8. Fahrplan shell, language, saving, Probelauf

**Goal:** the page frame: five steps, the language, the save indicator with save and open, the
working copy on load, and the Probelauf.

**Requirements:** R1, R2, R3, R5, R6, R7, R8, R9; F4; AE3, AE4, AE5 (KTD4, KTD5, KTD10, KTD12)

**Dependencies:** U4

**Files:** `page/index.html`, `page/style.css`, `page/js/text.js`, `page/js/app.js`,
`page/js/probelauf.js`, `page/test/text.test.mjs`, `page/test/probelauf.test.mjs`

**Approach:**
1. The header shows the race name, the last save and whether there are changes since. It has
   the buttons Renndatei speichern, Renndatei öffnen and Probelauf. After a save it names the
   file, and for a download says it is in the Downloads folder. A cancelled save dialog leaves the
   data marked unsaved.
2. The five steps appear as numbered cards, each with when and what it needs; one is open at a
   time, and any can be opened (R2).
3. On load, the page continues from the working copy when there is one.
4. Opening a Renndatei, or starting a new race, asks first when there are unsaved changes.
5. A Probelauf shows a banner, uses U4's Probelauf mode, and on exit reloads the working copy.
6. Step contents come in U9 to U11.

**Test scenarios:**
- German and English string tables have the same keys, and every Hinweis and Offener Punkt kind
  has a text in both.
- `de-AT` and `de` select German; `en-US`, `fr` and an empty value select English, including a
  browser with English first and German second.
- Parameters are filled into strings.
- The Probelauf race contains a tie, NAS, NIZ, DIS, a missing time, a racer with two roles and a
  team under five.
- The e-mails embedded in `probelauf.js` equal the files in `tools/testdata/anmeldungen/`.
- Browser: steps open in any order; a step without race data says what is missing.
- Browser: after save, edit and reload, the indicator shows changes since the save.
- Browser: cancelling the save dialog keeps the indicator on changes since the save.
- Browser, covers AE4. Start a Probelauf, change times, run step 1, end it; the real race data is
  unchanged.

**Verification:** scenarios pass; the browser scenarios hold on the built file opened from disk.

### U9. Steps 1 and 2

**Goal:** the race header, pasting e-mails, the Startliste result with Hinweise, and the
Starterliste and Excel export buttons.

**Requirements:** R8, R9, R11, R12, R13, R15, R16, R17, R18; F1 (KTD9)

**Dependencies:** U3, U6, U7, U8

**Files:** `page/js/app.js`, `page/style.css`

**Approach:**
1. Step 1 has the header form, with the cutoff year shown as soon as the date is valid.
2. It has a large paste box that also takes dropped text files, and a "Startliste erstellen"
   button.
3. The result shows per category the count, the start-number range and the free numbers. Then
   come the Hinweise in words, each with its Anmeldung, and the save prompt. A Hinweis about a
   racer in the Startliste links to that racer's row in step 3, where corrections are made.
4. Repeating step 1 over existing racers says that it replaces them with their times and
   corrections, and goes through U8's replace confirmation.
5. Step 2 has a print button for the Starterliste, and the Excel export.

**Test scenarios:**
- Browser: pasting all sample e-mails gives the step-1 summary 17 / 108 with 12 Hinweise.
- Browser: dropping two of the sample files adds both.
- Browser: creating the Startliste again with unsaved changes asks first.
- Browser: the Starterliste print preview shows the sample racers.
- Browser: the Excel export downloads a file that U7's verification accepts.

**Verification:** browser scenarios hold on the built file.

### U10. Step 3 Renndaten

**Goal:** typing times and statuses in Starterliste order, adding late entries, and correcting or
removing racers.

**Requirements:** R19, R20, R21, R22, R23; F2, F3; AE6, AE7

**Dependencies:** U8

**Files:** `page/js/app.js`, `page/style.css`

**Approach:**
1. One row per racer in St.Nr order shows St.Nr, name, club, a time field and NAS/NIZ/DIS
   buttons.
2. Enter moves to the next row's time field. An invalid time is marked and not stored (U2). A
   valid one is stored and rewrites the working copy (U4).
3. An "add racer" form proposes the start number (U4).
4. Each row has an edit action for name, club, Jahrgang, category, roles and start number, plus
   remove. Remove asks first, naming the racer and any time they have.
5. The step's intro says it is also where racers are corrected before the race (Hinweise from
   step 1).
6. Leaving step 3 with unsaved changes shows the save prompt (R8). It never takes focus from a
   time field while times are typed.

**Test scenarios:**
- Browser: typing `1:08,34` then Enter stores 6834 and focuses the next racer's time field.
- Browser, covers AE7. `1:08,3x` is marked and the racer keeps no time.
- Browser: NAS on a racer without time is accepted; the racer stops being open.
- Browser, covers AE6. Adding a Damen Alpin racer proposes the first free number of that range.
- Browser: changing a racer's club updates the step-4 checks and the team lists.
- Browser: remove asks first and names the racer; cancelling keeps the racer.

**Verification:** browser scenarios hold on the built file; typing 108 times needs no mouse.

### U11. Steps 4 and 5

**Goal:** Offene Punkte with jumps to the racer, the Kontrollliste, and the Ergebnisse print with
the open items beside the button.

**Requirements:** R8, R24, R26, R27, R28, R29; F3; AE1

**Dependencies:** U5, U6, U8

**Files:** `page/js/app.js`, `page/style.css`

**Approach:**
1. Step 4 lists the Offene Punkte from U5. Each links to the racer's row in step 3. The step
   shows the best time with its St.Nr and the cutoff year, and has the Kontrollliste print
   button.
2. Step 5 repeats the open items beside "Ergebnisse drucken / als PDF speichern". It prompts to
   save the Renndatei first (R8) and offers the Excel export again.

**Test scenarios:**
- Browser, covers AE1. In the Probelauf, the racer without time is listed in step 4 and beside
  the print button, and on the last Ergebnisse page.
- Browser: clicking an Offener Punkt opens step 3 at that racer.
- Browser: printing with unsaved changes first offers to save the Renndatei.
- Browser: the Ergebnisse print preview follows the order in Assumptions.

**Verification:** browser scenarios hold; the Probelauf Ergebnisse PDF matches a hand check of the
tie and the team ranking.

### U12. 2025 comparison converter

**Goal:** let the developer open the 2025 race in the page and compare its Ergebnisse with the
old printouts.

**Requirements:** Success Criteria (2025 comparison)

**Dependencies:** U4

**Files:** `tools/renndatei_aus_xlsm.py`

**Approach:** a `uv run` script with openpyxl reads the old workbook's `Startliste` blocks and
`Daten` header, and writes a Renndatei. Run times become hundredths. `x` flags become roles and
statuses. The race year is the cutoff the old run used (`Daten` C28) plus 30, so the age points
match the old printouts; the `Daten` header date is stale in the 2025 file. Day and month come from
the header, the script prints the date it chose, and an explicit date overrides it. Its output
stays in `sandbox/`.

**Test scenarios:**
- Test expectation: none. This developer tool runs only on real data in `sandbox/`; it is checked
  by running it there.

**Verification:** the produced Renndatei opens in the page. Its Ergebnisse differ from the old
`(Druckversion)` sheets only where rules.md "Notes on the old Excel tool" says, and the developer
reviews them.

### U13. Retire `startliste.py`, update docs

**Goal:** the page is the only Startliste tool, and the repo docs say how to build, test and hand
it over.

**Requirements:** Success Criteria (startliste.py removed)

**Dependencies:** U3, U9

**Files:** `tools/startliste.py` (delete), `CLAUDE.md`, `tools/testdata/README.md`

**Approach:**
1. Delete the script once U3's parity tests pass.
2. In `CLAUDE.md`, replace its section with the page: where it lives, the test and build
   commands, the release file, and that real data stays in `sandbox/`.
3. Point `tools/testdata/README.md` at the page tests and the fixture.

**Test scenarios:**
- Test expectation: none. The change is documentation and a deletion that the U3 fixture already
  covers.

**Verification:** no file still references `tools/startliste.py` except the fixture's provenance
note, and the full test suite passes.

---

## Verification Contract

| Gate | Command or check | Proves |
|---|---|---|
| Unit tests | `npm test` (runs `node --test "page/test/*.test.mjs"`) | U1 to U8 scenarios |
| Build | `npm run build` | `dist/Musikantenskirennen.html` is one file with no external references |
| Excel export | open a Probelauf export with `uv run --no-project --with openpyxl python -I <check script>` from `sandbox/claude/` | U7 layout and `mm:ss.00` format |
| Browser | open `dist/Musikantenskirennen.html` from disk in Chrome or Edge and run the Probelauf through all five steps | U8 to U11 browser scenarios, R4 |
| Print | print preview of all three printouts in the Probelauf | A4 layout, header on every page |
| 2025 comparison | U12 output opened in the page, compared by the developer | Success Criteria |

---

## Definition of Done

- Every R1–R29 is covered by a unit whose scenarios pass.
- `npm test` and `npm run build` succeed; the built file opens from disk and completes the
  Probelauf.
- `tools/startliste.py` is deleted; `tools/testdata/startliste-expected.json` stays.
- `CLAUDE.md` and `tools/testdata/README.md` describe the page instead of the script.
- No real race data, no `dist/` output and no scratch files are committed.
- No leftover code from abandoned approaches remains in the diff.

---

🤖 claude opus 5.5 contributed
