#!/usr/bin/env python3
# /// script
# requires-python = ">=3.11"
# dependencies = ["openpyxl"]
# ///
"""Convert a race from the old Excel tool into a Renndatei, the page's JSON save file.

Developer tool: it lets the page's results be compared with the old tool's printouts. Reads the
racers from the row blocks of sheet "Startliste" and the race header from sheet "Daten". The race
year is the cutoff year of the old run (Daten C28) + 30, so the page computes the same age points;
day and month come from the header date, which the old file may carry over from an earlier year.
--date overrides the whole date. Input and output hold personal data: keep both in sandbox/.

    uv run tools/renndatei_aus_xlsm.py <workbook.xlsm> -o sandbox/claude/renndatei-2025.json
"""

import argparse
import datetime as dt
import json
import math
import re
import sys
from collections import Counter
from pathlib import Path

from openpyxl import load_workbook

# Category, first and last racer row of its block in the old tool's Startliste.
BLOCKS = [
    ("Damen Alpin", 10, 158),
    ("Damen Snowboard", 162, 211),
    ("Herren Snowboard", 216, 255),
    ("Herren Alpin", 260, 523),
]
ROLES = [(4, "Kapellmeister"), (5, "Obmann"), (6, "Fähnrich")]  # columns E, F, G
STATUSES = [(7, "NAS"), (8, "NIZ"), (9, "DIS")]  # columns H, I, J
RUN_TIME = 10  # column K
CUTOFF_AGE = 30  # rules.md: cutoff year = race year − 30


def warn(msg):
    print(f"Warnung: {msg}", file=sys.stderr)


def text(value):
    if value is None:
        return ""
    if isinstance(value, dt.date):  # includes datetime
        return value.strftime("%d.%m.%Y")
    if isinstance(value, dt.time):
        return value.strftime("%H:%M")
    if isinstance(value, float) and value.is_integer():
        value = int(value)
    return str(value).strip()


def whole(value):
    """An int from a number or digit string, else None."""
    if isinstance(value, bool):
        return None
    if isinstance(value, int):
        return value
    if isinstance(value, float) and value.is_integer():
        return int(value)
    if isinstance(value, str) and value.strip().isdigit():
        return int(value.strip())
    return None


def hundredths(value):
    """Run time as whole hundredths, rounded half up; None when the cell holds no time."""
    if isinstance(value, dt.time):
        micros = ((value.hour * 60 + value.minute) * 60 + value.second) * 10**6 + value.microsecond
        return (micros + 5000) // 10000
    if isinstance(value, dt.timedelta):
        return (value // dt.timedelta(microseconds=1) + 5000) // 10000
    if isinstance(value, (int, float)) and not isinstance(value, bool):
        # Excel stores a time as a fraction of a day; the epsilon keeps x.xx5 from flooring down
        # when the float lands a hair below it.
        return math.floor(value * 86400 * 100 + 0.5 + 1e-6)
    return None


def flag(value, row, column):
    if value is None or (isinstance(value, str) and not value.strip()):
        return False
    if isinstance(value, str) and value.strip().lower() == "x":
        return True
    warn(f"Startliste Zeile {row}, Spalte {column}: unerwarteter Eintrag, nicht als x gewertet")
    return False


def read_racers(sheet):
    rows = list(sheet.iter_rows(min_row=1, max_row=BLOCKS[-1][2], max_col=14, values_only=True))
    racers = []
    for category, first, last in BLOCKS:
        for r in range(first, last + 1):
            cells = rows[r - 1] if r - 1 < len(rows) else ()
            cells = tuple(cells) + (None,) * (14 - len(cells))
            name = text(cells[1])
            if not name:
                continue
            number = whole(cells[0])
            if number is None:
                warn(f"Startliste Zeile {r}: keine Startnummer, Läufer übersprungen")
                continue
            year = whole(cells[3])
            if year is None or not 1000 <= year <= 9999:
                warn(f"Startliste Zeile {r}: kein Jahrgang")
                year = None
            roles = [role for col, role in ROLES if flag(cells[col], r, "EFG"[col - 4])]
            statuses = [s for col, s in STATUSES if flag(cells[col], r, "HIJ"[col - 7])]
            if len(statuses) > 1:
                warn(f"Startliste Zeile {r}: mehrere Status ({', '.join(statuses)}), "
                     f"{statuses[0]} übernommen")
            time = hundredths(cells[RUN_TIME])
            if time is None and cells[RUN_TIME] not in (None, ""):
                warn(f"Startliste Zeile {r}: Laufzeit ist keine Zeit, leer übernommen")
            racers.append({
                "id": f"r{len(racers) + 1}",
                "number": number,
                "name": name,
                "club": text(cells[2]),
                "year": year,
                "category": category,
                "roles": roles,
                "time": time,
                "status": statuses[0] if statuses else None,
            })
    return racers


def header_day_month(value):
    if isinstance(value, (dt.date, dt.datetime)):
        return value.day, value.month
    m = re.search(r"(\d{1,2})\.\s*(\d{1,2})\.", text(value))
    return (int(m[1]), int(m[2])) if m else None


def race_date(daten, override):
    cutoff = whole(daten["C28"].value)
    if override:
        date = dt.date.fromisoformat(override)
        if cutoff is not None and date.year != cutoff + CUTOFF_AGE:
            warn(f"--date {override}: Rennjahr {date.year} passt nicht zum Stichjahrgang {cutoff} "
                 f"der Excel-Datei, Alterspunkte weichen ab")
        return date
    if cutoff is None:
        sys.exit("Daten C28 (Stichjahrgang) ist leer oder keine Zahl: Datum mit --date angeben.")
    day_month = header_day_month(daten["C3"].value)
    if day_month is None:
        sys.exit("Daten C3 (Datum) enthält kein Datum: Datum mit --date angeben.")
    try:
        return dt.date(cutoff + CUTOFF_AGE, day_month[1], day_month[0])
    except ValueError:
        sys.exit(f"Daten C3 (Datum) ergibt kein gültiges Datum in {cutoff + CUTOFF_AGE}: "
                 f"Datum mit --date angeben.")


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("workbook", type=Path, help="Excel-Datei des alten Werkzeugs (.xlsm)")
    ap.add_argument("-o", "--output", type=Path, required=True,
                    help="Renndatei (.json); enthält Personendaten, in sandbox/ ablegen")
    ap.add_argument("--date", help="Renndatum YYYY-MM-DD statt Stichjahrgang + 30 und Kopfdatum")
    args = ap.parse_args()

    wb = load_workbook(args.workbook, data_only=True, keep_vba=False, read_only=True)
    daten = wb["Daten"]
    date = race_date(daten, args.date)
    racers = read_racers(wb["Startliste"])
    renndatei = {
        "format": "Musikantenskirennen-Renndatei",
        "version": 1,
        "savedAt": dt.datetime.now().isoformat(timespec="seconds"),
        "probelauf": False,
        "header": {
            "name": text(daten["C2"].value),
            "date": date.isoformat(),
            "place": text(daten["C4"].value),
            "start": text(daten["C5"].value),
            "judges": text(daten["C6"].value),
        },
        "racers": racers,
    }
    wb.close()
    args.output.write_text(json.dumps(renndatei, ensure_ascii=False, indent=2) + "\n",
                           encoding="utf-8")

    source = "--date" if args.date else f"Stichjahrgang {date.year - CUTOFF_AGE} + {CUTOFF_AGE}"
    print(f"{args.output}: {len(racers)} Läufer, Renndatum {date.isoformat()} ({source})")
    per_category = Counter(r["category"] for r in racers)
    for category, _, _ in BLOCKS:
        print(f"  {category:<17} {per_category[category]}")
    timed = sum(r["time"] is not None for r in racers)
    marked = sum(r["status"] is not None for r in racers)
    neither = sum(r["time"] is None and r["status"] is None for r in racers)
    print(f"  mit Laufzeit {timed}, mit Status {marked}, ohne beides {neither}")


if __name__ == "__main__":
    main()
