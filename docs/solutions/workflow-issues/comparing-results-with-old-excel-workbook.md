---
title: Comparing the page's results with an old Excel workbook
date: 2026-12-14
category: workflow-issues
module: Ergebnisse
problem_type: workflow_issue
component: tooling
severity: medium
applies_when:
  - Checking the page's Ergebnisse against a year evaluated with the old Excel tool
  - A difference between the page and the old workbook's Druckversion sheets needs explaining
tags: [comparison, old-excel-tool, renndatei, ties, rounding, openpyxl]
---

# Comparing the page's results with an old Excel workbook

## Context

The page replaces the old Excel/VBA tool, and the 2025 workbook was used to check that the page
computes the same results. `tools/renndatei_aus_xlsm.py` turns a workbook into a Renndatei
(`uv run tools/renndatei_aus_xlsm.py <workbook.xlsm> -o sandbox/claude/x.json`); the page's
`MSK.rules.evaluate` then computes the lists, which are compared with the workbook's
`(Druckversion)` sheets read through openpyxl. The comparison scripts were throwaway and live
only in `sandbox/`, because the workbook holds personal data. What they found is not visible
in the code or tests.

## Guidance

Expect these differences; none of them is a page defect:

- **Half-hundredth differences in bonus or total.** openpyxl returns Laufzeit cells as
  times rounded to milliseconds, so a recomputed total can differ by 0.5 hundredths before
  rounding. Compare with a tolerance of one hundredth, not exactly.
- **Order of tied racers.** The old tool orders equal rounded totals by the unrounded total.
  The page follows rules.md rule 6: the older racer first, then the lower start number
  (`page/js/rules.js`, the `sorted` helper). In 2025 three tied pairs in Herren Alpin came out in
  a different order; ranks were the same. This deviation is not yet listed under "Notes on
  the old Excel tool" in rules.md.
- **Damen Snowboard in the Laufzeitwertung.** The old tool leaves them out (documented in
  rules.md); the page lists them, so the page's list is longer by that many racers.
- **Duplicate start numbers.** The 2025 workbook used two start numbers twice (each once by a
  ranked and once by a NAS racer). The page reports them as an Offener Punkt; the old tool did
  not notice.
- **Mannschaftswertung sheet layout.** The old sheet lists teams without a ranking (fewer
  than five ranked racers) after the ranked teams, without a rank. A script reading members
  from that sheet must stop after five members per team, or it runs into the next block.

The 2025 result after accounting for the above: age points, bonus and total matched for every
ranked racer; category, role, NAS/NIZ/DIS and team lists matched in ranks, members and order.

## Why This Matters

Each of these looks like a rules bug at first sight and cost investigation to explain. Without
this note, the next comparison (or a new rules change checked against an old year) repeats it,
or "fixes" the page towards a deviation of the old tool that rules.md does not want.

## When to Apply

- Before trusting or rejecting a difference found by comparing with an old workbook.
- When rules.md "Notes on the old Excel tool" is updated: the tie order above is a candidate.

## Related

- `rules.md`, rule 6 and "Notes on the old Excel tool"
- `tools/renndatei_aus_xlsm.py`
- Plan: `docs/plans/2026-12-14-0928-feat-race-page-plan.md` (U12)

🤖 claude opus 5.5 contributed
