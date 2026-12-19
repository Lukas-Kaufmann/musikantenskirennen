// All page text in German and English. Printouts and the Excel export are German only and do not
// come from here.
(function (MSK) {
  'use strict';

  const de = {
    'app.title': 'Musikantenskirennen – Auswertung',
    'app.lead': 'Die Auswertung in fünf Schritten, in der Reihenfolge, in der sie im Jahr '
      + 'anfallen. Jeder Schritt lässt sich jederzeit öffnen.',
    'app.probelaufTip': 'Einige Wochen vor dem Rennen: mit „Probelauf“ alle Schritte mit '
      + 'Beispieldaten auf dem Laptop und Drucker des Teams durchspielen.',
    'app.recordTip': 'Die Renndatei ist das Original der Renndaten. Nach jedem Schritt die '
      + 'Renndatei speichern; mit ihr geht es auf jedem Laptop weiter.',

    'save.button': 'Renndatei speichern',
    'save.noRace': 'Noch keine Renndaten',
    'save.never': 'Noch nicht gespeichert',
    'save.last': 'Zuletzt gespeichert: {when}',
    'save.changedSince': 'Änderungen seither',
    'save.unchangedSince': 'keine Änderungen seither',
    'save.done': 'Gespeichert in „{name}“.',
    'save.doneDownload': 'Gespeichert als „{name}“ im Ordner Downloads.',
    'save.cancelled': 'Nicht gespeichert: Das Speichern wurde abgebrochen.',
    'save.failed': 'Das Speichern hat nicht geklappt ({reason}). Bitte nochmals versuchen.',
    'save.later': 'Später',

    'open.button': 'Renndatei öffnen',
    'open.done': 'Renndatei „{name}“ geöffnet.',
    'open.failed': '„{name}“ lässt sich nicht öffnen. {reason}',
    'open.unreadable': 'Die Datei lässt sich nicht lesen.',

    'confirm.replace': 'Es gibt Änderungen, die in keiner Renndatei gespeichert sind. Sie gehen '
      + 'verloren, wenn es hier weitergeht.\n\nOK: weiter, die Änderungen verwerfen.\n'
      + 'Abbrechen: zurück, um zuerst die Renndatei zu speichern.',
    'confirm.recreate': 'Die Renndaten haben schon {count} Laufzeiten oder NAS, NIZ, DIS. Eine '
      + 'neue Startliste ersetzt sie alle, samt Nachmeldungen und Korrekturen.\n\n'
      + 'OK: neue Startliste erstellen.\nAbbrechen: die Renndaten behalten.',
    'confirm.older': 'Diese Renndatei ist vom {file}. Die Renndaten hier sind neuer, zuletzt '
      + 'gespeichert am {last}. Was seither dazugekommen ist, fehlt in dieser Datei.\n\n'
      + 'OK: die ältere Renndatei öffnen.\nAbbrechen: die neueren Renndaten behalten.',

    'storage.writeFailed': 'Dieser Browser bewahrt die Renndaten nicht auf. Deshalb nach jeder '
      + 'Änderung die Renndatei speichern, sonst sind die Daten beim Schließen der Seite weg.',
    'storage.unreadable': 'Die Renndaten in diesem Browser lassen sich nicht mehr lesen. Bitte '
      + 'die zuletzt gespeicherte Renndatei öffnen und danach nach jeder Änderung speichern.',

    'probelauf.button': 'Probelauf',
    'probelauf.banner': 'Probelauf – Beispieldaten, nichts davon wird in diesem Browser '
      + 'gespeichert. Die echten Renndaten bleiben unverändert.',
    'probelauf.end': 'Probelauf beenden',

    'stale.text': 'Diese Seite ist nicht mehr aktuell: Die Renndaten wurden in einem anderen '
      + 'Fenster oder Tab geändert. Hier wird nichts mehr gespeichert. Bitte neu laden, dann geht '
      + 'es mit den aktuellen Renndaten weiter.',
    'stale.reload': 'Neu laden',

    'message.close': 'Schließen',

    'print.hint': 'Bitte mit den Knöpfen der Seite drucken: Starterliste und Zielblatt in '
      + 'Schritt 2, Kontrollliste in Schritt 4, Ergebnisse in Schritt 5.',

    'step.label': 'Schritt {number}',
    'step.when': 'Wann: {text}',
    'step.needs': 'Braucht: {text}',
    'step.noRace': 'Für diesen Schritt fehlen die Renndaten. Zuerst in Schritt 1 die Startliste '
      + 'erstellen oder eine gespeicherte Renndatei öffnen.',
    'step.toStep1': 'Zu Schritt 1',

    'step1.title': 'Startliste aus Anmeldungen',
    'step1.when': 'Nach Anmeldeschluss, einige Tage vor dem Rennen',
    'step1.needs': 'Die Anmelde-E-Mails von der Website',
    'step1.intro': 'Die Anmelde-E-Mails einfügen. Daraus entsteht die Startliste mit '
      + 'Startnummern, dazu Hinweise auf alles, was noch zu klären ist. Danach die Renndatei '
      + 'speichern.',
    'step2.title': 'Starterliste und Zielblatt',
    'step2.when': 'Vor dem Rennen, sobald die Startliste steht',
    'step2.needs': 'Die Startliste aus Schritt 1',
    'step3.title': 'Renndaten',
    'step3.when': 'Vor dem Rennen für Korrekturen, am Renntag für die Zeiten',
    'step3.needs': 'Die Startliste, am Renntag das ausgefüllte Zielblatt',
    'step3.intro': 'Vor dem Rennen: Läufer korrigieren, etwa nach den Hinweisen aus Schritt 1, '
      + 'und Nachmeldungen eintragen. Am Renntag: die Laufzeiten vom Zielblatt eintippen und NAS '
      + '(nicht am Start), NIZ (nicht im Ziel) oder DIS (disqualifiziert) markieren.',
    'step4.title': 'Prüfen',
    'step4.when': 'Am Renntag, wenn alle Zeiten eingetragen sind',
    'step4.needs': 'Die Renndaten aus Schritt 3',
    'step5.title': 'Ergebnisse',
    'step5.when': 'Am Renntag, vor der Siegerehrung',
    'step5.needs': 'Die geprüften Renndaten aus Schritt 4',
    'step5.intro': 'Die Ergebnisse werden aus den Renndaten berechnet: Kategorien, Kapellmeister, '
      + 'Obmänner, Fähnriche und Mannschaften.',

    'step1.race': 'Das Rennen',
    'step1.raceNote': 'Diese Angaben stehen oben auf den Ausdrucken. Nötig ist nur das Datum.',
    'step1.date': 'Datum des Rennens',
    'step1.name': 'Name des Rennens',
    'step1.place': 'Ort',
    'step1.start': 'Start',
    'step1.judges': 'Kampfrichter',
    'step1.cutoff': 'Stichjahrgang für die Alterspunkte: {year} (Rennjahr minus 30).',
    'step1.cutoffMissing': 'Aus dem Datum ergibt sich der Stichjahrgang für die Alterspunkte.',
    'step1.mails': 'Anmelde-E-Mails',
    'step1.mailsNote': 'Den Text aller Anmelde-E-Mails hier einfügen, gerne alle auf einmal. Als '
      + 'Textdatei gespeicherte E-Mails lassen sich auch auf dieses Feld ziehen.',
    'step1.files': 'Hinzugefügte Dateien:',
    'step1.fileCount': '{name} – Anmeldungen: {count}',
    'step1.fileNone': '{name} – keine Anmeldung gefunden',
    'step1.clearFiles': 'Dateien entfernen',
    'step1.unreadable': '„{name}“ lässt sich nicht lesen.',
    'step1.replaceNote': 'Es gibt schon eine Startliste mit {count} Läufern. Eine neue Startliste '
      + 'ersetzt sie samt allen Laufzeiten und Korrekturen, und die Startnummern können sich '
      + 'ändern. Deshalb nur, solange die Starterliste noch nicht verschickt ist.',
    'step1.create': 'Startliste erstellen',
    'step1.recreate': 'Startliste neu erstellen',
    'step1.needDate': 'Zuerst oben das Datum des Rennens eintragen.',
    'step1.needText': 'Zuerst den Text der Anmelde-E-Mails in das Feld einfügen.',
    'step1.result': 'Die Startliste',
    'step1.registrations': 'Anmeldungen',
    'step1.racers': 'Läufer',
    'step1.hintCount': 'Hinweise',
    'step1.category': 'Kategorie',
    'step1.count': 'Läufer',
    'step1.numbers': 'Startnummern',
    'step1.free': 'Frei für Nachmeldungen',
    'step1.freeFrom': 'ab {number}',
    'step1.hints': 'Hinweise zu den Anmeldungen',
    'step1.hintsIntro': 'Jeder Hinweis braucht eine Entscheidung: den Läufer in Schritt 3 '
      + 'korrigieren oder beim Verein nachfragen.',
    'step1.noHints': 'Keine Hinweise: Die Anmeldungen sind vollständig.',
    'step1.hintsLater': 'Die Hinweise zu den Anmeldungen zeigt die Seite nur gleich nach dem '
      + 'Erstellen der Startliste.',
    'step1.from': 'Anmeldung: {text}',
    'step1.showRacer': 'In Schritt 3 öffnen',
    'step1.saveNow': 'Die Startliste ist erstellt. Jetzt die Renndatei speichern, damit sie '
      + 'nicht verloren geht.',
    'step1.next': 'Danach: die Hinweise klären, die Renndatei speichern und in Schritt 2 die '
      + 'Starterliste drucken.',
    'step1.toStep2': 'Zu Schritt 2',

    'step2.starterliste': 'Starterliste',
    'step2.starterlisteNote': 'Startnummer, Name, Verein und Jahrgang nach Kategorien, mit Spalten '
      + 'für NAS, NIZ, DIS und Laufzeit. Für den Start und für die Vereine: Zum Verschicken im '
      + 'Druckfenster „Als PDF speichern“ wählen.',
    'step2.starterlisteButton': 'Starterliste drucken',
    'step2.zielblatt': 'Zielblatt',
    'step2.zielblattNote': 'Alle Läufer nach Startnummer, mit leeren Spalten für die Laufzeit und '
      + 'NAS, NIZ, DIS. Für das Ziel, zum Ausfüllen von Hand.',
    'step2.zielblattButton': 'Zielblatt drucken',
    'step2.excel': 'Excel-Datei',
    'step2.excelNote': 'Die Startliste im Aufbau des alten Excel-Werkzeugs: für das Archiv, oder '
      + 'um die Zeilen in das alte Excel-Werkzeug zu kopieren.',
    'step2.excelButton': 'Excel-Datei herunterladen',
    'step2.excelDone': 'Die Excel-Datei „{name}“ ist heruntergeladen, meist in den Ordner '
      + 'Downloads.',

    'step3.count.time': 'Mit Laufzeit',
    'step3.count.status': 'Mit NAS, NIZ oder DIS',
    'step3.count.open': 'Noch offen',
    'step3.add': 'Läufer nachtragen',
    'step3.addNote': 'Für Nachmeldungen. Nach der Wahl der Kategorie schlägt die Seite die erste '
      + 'freie Startnummer der Kategorie vor.',
    'step3.addButton': 'Läufer nachtragen',
    'step3.added': 'Nr. {number} {name} ist nachgetragen. Sind Starterliste oder Zielblatt schon '
      + 'gedruckt, in Schritt 2 neu drucken. Jetzt die Renndatei speichern.',
    'step3.typing': 'Die Läufer stehen in der Reihenfolge des Zielblatts. Die Laufzeit eintippen, '
      + 'etwa 1:08,34 oder 68,34; die Eingabetaste springt zum nächsten Läufer.',
    'step3.noRacers': 'Noch keine Läufer. Mit „Läufer nachtragen“ kommen sie dazu.',
    'step3.col.number': 'Nr.',
    'step3.col.name': 'Name und Verein',
    'step3.col.time': 'Laufzeit',
    'step3.col.status': 'NAS, NIZ, DIS',
    'step3.timeLabel': 'Laufzeit Nr. {number} {name}',
    'step3.statusLabel': 'NAS, NIZ oder DIS für Nr. {number} {name}',
    'step3.NAS': 'nicht am Start',
    'step3.NIZ': 'nicht im Ziel',
    'step3.DIS': 'disqualifiziert',
    'step3.badTime': 'Keine gültige Zeit – Beispiel 1:08,34',
    'step3.edit': 'Ändern',
    'step3.editLabel': 'Ändern: Nr. {number} {name}',
    'step3.editTitle': 'Nr. {number} {name} ändern',
    'step3.field.name': 'Name',
    'step3.field.club': 'Musikverein',
    'step3.field.year': 'Jahrgang',
    'step3.field.category': 'Kategorie',
    'step3.field.number': 'Startnummer',
    'step3.field.roles': 'Funktion',
    'step3.yearNote': 'Leer lassen, wenn unbekannt; dann zählen keine Alterspunkte.',
    'step3.chooseCategory': 'Bitte wählen',
    'step3.numberTaken': 'Die Startnummer {number} hat schon {name}.',
    'step3.newClub': 'Kein anderer Läufer hat den Musikverein „{club}“. Ein Tippfehler? Sonst '
      + 'zählt der Läufer für eine eigene Mannschaft.',
    'step3.needName': 'Bitte den Namen eintragen.',
    'step3.needClub': 'Bitte den Musikverein eintragen.',
    'step3.badYear': 'Der Jahrgang ist eine Jahreszahl wie 1985, oder leer, wenn er unbekannt ist.',
    'step3.lateYear': 'Ein Jahrgang nach {year} ist nicht möglich.',
    'step3.needCategory': 'Bitte die Kategorie wählen.',
    'step3.badNumber': 'Die Startnummer ist eine ganze Zahl von 1 bis 9999.',
    'step3.apply': 'Übernehmen',
    'step3.cancel': 'Abbrechen',
    'step3.remove': 'Läufer entfernen',
    'step3.removeConfirm': 'Nr. {number} {name} aus den Renndaten entfernen?\n\n'
      + 'OK: entfernen.\nAbbrechen: behalten.',
    'step3.removeConfirmTime': 'Nr. {number} {name} mit der Laufzeit {time} aus den Renndaten '
      + 'entfernen? Die Laufzeit geht dabei verloren.\n\nOK: entfernen.\nAbbrechen: behalten.',
    'step3.removed': 'Nr. {number} {name} ist entfernt. Jetzt die Renndatei speichern.',
    'step3.saveNow': 'Die Renndaten haben sich geändert. Jetzt die Renndatei speichern, damit '
      + 'nichts verloren geht.',
    'step3.allDone': 'Alle Läufer haben eine Laufzeit oder NAS, NIZ, DIS. Jetzt die Renndatei '
      + 'speichern, danach in Schritt 4 prüfen.',

    'step4.items': 'Offene Punkte',
    'step4.itemsNote': 'Jeder Punkt führt dorthin, wo er sich klären lässt. '
      + 'Gedruckt werden kann trotzdem; offene Punkte stehen dann auf der letzten Seite der '
      + 'Ergebnisse.',
    'step4.noItems': 'Keine offenen Punkte: Die Renndaten sind vollständig.',
    'step4.fix.noTime': 'Laufzeit oder NAS, NIZ, DIS eintragen',
    'step4.fix.zeroTime': 'Laufzeit korrigieren',
    'step4.fix.noYear': 'Jahrgang eintragen',
    'step4.fix.fastBest': 'Laufzeit prüfen',
    'step4.fix.noDate': 'Datum eintragen',
    'step4.fixLabel': '{text}: Nr. {number} {name}',
    'step4.racer': 'Nr. {number} {name}',
    'step4.club': '„{club}“:',
    'step4.best': 'Bestzeit und Stichjahrgang',
    'step4.bestNote': 'Aus beiden ergibt sich die Gutschrift für die Alterspunkte. Ist die '
      + 'Bestzeit falsch eingetippt, stimmt keine Gesamtzeit: deshalb mit dem Zielblatt '
      + 'vergleichen.',
    'step4.bestTime': 'Bestzeit',
    'step4.cutoff': 'Stichjahrgang',
    'step4.bestBy': 'Die Bestzeit hat Nr. {number} {name}, {club}.',
    'step4.noBest': 'Noch keine Bestzeit: Es ist keine Laufzeit eingetragen.',
    'step4.showRacer': 'In Schritt 3 zeigen',
    'step4.kontrollliste': 'Kontrollliste',
    'step4.kontrolllisteNote': 'Alle Läufer in der Reihenfolge des Zielblatts, mit der '
      + 'eingetragenen Laufzeit oder NAS, NIZ, DIS. Eine zweite Person vergleicht sie Zeile für '
      + 'Zeile mit dem Zielblatt; Abweichungen in Schritt 3 korrigieren.',
    'step4.kontrolllisteButton': 'Kontrollliste drucken',
    'step4.next': 'Danach: die Renndatei speichern und in Schritt 5 die Ergebnisse drucken.',
    'step4.toStep5': 'Zu Schritt 5',

    'step5.results': 'Ergebnislisten',
    'step5.resultsNote': 'Jede Liste beginnt auf einer neuen A4-Seite. Zum Verschicken an die '
      + 'Vereine im Druckfenster „Als PDF speichern“ wählen.',
    'step5.printButton': 'Ergebnisse drucken / als PDF speichern',
    'step5.items': 'Offene Punkte: {count}',
    'step5.itemsNote': 'Drucken geht trotzdem. Die offenen Punkte stehen dann auf der letzten '
      + 'Seite der Ergebnisse.',
    'step5.noItems': 'Keine offenen Punkte.',
    'step5.saveFirst': 'Seit dem letzten Speichern haben sich die Renndaten geändert. Am besten '
      + 'zuerst die Renndatei speichern, damit sie zu den gedruckten Ergebnissen passt.',
    'step5.saveAndPrint': 'Speichern, dann drucken',
    'step5.printOnly': 'Ohne Speichern drucken',
    'step5.archive': 'Archiv',
    'step5.archiveNote': 'Nach dem Drucken für das Archiv: die Renndatei speichern und die '
      + 'Excel-Datei herunterladen. Die Excel-Datei hat den Aufbau des alten Excel-Werkzeugs, mit '
      + 'Laufzeiten und NAS, NIZ, DIS.',

    'anmeldung.pasted': 'eingefügter Text',
    'anmeldung.line': '{source}, Zeile {line}',

    'hint.noClub': 'Eine Anmeldung hat keinen Musikverein.',
    'hint.noStamp': '„{club}“ hat kein Datum/Uhrzeit und kommt deshalb nach den anderen '
      + 'Anmeldungen.',
    'hint.slotWithoutName': 'Ein Teilnehmer ohne Namen, aber mit Jahrgang {year}, ist '
      + 'weggelassen.',
    'hint.badYear': '{name}: Der Jahrgang „{value}“ ist ungültig.',
    'hint.badYearMissing': '{name}: Der Jahrgang fehlt.',
    'hint.unknownClass': '{name} fehlt in der Startliste: Die Klasse ist nicht erkannt '
      + '(Geschlecht „{sex}“, Klasse „{klasse}“).',
    'hint.officialNotRacer': '{role} {name} steht nicht unter den Teilnehmern. Die Funktion ist '
      + 'niemandem zugeordnet.',
    'hint.officialYearMismatch': '{role} {name}: Jahrgang {year} bei der Funktion, aber '
      + '{racerYear} als Teilnehmer.',
    'hint.clubTwice': '„{club}“ hat {count} Anmeldungen geschickt. Sie zählen als eine '
      + 'Mannschaft. Doppelt angemeldet, oder braucht die zweite Gruppe einen eigenen Namen?',
    'hint.teamTooSmall': '„{club}“ hat nur {count} Teilnehmer. Die Mannschaftswertung braucht 5.',
    'hint.similarClubs': 'Ähnliche Vereinsnamen: {names}. Eine Mannschaft oder getrennte?',
    'hint.duplicateRacer': '{name} ({year}) ist {count}-mal angemeldet.',
    'hint.blockFull': '{category}: {count} Läufer, das alte Excel-Werkzeug hat Platz für '
      + '{capacity}. In der Excel-Datei rücken die folgenden Kategorien nach unten.',
    'hint.noRegistration': 'Keine Anmeldung gefunden. Der Text braucht Zeilen wie '
      + '„Musikverein: …“, so wie in den E-Mails der Website.',

    'item.noDate': 'Das Datum des Rennens fehlt: Ohne Stichjahrgang zählen keine Alterspunkte.',
    'item.noTime': 'Nr. {number} {name}: keine Laufzeit und weder NAS, NIZ noch DIS.',
    'item.zeroTime': 'Nr. {number} {name}: Laufzeit 0:00. Bitte mit dem Zielblatt prüfen – als '
      + 'Bestzeit fiele damit jeder Altersbonus weg.',
    'item.fastBest': 'Nr. {number} {name}: Die Bestzeit {time} ist viel schneller als die '
      + 'zweitbeste ({second}). Bitte mit dem Zielblatt prüfen – die Bestzeit bestimmt die '
      + 'Gutschrift für alle.',
    'item.noYear': 'Nr. {number} {name}: Der Jahrgang fehlt, es zählen keine Alterspunkte.',
    'item.similarClubs': 'Ähnliche Vereinsnamen: {names}. Eine Mannschaft oder getrennte?',
    'item.duplicateNumber': 'Die Startnummer {number} ist {count}-mal vergeben.',

    'parse.notJson': 'Das ist keine Renndatei. Eine Renndatei ist eine .json-Datei, die diese '
      + 'Seite gespeichert hat.',
    'parse.notRenndatei': 'Das ist keine Renndatei dieser Seite, oder die Datei ist beschädigt.',
    'parse.newerVersion': 'Diese Renndatei stammt von einer neueren Version dieser Seite. Bitte '
      + 'die neueste Version der Seite verwenden.',
  };

  const en = {
    'app.title': 'Musikantenskirennen – results',
    'app.lead': 'The evaluation in five steps, in the order they come up during the year. Any '
      + 'step can be opened at any time.',
    'app.probelaufTip': 'A few weeks before the race: use “Trial run” to go through every step '
      + 'with sample data on the team’s laptop and printer.',
    'app.recordTip': 'The race file is the record of the race data. Save it after every step; '
      + 'with it, work can continue on any laptop.',

    'save.button': 'Save race file',
    'save.noRace': 'No race data yet',
    'save.never': 'Not saved yet',
    'save.last': 'Last saved: {when}',
    'save.changedSince': 'changes since',
    'save.unchangedSince': 'no changes since',
    'save.done': 'Saved to “{name}”.',
    'save.doneDownload': 'Saved as “{name}” in the Downloads folder.',
    'save.cancelled': 'Not saved: saving was cancelled.',
    'save.failed': 'Saving did not work ({reason}). Please try again.',
    'save.later': 'Later',

    'open.button': 'Open race file',
    'open.done': 'Race file “{name}” opened.',
    'open.failed': '“{name}” cannot be opened. {reason}',
    'open.unreadable': 'The file cannot be read.',

    'confirm.replace': 'There are changes that are not saved in any race file. They will be '
      + 'lost if you go on.\n\nOK: go on and discard the changes.\n'
      + 'Cancel: go back and save the race file first.',
    'confirm.recreate': 'The race data already has {count} run times or NAS, NIZ, DIS. A new '
      + 'start list replaces all of them, with late entries and corrections.\n\n'
      + 'OK: create a new start list.\nCancel: keep the race data.',
    'confirm.older': 'This race file is from {file}. The race data here is newer, last saved '
      + '{last}. Whatever was added since is missing from this file.\n\n'
      + 'OK: open the older race file.\nCancel: keep the newer race data.',

    'storage.writeFailed': 'This browser does not keep the race data. Save the race file after '
      + 'every change, or the data is gone when the page is closed.',
    'storage.unreadable': 'The race data in this browser can no longer be read. Please open the '
      + 'race file saved last, then save after every change.',

    'probelauf.button': 'Trial run',
    'probelauf.banner': 'Trial run – sample data, none of it is kept in this browser. The real '
      + 'race data stays unchanged.',
    'probelauf.end': 'End trial run',

    'stale.text': 'This page is out of date: the race data was changed in another window or tab. '
      + 'Nothing is saved here any more. Reload to continue with the current race data.',
    'stale.reload': 'Reload',

    'message.close': 'Close',

    'print.hint': 'Please print with the page’s buttons: Starterliste and Zielblatt in step 2, '
      + 'Kontrollliste in step 4, Ergebnisse in step 5.',

    'step.label': 'Step {number}',
    'step.when': 'When: {text}',
    'step.needs': 'Needs: {text}',
    'step.noRace': 'This step needs race data. First create the start list in step 1, or open a '
      + 'saved race file.',
    'step.toStep1': 'Go to step 1',

    'step1.title': 'Start list from registrations',
    'step1.when': 'After registration closes, a few days before the race',
    'step1.needs': 'The registration e-mails from the website',
    'step1.intro': 'Paste the registration e-mails. They become the start list with start '
      + 'numbers, plus notes on everything that still needs a decision. Then save the race file.',
    'step2.title': 'Starterliste and Zielblatt',
    'step2.when': 'Before the race, once the start list is settled',
    'step2.needs': 'The start list from step 1',
    'step3.title': 'Race data',
    'step3.when': 'Before the race for corrections, on race day for the times',
    'step3.needs': 'The start list; on race day, the filled-in Zielblatt',
    'step3.intro': 'Before the race: correct racers, for example after the notes from step 1, and '
      + 'add late entries. On race day: type in the run times from the Zielblatt and mark NAS '
      + '(did not start), NIZ (did not finish) or DIS (disqualified).',
    'step4.title': 'Check',
    'step4.when': 'On race day, once all times are entered',
    'step4.needs': 'The race data from step 3',
    'step5.title': 'Results',
    'step5.when': 'On race day, before the prize-giving',
    'step5.needs': 'The checked race data from step 4',
    'step5.intro': 'The results are computed from the race data: categories, Kapellmeister, '
      + 'Obmänner, Fähnriche and teams.',

    'step1.race': 'The race',
    'step1.raceNote': 'These details head the printouts. Only the date is required.',
    'step1.date': 'Race date',
    'step1.name': 'Name of the race',
    'step1.place': 'Place',
    'step1.start': 'Start',
    'step1.judges': 'Judges (Kampfrichter)',
    'step1.cutoff': 'Cutoff year for the age points: {year} (race year minus 30).',
    'step1.cutoffMissing': 'The date gives the cutoff year for the age points.',
    'step1.mails': 'Registration e-mails',
    'step1.mailsNote': 'Paste the text of all registration e-mails here, all at once is fine. '
      + 'E-mails saved as text files can also be dragged onto this box.',
    'step1.files': 'Added files:',
    'step1.fileCount': '{name} – registrations: {count}',
    'step1.fileNone': '{name} – no registration found',
    'step1.clearFiles': 'Remove files',
    'step1.unreadable': '“{name}” cannot be read.',
    'step1.replaceNote': 'There already is a start list with {count} racers. A new start list '
      + 'replaces it with all run times and corrections, and start numbers may change. So only '
      + 'do this while the Starterliste has not been sent out.',
    'step1.create': 'Create start list',
    'step1.recreate': 'Create start list again',
    'step1.needDate': 'Enter the race date above first.',
    'step1.needText': 'Paste the text of the registration e-mails into the box first.',
    'step1.result': 'The start list',
    'step1.registrations': 'Registrations',
    'step1.racers': 'Racers',
    'step1.hintCount': 'Notes',
    'step1.category': 'Category',
    'step1.count': 'Racers',
    'step1.numbers': 'Start numbers',
    'step1.free': 'Free for late entries',
    'step1.freeFrom': 'from {number}',
    'step1.hints': 'Notes on the registrations',
    'step1.hintsIntro': 'Each note needs a decision: correct the racer in step 3 or ask the '
      + 'club.',
    'step1.noHints': 'No notes: the registrations are complete.',
    'step1.hintsLater': 'The notes on the registrations show only right after the start list is '
      + 'created.',
    'step1.from': 'Registration: {text}',
    'step1.showRacer': 'Open in step 3',
    'step1.saveNow': 'The start list is ready. Save the race file now so it is not lost.',
    'step1.next': 'Then: settle the notes, save the race file and print the Starterliste in '
      + 'step 2.',
    'step1.toStep2': 'Go to step 2',

    'step2.starterliste': 'Starterliste',
    'step2.starterlisteNote': 'Start number, name, club and year of birth by category, with '
      + 'columns for NAS, NIZ, DIS and run time. For the start and for the clubs: to send it, '
      + 'choose “Save as PDF” in the print window.',
    'step2.starterlisteButton': 'Print Starterliste',
    'step2.zielblatt': 'Zielblatt',
    'step2.zielblattNote': 'All racers by start number, with empty columns for the run time and '
      + 'NAS, NIZ, DIS. For the finish, to fill in by hand.',
    'step2.zielblattButton': 'Print Zielblatt',
    'step2.excel': 'Excel file',
    'step2.excelNote': 'The start list in the layout of the old Excel tool: for the archive, or to '
      + 'copy the rows into the old Excel tool.',
    'step2.excelButton': 'Download Excel file',
    'step2.excelDone': 'The Excel file “{name}” is downloaded, usually to the Downloads folder.',

    'step3.count.time': 'With run time',
    'step3.count.status': 'With NAS, NIZ or DIS',
    'step3.count.open': 'Still open',
    'step3.add': 'Add a racer',
    'step3.addNote': 'For late entries. Once the category is chosen, the page proposes the '
      + 'category’s first free start number.',
    'step3.addButton': 'Add racer',
    'step3.added': 'No. {number} {name} is added. If the Starterliste or the Zielblatt is already '
      + 'printed, print it again in step 2. Save the race file now.',
    'step3.typing': 'The racers are in Zielblatt order. Type the run time, e.g. 1:08,34 or 68,34; '
      + 'the Enter key moves on to the next racer.',
    'step3.noRacers': 'No racers yet. Use “Add a racer” to add them.',
    'step3.col.number': 'No.',
    'step3.col.name': 'Name and club',
    'step3.col.time': 'Run time',
    'step3.col.status': 'NAS, NIZ, DIS',
    'step3.timeLabel': 'Run time no. {number} {name}',
    'step3.statusLabel': 'NAS, NIZ or DIS for no. {number} {name}',
    'step3.NAS': 'did not start',
    'step3.NIZ': 'did not finish',
    'step3.DIS': 'disqualified',
    'step3.badTime': 'Not a valid time – example 1:08,34',
    'step3.edit': 'Edit',
    'step3.editLabel': 'Edit: no. {number} {name}',
    'step3.editTitle': 'Edit no. {number} {name}',
    'step3.field.name': 'Name',
    'step3.field.club': 'Club (Musikverein)',
    'step3.field.year': 'Year of birth',
    'step3.field.category': 'Category',
    'step3.field.number': 'Start number',
    'step3.field.roles': 'Role',
    'step3.yearNote': 'Leave empty if unknown; then no age points count.',
    'step3.chooseCategory': 'Please choose',
    'step3.numberTaken': 'Start number {number} already belongs to {name}.',
    'step3.newClub': 'No other racer has the club “{club}”. A typo? Otherwise the racer counts for '
      + 'a team of their own.',
    'step3.needName': 'Please enter the name.',
    'step3.needClub': 'Please enter the club.',
    'step3.badYear': 'The year of birth is a year like 1985, or empty if it is unknown.',
    'step3.lateYear': 'A year of birth after {year} is not possible.',
    'step3.needCategory': 'Please choose the category.',
    'step3.badNumber': 'The start number is a whole number from 1 to 9999.',
    'step3.apply': 'Apply',
    'step3.cancel': 'Cancel',
    'step3.remove': 'Remove racer',
    'step3.removeConfirm': 'Remove no. {number} {name} from the race data?\n\n'
      + 'OK: remove.\nCancel: keep.',
    'step3.removeConfirmTime': 'Remove no. {number} {name} with the run time {time} from the race '
      + 'data? The run time is lost with it.\n\nOK: remove.\nCancel: keep.',
    'step3.removed': 'No. {number} {name} is removed. Save the race file now.',
    'step3.saveNow': 'The race data has changed. Save the race file now so nothing is lost.',
    'step3.allDone': 'Every racer has a run time or NAS, NIZ, DIS. Save the race file now, then '
      + 'check in step 4.',

    'step4.items': 'Open items',
    'step4.itemsNote': 'Each item leads to where it can be settled. '
      + 'Printing works anyway; open items then appear on the last page of the results.',
    'step4.noItems': 'No open items: the race data is complete.',
    'step4.fix.noTime': 'Enter run time or NAS, NIZ, DIS',
    'step4.fix.zeroTime': 'Correct the run time',
    'step4.fix.noYear': 'Enter year of birth',
    'step4.fix.fastBest': 'Check the run time',
    'step4.fix.noDate': 'Enter the date',
    'step4.fixLabel': '{text}: no. {number} {name}',
    'step4.racer': 'No. {number} {name}',
    'step4.club': '“{club}”:',
    'step4.best': 'Best time and cutoff year',
    'step4.bestNote': 'Together they give the credit for the age points. If the best time is '
      + 'mistyped, no total time is right: so compare it with the Zielblatt.',
    'step4.bestTime': 'Best time',
    'step4.cutoff': 'Cutoff year',
    'step4.bestBy': 'The best time is by no. {number} {name}, {club}.',
    'step4.noBest': 'No best time yet: no run time is entered.',
    'step4.showRacer': 'Show in step 3',
    'step4.kontrollliste': 'Kontrollliste',
    'step4.kontrolllisteNote': 'All racers in Zielblatt order, with the entered run time or NAS, '
      + 'NIZ, DIS. A second person compares it line by line with the Zielblatt; correct any '
      + 'difference in step 3.',
    'step4.kontrolllisteButton': 'Print Kontrollliste',
    'step4.next': 'Then: save the race file and print the results in step 5.',
    'step4.toStep5': 'Go to step 5',

    'step5.results': 'Result lists',
    'step5.resultsNote': 'Each list starts on a new A4 page. To send them to the clubs, choose '
      + '“Save as PDF” in the print window.',
    'step5.printButton': 'Print results / save as PDF',
    'step5.items': 'Open items: {count}',
    'step5.itemsNote': 'Printing works anyway. The open items then appear on the last page of '
      + 'the results.',
    'step5.noItems': 'No open items.',
    'step5.saveFirst': 'The race data has changed since it was last saved. Best save the race '
      + 'file first, so it matches the printed results.',
    'step5.saveAndPrint': 'Save, then print',
    'step5.printOnly': 'Print without saving',
    'step5.archive': 'Archive',
    'step5.archiveNote': 'After printing, for the archive: save the race file and download the '
      + 'Excel file. The Excel file has the layout of the old Excel tool, with run times and NAS, '
      + 'NIZ, DIS.',

    'anmeldung.pasted': 'pasted text',
    'anmeldung.line': '{source}, line {line}',

    'hint.noClub': 'A registration has no club (Musikverein).',
    'hint.noStamp': '“{club}” has no date and time, so it comes after the other registrations.',
    'hint.slotWithoutName': 'A racer without a name but with year of birth {year} is left out.',
    'hint.badYear': '{name}: the year of birth “{value}” is not valid.',
    'hint.badYearMissing': '{name}: the year of birth is missing.',
    'hint.unknownClass': '{name} is not in the start list: the class is not recognised (sex '
      + '“{sex}”, class “{klasse}”).',
    'hint.officialNotRacer': '{role} {name} is not among the racers. Nobody gets this role.',
    'hint.officialYearMismatch': '{role} {name}: year of birth {year} for the role, but '
      + '{racerYear} as a racer.',
    'hint.clubTwice': '“{club}” sent {count} registrations. They count as one team. Registered '
      + 'twice, or does the second group need a name of its own?',
    'hint.teamTooSmall': '“{club}” has only {count} racers. The team ranking needs 5.',
    'hint.similarClubs': 'Similar club names: {names}. One team or separate ones?',
    'hint.duplicateRacer': '{name} ({year}) is registered {count} times.',
    'hint.blockFull': '{category}: {count} racers, the old Excel tool has room for {capacity}. '
      + 'In the Excel file the following categories move down.',
    'hint.noRegistration': 'No registration found. The text needs lines like “Musikverein: …”, '
      + 'as in the website’s e-mails.',

    'item.noDate': 'The race date is missing: without a cutoff year no age points count.',
    'item.noTime': 'No. {number} {name}: no run time and no NAS, NIZ or DIS.',
    'item.zeroTime': 'No. {number} {name}: run time 0:00. Check it against the Zielblatt – as the '
      + 'best time it sets every age bonus to zero.',
    'item.fastBest': 'No. {number} {name}: the best time {time} is much faster than the second '
      + 'best ({second}). Check it against the Zielblatt – the best time sets the credit for '
      + 'everybody.',
    'item.noYear': 'No. {number} {name}: the year of birth is missing, so no age points count.',
    'item.similarClubs': 'Similar club names: {names}. One team or separate ones?',
    'item.duplicateNumber': 'Start number {number} is given {count} times.',

    'parse.notJson': 'This is not a race file. A race file is a .json file saved by this page.',
    'parse.notRenndatei': 'This is not a race file of this page, or the file is damaged.',
    'parse.newerVersion': 'This race file comes from a newer version of this page. Please use '
      + 'the newest version of the page.',
  };

  const strings = { de, en };
  const QUOTES = { de: ['„', '“'], en: ['“', '”'] };

  // A key without a text shows itself, so a gap is visible rather than blank.
  function t(key, params) {
    const template = strings[text.lang][key] ?? key;
    return template.replace(/\{(\w+)\}/g, (whole, name) =>
      (params && params[name] !== undefined ? String(params[name] ?? '–') : whole));
  }

  function quoteList(names) {
    const [open, close] = QUOTES[text.lang];
    return names.map((name) => open + name + close).join(', ');
  }

  // A Hinweis from MSK.anmeldungen.read, or `{ kind: 'noRegistration' }`.
  function hint(h) {
    const params = { ...h.params };
    if (Array.isArray(params.names)) params.names = quoteList(params.names);
    const key = h.kind === 'badYear' && !params.value ? 'badYearMissing' : h.kind;
    return t(`hint.${key}`, params);
  }

  // The Anmeldung a Hinweis came from: club, time of sending, file and line. '' for a Hinweis
  // about the whole Startliste.
  function hintSource(h) {
    const parts = [];
    if (h.club) parts.push(h.club);
    const m = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})/.exec(h.stamp || '');
    if (m) parts.push(dateTime(new Date(m[1], m[2] - 1, m[3], m[4], m[5])));
    // Club and time name an Anmeldung well enough; a pasted text shows no line numbers.
    if (!parts.length && h.line !== null && h.line !== undefined) {
      parts.push(t('anmeldung.line', { source: h.source || t('anmeldung.pasted'),
        line: h.line }));
    }
    return parts.join(' · ');
  }

  // An Offener Punkt from MSK.checks.openItems.
  function openItem(item) {
    const params = { ...item.params, count: item.ids.length };
    if (Array.isArray(params.names)) params.names = quoteList(params.names);
    return t(`item.${item.kind}`, params);
  }

  function parseError(reason) {
    return t(`parse.${reason}`);
  }

  function dateTime(date) {
    const pad = (n) => String(n).padStart(2, '0');
    const time = `${pad(date.getHours())}:${pad(date.getMinutes())}`;
    if (text.lang === 'de') {
      return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}, ${time}`;
    }
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${time}`;
  }

  // Always German, whatever the browser language: the team asked for it. The English texts stay
  // so English can be offered again later.
  const text = { lang: 'de', t, hint, hintSource, openItem, parseError, dateTime, strings };
  MSK.text = text;
})(window.MSK);
