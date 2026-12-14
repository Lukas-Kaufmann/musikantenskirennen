# Musikantenskirennen — Evaluation rules / Wertungsregeln

Extracted from the VBA macros in `Musikantenskirennen 2025 mit Fahnrich.xlsm`.

## English

### Input per racer

- Start number, name, club, birth year
- Category: Damen Alpin, Damen Snowboard, Herren Snowboard, Herren Alpin
- Role (optional): Kapellmeister, Obmann, Fähnrich
- Status (optional): NAS (did not start), NIZ (did not finish), DIS (disqualified)
- Run time

### General

1. Racers with status NAS, NIZ or DIS are not ranked. They are listed separately at the end of
   the individual results.
2. Best time: the fastest run time of all ranked racers, across all categories.
3. Age points: one point for each year a racer was born before the cutoff year. Cutoff year =
   race year − 30, so it moves up by one each year (race 2026: 1996, born 1995 → 1 point).
4. Bonus: each age point is worth 0.5 % of the best time. Total time = run time − bonus.
   - Example: best time 50.29 s, born 1983, cutoff 1996 → 13 points × 0.25 s = 3.27 s bonus.
5. Calculations use unrounded times. Only final times are rounded to the hundredth of a second;
   equal rounded times share a rank, and the next rank is skipped (1, 1, 3).

### Individual results (Einzelwertung)

6. Each category is ranked by total time. On equal times, the older racer is listed first.
7. Kapellmeister, Obmann and Fähnrich each get an extra ranking by total time, across all
   categories. These racers also stay in their category and their team. A racer with more than
   one role appears in each of those rankings.

### Team result (Mannschaftswertung)

8. A team is all racers with the same club name, across all categories. Leading and trailing
   spaces are ignored; "MV Mellau Gruppe 1" and "MV Mellau Gruppe 2" are separate teams.
9. Team time = sum of the team's 5 best total times. Lowest team time wins.
10. Teams with fewer than 5 ranked racers are listed but not ranked.

### Run-time list (Wertung nach Laufzeit)

11. All ranked racers in one list, by run time without bonus. On equal times, the older racer is
    listed first.

### Notes on the old Excel tool

- It leaves Damen Snowboard out of the run-time list (wrong row range in the macro). The rules
  above include them.
- A racer with more than one role appears only in the first: Kapellmeister, then Obmann, then
  Fähnrich. The rules above list them in each.
- The cutoff year is a fixed value in sheet `Daten`, cell C28, and has to be updated by hand.
- In the individual results it orders equal times by the unrounded total time, so the older
  racer comes first only when the unrounded totals are exactly equal. Racers with the same
  rounded time still share a rank. The rules above compare the rounded time (rules 5 and 6).
## Deutsch

### Angaben pro Läufer

- Startnummer, Name, Verein, Jahrgang
- Klasse: Damen Alpin, Damen Snowboard, Herren Snowboard, Herren Alpin
- Funktion (optional): Kapellmeister, Obmann, Fähnrich
- Status (optional): NAS (nicht am Start), NIZ (nicht im Ziel), DIS (disqualifiziert)
- Laufzeit

### Allgemein

1. Läufer mit Status NAS, NIZ oder DIS werden nicht gewertet. Sie stehen gesondert am Ende der
   Einzelwertung.
2. Bestzeit: die schnellste Laufzeit aller gewerteten Läufer, über alle Klassen.
3. Alterspunkte (AP): ein Punkt für jedes Jahr, das ein Läufer vor dem Stichjahrgang geboren
   ist. Stichjahrgang = Rennjahr − 30, er steigt also jedes Jahr um eins (Rennen 2026: 1996,
   Jahrgang 1995 → 1 AP).
4. Bonus: jeder Alterspunkt ist 0,5 % der Bestzeit wert. Gesamtzeit = Laufzeit − Bonus.
   - Beispiel: Bestzeit 50,29 s, Jahrgang 1983, Stichjahrgang 1996 → 13 AP × 0,25 s = 3,27 s
     Bonus.
5. Gerechnet wird mit ungerundeten Zeiten. Erst die Endzeiten werden auf die Hundertstelsekunde
   gerundet; gleiche gerundete Zeiten ergeben den gleichen Rang, der nächste Rang wird
   übersprungen (1, 1, 3).

### Einzelwertung

6. Jede Klasse wird nach Gesamtzeit gereiht. Bei gleicher Zeit steht der ältere Läufer vorne.
7. Kapellmeister, Obmann und Fähnrich erhalten je eine eigene Wertung nach Gesamtzeit, über alle
   Klassen. Diese Läufer bleiben zusätzlich in ihrer Klasse und ihrer Mannschaft. Wer mehrere
   Funktionen hat, wird in jeder dieser Wertungen gereiht.

### Mannschaftswertung

8. Eine Mannschaft sind alle Läufer mit gleichem Vereinsnamen, über alle Klassen. Leerzeichen am
   Anfang und Ende zählen nicht; „MV Mellau Gruppe 1" und „MV Mellau Gruppe 2" sind getrennte
   Mannschaften.
9. Mannschaftszeit = Summe der 5 besten Gesamtzeiten der Mannschaft. Die niedrigste
   Mannschaftszeit gewinnt.
10. Mannschaften mit weniger als 5 gewerteten Läufern werden aufgelistet, aber nicht gewertet.

### Wertung nach Laufzeit

11. Alle gewerteten Läufer in einer Liste, nach Laufzeit ohne Bonus. Bei gleicher Zeit steht der
    ältere Läufer vorne.

### Hinweise zum alten Excel-Werkzeug

- Damen Snowboard fehlen in der Wertung nach Laufzeit (falscher Zeilenbereich im Makro). Die
  Regeln oben schließen sie ein.
- Wer mehrere Funktionen hat, erscheint nur in der ersten: Kapellmeister, dann Obmann, dann
  Fähnrich. Laut den Regeln oben erscheint er in jeder dieser Wertungen.
- Der Stichjahrgang steht als fester Wert im Blatt `Daten`, Zelle C28, und muss händisch
  angepasst werden.
- In der Einzelwertung reiht es gleiche Zeiten nach der ungerundeten Gesamtzeit; der ältere
  Läufer steht also nur vorne, wenn die ungerundeten Gesamtzeiten genau gleich sind. Gleiche
  gerundete Zeiten ergeben trotzdem den gleichen Rang. Die Regeln oben vergleichen die gerundete
  Zeit (Regeln 5 und 6).
---

🤖 claude opus 5.5 contributed
