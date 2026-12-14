# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Purpose

Evaluation (Auswertung) of the Vorarlberger Musikantenskirennen, a ski race for music clubs. It
replaces an old Excel/VBA tool. There is no implementation yet and the target platform is not
decided, so there are no build or test commands.

- `rules.md`: how results are computed, in English and German. Source of truth; keep both
  languages in sync. Its "Notes on the old Excel tool" list where the old tool deviates from the
  rules; those deviations must not be ported.
- `requirements.md`: agreed requirements for the new implementation beyond the rules (data
  checks, re-run behaviour).
- `tools/startliste.py`: builds the Startliste (.xlsx, old tool's layout) from the website
  form's registration e-mails (examples: `tools/testdata/anmeldungen/`). Run with
  `uv run tools/startliste.py <mails.txt>... -o <out.xlsx>`. Real registrations and the output
  hold personal data: keep them in `sandbox/`.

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
