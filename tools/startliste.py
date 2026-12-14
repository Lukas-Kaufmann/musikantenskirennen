#!/usr/bin/env python3
# /// script
# requires-python = ">=3.11"
# dependencies = ["openpyxl"]
# ///
"""Build the Startliste from the registration e-mails of the website form.

Input: text files, each holding one or more registration e-mails as the form sends them (see
tools/testdata/anmeldungen/). Output: an .xlsx with a sheet "Startliste" in the layout of the old
Excel tool, same columns and same row blocks per category, so the racer rows can be pasted into it.

Start numbers run through the categories in the old tool's order, with numbers left free after each
category for late entries. Within a category the teams take turns in registration order, so team
mates don't start one after another. Anything that needs a human decision is listed as a Hinweis.

    uv run tools/startliste.py anmeldungen/*.txt -o Startliste.xlsx
"""

import argparse
import re
import sys
import unicodedata
from collections import defaultdict
from dataclasses import dataclass, field
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Font

# Category, title row, first and last racer row of its block in the old tool's Startliste.
# The old macros read exactly these rows.
BLOCKS = [
    ("Damen Alpin", 7, 10, 158),
    ("Damen Snowboard", 159, 162, 211),
    ("Herren Snowboard", 213, 216, 255),
    ("Herren Alpin", 258, 260, 523),
]
HEADER = ["St.Nr", "Name", "Verein", "Jhg.", "Kap.", "Ob.", "Fähn.", "NAS", "NIZ", "DIS",
          "Laufzeit", "AP", "Bonus", "Gesamtzeit"]
WIDTHS = [6, 28, 32, 6, 5, 5, 5, 5, 5, 5, 10, 5, 8, 10]
ROLES = ["Kapellmeister", "Obmann", "Fähnrich"]  # in column order E, F, G
# Start numbers kept free after each category, so late entries get a number in their category's
# range. Provisional: the 2025 list had gaps of 0–4; the organizers' reasoning is still to clarify.
LATE_ENTRIES = 10

# "Key: value"; tolerates the leading space the form puts before the first field and "> " quoting
# from forwarded mails.
FIELD = re.compile(r"[\s>]*([^:]+?)\s*:[ \t]*(.*?)\s*")
STAMP = re.compile(r"Datum/Uhrzeit:\s*(\d{4}-\d\d-\d\d \d\d:\d\d:\d\d)")


@dataclass
class Person:
    name: str
    where: str
    fields: dict = field(default_factory=dict)
    club: str = ""
    year: int | None = None
    category: str | None = None
    roles: set = field(default_factory=set)
    number: int | None = None


@dataclass
class Registration:
    club: str
    where: str
    stamp: str | None = None
    racers: list = field(default_factory=list)
    officials: dict = field(default_factory=dict)


def parse(path):
    text = unicodedata.normalize("NFC", path.read_text(encoding="utf-8-sig"))
    regs, reg, target = [], None, None
    for no, line in enumerate(text.splitlines(), 1):
        where = f"{path.name}:{no}"
        if reg and (m := STAMP.search(line)):
            reg.stamp = m[1]
            continue
        if not (m := FIELD.fullmatch(line)):
            continue
        key, value = m[1], " ".join(m[2].split())
        if key == "Musikverein":
            reg, target = Registration(value, where), None
            regs.append(reg)
        elif reg is None:
            continue
        elif re.fullmatch(r"Teilnehmer \d+", key):
            target = Person(value, where)
            reg.racers.append(target)
        elif key in ROLES or key == "Mannschaftsführer":
            target = Person(value, where)
            reg.officials[key] = target
        elif target is not None:
            target.fields[key] = value
    return regs


def name_key(name):
    # Order-insensitive: the old Startliste has names both first name first and surname first.
    return tuple(sorted(name.casefold().split()))


def check_registration(reg, warn):
    """Fill in year, category and roles; drop empty form slots and racers without category."""
    if not reg.club:
        warn(reg.where, "Anmeldung ohne Musikverein")
    racers = []
    for p in reg.racers:
        year = p.fields.get("Jahrgang", "")
        if not p.name:
            if year:
                warn(p.where, f"Teilnehmer ohne Name, aber mit Jahrgang {year}: ignoriert")
            continue
        p.club = reg.club
        if re.fullmatch(r"(19|20)\d\d", year):
            p.year = int(year)
        else:
            warn(p.where, f"{p.name}: Jahrgang fehlt oder ungültig ({year!r})")
        sex = {"w": "Damen", "m": "Herren"}.get(p.fields.get("Geschlecht", "").casefold()[:1])
        klasse = p.fields.get("Klasse", "").casefold()
        disc = "Snowboard" if "snowboard" in klasse else "Alpin" if "alpin" in klasse else None
        if sex and disc:
            p.category = f"{sex} {disc}"
            racers.append(p)
        else:
            warn(p.where, f"{p.name}: Klasse nicht erkannt (Geschlecht "
                          f"{p.fields.get('Geschlecht')!r}, Klasse {p.fields.get('Klasse')!r}): "
                          "nicht in der Startliste")
    reg.racers = racers

    for role in ROLES:
        o = reg.officials.get(role)
        if not o or not o.name:
            continue
        match = [p for p in racers if name_key(p.name) == name_key(o.name)]
        if not match:
            warn(o.where, f"{role} {o.name!r} steht nicht unter den Teilnehmern: Funktion nicht "
                          "vergeben")
            continue
        match[0].roles.add(role)
        year = o.fields.get("Jahrgang")
        if year and match[0].year and year != str(match[0].year):
            warn(o.where, f"{role} {o.name!r}: Jahrgang {year}, als Teilnehmer {match[0].year}")


def check_across(regs, warn):
    by_club = defaultdict(list)
    for reg in regs:
        by_club[reg.club].append(reg)
    for club, same in by_club.items():
        if len(same) > 1:
            warn(same[1].where, f"Verein {club!r} hat {len(same)} Anmeldungen "
                                f"({', '.join(r.where for r in same)}): gelten als eine Mannschaft."
                                " Doppelt angemeldet, oder braucht die zweite Gruppe einen eigenen"
                                " Namen?")
        count = sum(len(r.racers) for r in same)
        if count < 5:
            warn(same[0].where, f"Verein {club!r}: nur {count} Teilnehmer, die Mannschaftswertung "
                                "braucht 5")

    spellings = defaultdict(set)
    for club in by_club:
        spellings[re.sub(r"[\W_]", "", club.casefold())].add(club)
    for names in spellings.values():
        if len(names) > 1:
            warn("", f"Ähnliche Vereinsnamen: {', '.join(map(repr, sorted(names)))}. Eine "
                     "Mannschaft oder getrennte?")

    seen = defaultdict(list)
    for reg in regs:
        for p in reg.racers:
            seen[(name_key(p.name), p.year)].append(p)
    for same in seen.values():
        if len(same) > 1:
            warn(same[1].where, f"{same[0].name} ({same[0].year}) ist {len(same)}× angemeldet: "
                                f"{', '.join(p.where for p in same)}")


def assign_numbers(regs):
    """Start numbers per category; teams take turns, in registration order.

    Returns the racers per category and the free numbers after each category but the last, whose
    late entries simply follow on.
    """
    number, lists, free = 0, {}, {}
    for cat, *_ in BLOCKS:
        teams = [[p for p in reg.racers if p.category == cat] for reg in regs]
        order = [t[i] for i in range(max(map(len, teams), default=0)) for t in teams if i < len(t)]
        for p in order:
            number += 1
            p.number = number
        lists[cat] = order
        if cat != BLOCKS[-1][0]:
            free[cat] = (number + 1, number + LATE_ENTRIES)
            number += LATE_ENTRIES
    return lists, free


def write_xlsx(lists, path, warn):
    wb = Workbook()
    ws = wb.active
    ws.title = "Startliste"
    ws["A1"] = "Startliste"
    ws["A1"].font = Font(bold=True, size=14)
    for col, width in enumerate(WIDTHS, 1):
        ws.column_dimensions[chr(64 + col)].width = width
    shift = 0  # pushes later blocks down when a category outgrows its block
    for cat, title, first, last in BLOCKS:
        racers = lists[cat]
        ws.cell(title + shift, 1, cat).font = Font(bold=True, size=12)
        for col, text in enumerate(HEADER, 1):
            ws.cell(first - 1 + shift, col, text).font = Font(bold=True)
        for row, p in enumerate(racers, first + shift):
            flags = ["x" if role in p.roles else None for role in ROLES]
            for col, value in enumerate([p.number, p.name, p.club, p.year, *flags], 1):
                ws.cell(row, col, value)
        capacity = last - first + 1
        if len(racers) > capacity:
            warn("", f"{cat}: {len(racers)} Läufer, das alte Excel-Werkzeug hat Platz für "
                     f"{capacity}. Die folgenden Blöcke sind nach unten verschoben.")
            shift += len(racers) - capacity
    wb.save(path)


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("files", nargs="+", type=Path, help="Textdateien mit Anmelde-E-Mails")
    ap.add_argument("-o", "--output", type=Path, default=Path("Startliste.xlsx"))
    args = ap.parse_args()

    hints = []
    warn = lambda where, msg: hints.append((where, msg))

    regs = [reg for path in args.files for reg in parse(path)]
    if not regs:
        sys.exit("Keine Anmeldung gefunden (keine Zeile 'Musikverein: ...').")
    for reg in regs:
        if reg.stamp is None:
            warn(reg.where, f"{reg.club!r} ohne Datum/Uhrzeit: kommt nach den Anmeldungen mit")
    regs.sort(key=lambda r: (r.stamp is None, r.stamp or ""))  # stable: ties keep input order

    for reg in regs:
        check_registration(reg, warn)
    check_across(regs, warn)
    lists, free = assign_numbers(regs)
    write_xlsx(lists, args.output, warn)

    total = sum(map(len, lists.values()))
    print(f"{args.output}: {len(regs)} Anmeldungen, {total} Läufer")
    for cat, racers in lists.items():
        line = (f"St.Nr {racers[0].number}–{racers[-1].number} ({len(racers)})" if racers
                else "keine Läufer")
        if cat in free:
            line += f", frei für Nachmeldungen {free[cat][0]}–{free[cat][1]}"
        print(f"  {cat:<17} {line}")
    if hints:
        print(f"\n{len(hints)} Hinweise:")
        for where, msg in hints:
            print(f"  {where + '  ' if where else ''}{msg}")


if __name__ == "__main__":
    main()
