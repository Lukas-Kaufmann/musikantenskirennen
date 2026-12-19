# Musikantenskirennen — Requirements for the new evaluation

Replaces the VBA macros in `Musikantenskirennen 2025 mit Fahnrich.xlsm`. The evaluation rules are
in [rules.md](rules.md).

## Agreed

### Results

- Implements all rules in `rules.md`, including where the old Excel tool deviates from them.

### Data checks

- A racer with no run time and no NAS, NIZ or DIS mark is flagged and must be resolved before
  results are final. It must never count as 0:00: in the old tool that became the best time and
  wiped out every age bonus.
- A racer without birth year is flagged. The old tool dropped them from every list without
  notice.
- Club names that differ only in spelling are flagged, e.g. "MV Bizau" and "MV-Bizau". They can be
  correct, so the organizer decides whether they are one team.
- Duplicate start numbers are flagged.
- A missing race date is flagged: without it there is no cutoff year, so nobody gets age points.
- A best time more than 20 % faster than the second best is flagged. It is most likely a typing
  slip (e.g. "8,34" for "48,34"), and as the best time it sets every age bonus. In 2025 the best
  time was 4 % ahead.

### Limits

- No maximum number of racers per category.

### Re-running after corrections

Every evaluation is computed from scratch from the current race data. A correction (time, status,
role) takes full effect on the next run; nothing from earlier runs carries over.

The old tool kept internal lists between runs until Excel was closed:

- Best time: run times from earlier runs stay in the list. A wrong fast time stays the best time
  after it is corrected, so every age bonus stays wrong. This includes a missing time counted as
  0:00: entering the time or marking the racer NAS afterwards does not fix the bonuses.
- Kapellmeister, Obmann, Fähnrich and disqualified lists: when a correction makes a list shorter,
  leftover entries from the earlier run are printed again. Example: A, B and C are disqualified,
  B's mark is removed, the next run lists A, C, C.
- With about 290 racers, the 4th run in one Excel session stops with an error.

---

🤖 claude opus 5.5 contributed
