# Browser walkthrough of the race page, 2026-12-19

The whole year's flow, run in a browser as the race admin would run it. A happy path first, with a
review of what each step shows that could go. Then the mistakes likely on race day.

## Setup

- **Build:** `dist/Musikantenskirennen.html` at `c73f570`, opened from disk.
- **Browser:** headless Chrome through agent-browser, 1366×768, a fresh profile per run.
- **Data:** the 15 made-up mails in `tools/testdata/anmeldungen/`, pasted at once. Race on
  30.01.2027, Diedamskopf, start 10:30.
- **Screenshots and PDFs:** `sandbox/claude/browser-test/` (`walk/` for the happy path, `errors/`
  for the error paths). Not committed; they show test data only.
- **Tool limits, not page faults:**
  - Headless Chrome can't drive its own save dialog. The runs hid it, so the page saved as a
    download, the way Firefox and Safari save.
  - The print dialog doesn't open headless. Each printout was captured from the page's print view
    after its button was clicked.
  - Clicks on fields outside the visible area and Cmd+A don't reach the page; the runs scrolled
    first and cleared fields directly.

## Happy path: all steps pass

| Step | Done | Result |
|---|---|---|
| 1 | Clicked "Startliste erstellen" without a date | Refused, cursor moved to the date field |
| 1 | Date, name, place, start, judges; 15 mails pasted | 17 Anmeldungen, 108 Läufer, 12 Hinweise |
| — | Closed the browser before saving, reopened | Startliste back, header "Noch nicht gespeichert" |
| — | "Renndatei speichern" | File in Downloads, header "keine Änderungen seither" |
| 2 | "Zu Schritt 2", printed Starterliste and Zielblatt, Excel | 3 and 4 pages; .xlsx downloaded |
| 3 | Late entry via "Läufer nachtragen" | No. 139 suggested; cursor moved to its time field |
| 3 | Fixed an invalid Jahrgang via "Ändern" | Saved; cursor moved to that racer's time field |
| 3 | Typed 102 times with Enter, mixed formats | All stored (after the problem in the error table) |
| 3 | NAS, NIZ, DIS for five racers | Rows greyed out, status shown in colour |
| 4 | Followed each fix link | Missing time, missing Jahrgang, similar club names |
| 4 | Cleared all open items | "Keine offenen Punkte: Die Renndaten sind vollständig." |
| 4 | Printed the Kontrollliste | NAS, NIZ, DIS, corrected and late times correct |
| 5 | Printed with unsaved changes | "Speichern, dann drucken" saved first, then 9 pages |
| 5 | Damen Alpin podium recomputed independently | Same totals and order as the printout |

## What could go: visual review per step

The page is calm and readable. These elements repeat or no longer fit:

- **Every visit:** the intro paragraph and both bullets above the steps stay on screen all
  year, including the Probelauf advice on race day. Show them only while there's no race yet, or
  fold them away.
- **Every step header:** the "Wann:" and "Braucht:" lines show on all five closed steps (ten grey
  lines). Show them only on the open step.
- **Confirmation messages:** "Gespeichert als …" and "Die Excel-Datei … ist heruntergeladen" stay
  until closed and cover the bottom of the screen. Pure confirmations could hide on their own.
- **Step 1 after creating:** the empty mail field, the yellow "Es gibt schon eine Startliste …"
  warning and "Startliste neu erstellen" sit above the result. Right after creating, the warning
  reads like an error. Fold "neu erstellen" behind a link once a Startliste exists.
- **Step 1 Hinweise:** each source line ends in "eingefügter Text, Zeile 1409". A textarea
  shows no line numbers, so that part helps nobody; club and mail date are enough.
- **Step 2:** the Starterliste description still says "Startnummer, Name, Verein und Jahrgang",
  but the Starterliste now has the NAS, NIZ, DIS and Laufzeit columns too. Starterliste and
  Zielblatt are now almost the same printout; one card may be enough (open question).
- **Steps 2 and 4:** the intro sentence repeats what the cards below say.
- **Step 5:** "Vor dem Drucken die Renndatei speichern." The print button already offers
  "Speichern, dann drucken" when needed.

## Error paths

| Scenario | What happened | Verdict |
|---|---|---|
| "0,00" typed, then more times typed blind | Refused; Enter stays; next 50 times ran into one field | Risk |
| "1.08,34", "1:08", "68", "1:08:34", "1;08,34", "1:68,34" | Refused, "Keine gültige Zeit" | OK |
| "1:08,34", "68,34", "68.3", "1:8,34" | Accepted as 01:08.34 or 01:08.30 | OK |
| "8,34", "108,34", "10:08,34" | Accepted as 00:08.34, 01:48.34, 10:08.34, no warning | Risk |
| "8,34" becomes the best time | Step 4 green, "Keine offenen Punkte"; all bonuses shrink | Risk |
| Fix link "Jahrgang eintragen", then type the year | Cursor in Name: "Josef Simma1979" | Bug |
| Late entry with a taken start number | Note under the field, accepted; step 4 lists it | OK, by design |
| Late entry with "10000" | Cut to "1000" by the field length, accepted | Minor |
| Late entry with Jahrgang "85" / without name | Refused, cursor in the field | OK |
| Late entry with Jahrgang 2030 | Accepted (no age points) | Minor |
| Late entry with club "MV Seblick" (typo) | Accepted, not flagged; becomes its own team | Risk |
| Change in a second tab | First tab locks, "Neu laden" works | OK |
| …while scrolled down in the first tab | Lock banner off screen; clicks silently do nothing | Risk |
| Ctrl+P | One page: "Bitte mit den Knöpfen der Seite drucken …" | OK |
| Open .xlsx, mail .txt, foreign .json | Refused with a clear message, data kept | OK |
| Open a Renndatei over unsaved changes | Question; Abbrechen keeps the data | OK |
| Open an older Renndatei, all saved | Replaced without a question; times gone until reopened | Risk |
| "Startliste neu erstellen" on race day, all saved | No question; all 103 times replaced | Risk |
| Probelauf started and ended | Real data unchanged | OK |
| "Läufer entfernen" | Question naming the time; Abbrechen keeps the racer | OK |
| Race date cleared | No age points; steps 4 and 5 say "Keine offenen Punkte" | Risk |
| Browser closed with unsaved changes | All edits back, header "Änderungen seither" | OK |

## Findings, most serious first

1. **Bug: fix links put the cursor in the Name field.** The edit form always focuses its first
   field. So after "Jahrgang eintragen", typing the year renames the racer. The links for similar
   club names and taken start numbers land in Name as well. Each link should focus the field it
   is about.
2. **"Startliste neu erstellen" wipes race-day data without asking.** With everything saved, one
   click replaces all times. Afterwards the page asks to save, which writes the empty race as the
   newest Renndatei. The older file still holds the times. Ask before replacing a race that has
   times, naming how many, or offer "neu erstellen" only until the first time is typed.
3. **A refused time traps blind typing.** Whoever types from the paper without looking keeps
   typing into the refused field. Afterwards step 4 lists every later racer as missing a time, so
   the mistake is caught but costs a re-typing. Selecting the field's text on a refused Enter
   would make the next entry replace the bad one.
4. **Implausible times pass silently.** A slip like "8,34" becomes the best time and changes every
   age bonus, while step 4 says the data is complete. An open item for a best time far below the
   second best, or for times far outside the field, would catch it.
5. **No race date shows as "no open items".** Without a date there are no age points at all, yet
   only one line in the best-time card says so. It belongs in the open items.
6. **The stale-tab lock is invisible when scrolled.** The page ignores clicks for no visible
   reason. A banner that stays on screen would explain it.
7. **Opening an older Renndatei says nothing.** When everything is saved, an older file replaces
   the data without comment. A note that the file is older than the last save would catch a
   wrong pick.
8. **A misspelled club in a late entry is not flagged.** Only spellings that differ in case,
   spaces or punctuation count as similar. A note "Neuer Verein" in the late-entry form would
   catch typos.
9. **Minor:** "10000" is cut to "1000"; Jahrgang 2030 is accepted.

## Fixes, re-checked in the browser

All nine findings and the visual review are fixed; each was re-checked in a fresh headless Chrome
profile (screenshots in `sandbox/claude/browser-test/fixes/`).

| # | Change | Seen in the browser |
|---|---|---|
| 1 | Fix links open the edit form in the field they are about: Jahrgang, Verein, Startnummer. Step 1 year Hinweise too. | "Jahrgang eintragen", then typing "1979": year 1979, name unchanged. Similar clubs land in Verein. |
| 2 | With times or NAS, NIZ, DIS present, "Startliste neu erstellen" asks first, naming how many. | Saved race with 3 times: question shown, Cancel keeps the times. |
| 3 | A refused time is selected on Enter. | "0,00", Enter, "48,34", Enter: 00:48.34 stored, cursor on the next racer. |
| 4 | Open item when the best time is more than 20 % faster than the second best (2025: 4 %). | "8,34" next to "48,34": listed, link goes to the time field. |
| 5 | Open item for a missing race date, listed first; its link goes to the date field in step 1. | Date cleared: first item, link focuses the date field. |
| 6 | The stale-tab banner stays on screen and takes the focus. | Scrolled 1,400 px down: banner at the top, focus on "Neu laden". |
| 7 | Opening a Renndatei older than the last save asks first, with both times. | Question shown, Cancel keeps the newer data. |
| 8 | The racer form notes a club no other racer has. | "MV Seblick": note shown; "MV Seeblick": note gone. |
| 9 | Start numbers are no longer cut at 4 digits; a Jahrgang after the race year is refused. | "10000" and "2030" refused with the cursor on the field. |

Visual review: the intro above the steps shows only while there is no race; "Wann/Braucht" only on
the open step; confirmations hide after 8 seconds; "Startliste neu erstellen" is folded below the
result; Hinweise name club and mail time without line numbers; the step 2 and 4 intros and the
save sentence in step 5 are gone; the Starterliste description names its new columns. Settled
later: the Zielblatt is merged into the Starterliste, now in St.Nr order, the start order.

## Correction

Earlier in this work I stated that typing "0,00" in step 3 is accepted. It's refused as "Keine
gültige Zeit". So the 0:00 open item only fires for times from a converted old workbook.

## Not tested

- The save dialog of Chrome and Edge, including cancelling it.
- The real print dialog and a printer. The PDFs here are US Letter, not A4.
- Windows and Edge, small screens, dropping mail files onto step 1.
- Firefox and Safari themselves; only their download way of saving was used, in Chrome.
- The content of the downloaded Excel file.

🤖 claude opus 5.5 contributed
