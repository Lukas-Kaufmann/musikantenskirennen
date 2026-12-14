# Test data for the Startliste

Registration e-mails in the website form's format. Clubs, people and phone numbers are made up.

`page/test/anmeldungen.test.mjs` reads them and compares the page's Startliste with
`startliste-expected.json`: the racers, start numbers, free numbers and Hinweise that the former
`tools/startliste.py` (in git history) produced from these files. The Probelauf
(`page/js/probelauf.js`) embeds the same e-mails; `page/test/probelauf.test.mjs` keeps the copy
equal.

Expected: 17 registrations, 108 racers, 12 Hinweise.

| File | Case | Expected |
|---|---|---|
| 01 Hinterberg 1 | Obmann, Kapellmeister, Fähnrich all race | 3 flags |
| 02 Hinterberg 2 | Kapellmeister races in group 1, listed again here | Hinweis, no flag |
| 03 Oberau | Obmann and Kapellmeister are the same racer | Kap + Ob on one racer |
| 04 Unterwald | Kapellmeister as "Nachname Vorname"; Fähnrich Jahrgang differs | flags; Hinweis on Jahrgang |
| 05 Sonnenhalde | Kapellmeister in odd case and spacing | flag |
| 06 Talbach | 4 racers | (merged with 10) |
| 07 Alpenrose | Jahrgang empty and "85"; Kapellmeister does not race | 3 Hinweise |
| 08 MV-Sonnenhalde | Same club as 05, spelled with a hyphen | Hinweis on similar names |
| 09 Brunnwald | Slot 4 empty, slots 5–8 filled; no roles | 7 racers |
| 10 Talbach again | Resubmission with one racer added | Hinweis on 2 registrations, 4 duplicates |
| 11 Kleinwalden | Obmann is also Fähnrich | Ob + Fähn on one racer |
| 12 Lechau | Older racers, all roles | 3 flags |
| 13 Ried | Youth band, mostly snowboard | — |
| 14 Sammel | 3 mails in one file: a forwarded (quoted) mail, a late group 3, a mail without the date line | Seeblick parsed; Waldegg last, with a Hinweis |
| 15 Feldau | Windows line endings | 3 flags |

---

🤖 claude opus 5.5 contributed
