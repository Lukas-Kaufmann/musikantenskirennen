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

    'storage.writeFailed': 'Dieser Browser bewahrt die Renndaten nicht auf. Deshalb nach jeder '
      + 'Änderung die Renndatei speichern, sonst sind die Daten beim Schließen der Seite weg.',
    'storage.unreadable': 'Die Renndaten in diesem Browser lassen sich nicht mehr lesen. Bitte '
      + 'die zuletzt gespeicherte Renndatei öffnen und danach nach jeder Änderung speichern.',

    'probelauf.button': 'Probelauf',
    'probelauf.banner': 'Probelauf – Beispieldaten, nichts davon wird in diesem Browser '
      + 'gespeichert. Die echten Renndaten bleiben unverändert.',
    'probelauf.end': 'Probelauf beenden',

    'message.close': 'Schließen',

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
    'step2.intro': 'Die Starterliste für den Start und das Zielblatt für die Zeitnehmung drucken. '
      + 'Die Startliste gibt es auch als Excel-Datei für das alte Excel-Werkzeug.',
    'step3.title': 'Renndaten',
    'step3.when': 'Vor dem Rennen für Korrekturen, am Renntag für die Zeiten',
    'step3.needs': 'Die Startliste, am Renntag das ausgefüllte Zielblatt',
    'step3.intro': 'Die Laufzeiten vom Zielblatt eintragen und NAS (nicht am Start), NIZ (nicht '
      + 'im Ziel) oder DIS (disqualifiziert) markieren. Hier werden auch Läufer nachgetragen und '
      + 'korrigiert.',
    'step4.title': 'Prüfen',
    'step4.when': 'Am Renntag, wenn alle Zeiten eingetragen sind',
    'step4.needs': 'Die Renndaten aus Schritt 3',
    'step4.intro': 'Die Offenen Punkte zeigen, was vor den Ergebnissen noch zu klären ist. Die '
      + 'Kontrollliste hilft, die eingetragenen Zeiten mit dem Zielblatt zu vergleichen.',
    'step5.title': 'Ergebnisse',
    'step5.when': 'Am Renntag, vor der Siegerehrung',
    'step5.needs': 'Die geprüften Renndaten aus Schritt 4',
    'step5.intro': 'Die Ergebnisse werden aus den Renndaten berechnet: Kategorien, Kapellmeister, '
      + 'Obmänner, Fähnriche und Mannschaften. Vor dem Drucken die Renndatei speichern.',

    'step1.race': 'Das Rennen',
    'step1.raceNote': 'Diese Angaben stehen so oben auf jedem Ausdruck. Nötig ist nur das Datum.',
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
    'step2.starterlisteNote': 'Startnummer, Name, Verein und Jahrgang, nach Kategorien. Für den '
      + 'Start und für die Vereine: Zum Verschicken im Druckfenster „Als PDF speichern“ wählen.',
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

    'item.noTime': 'Nr. {number} {name}: keine Laufzeit und weder NAS, NIZ noch DIS.',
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

    'storage.writeFailed': 'This browser does not keep the race data. Save the race file after '
      + 'every change, or the data is gone when the page is closed.',
    'storage.unreadable': 'The race data in this browser can no longer be read. Please open the '
      + 'race file saved last, then save after every change.',

    'probelauf.button': 'Trial run',
    'probelauf.banner': 'Trial run – sample data, none of it is kept in this browser. The real '
      + 'race data stays unchanged.',
    'probelauf.end': 'End trial run',

    'message.close': 'Close',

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
    'step2.intro': 'Print the Starterliste for the start and the Zielblatt for the timekeepers. '
      + 'The start list is also available as an Excel file for the old Excel tool.',
    'step3.title': 'Race data',
    'step3.when': 'Before the race for corrections, on race day for the times',
    'step3.needs': 'The start list; on race day, the filled-in Zielblatt',
    'step3.intro': 'Enter the run times from the Zielblatt and mark NAS (did not start), NIZ (did '
      + 'not finish) or DIS (disqualified). Racers are also added and corrected here.',
    'step4.title': 'Check',
    'step4.when': 'On race day, once all times are entered',
    'step4.needs': 'The race data from step 3',
    'step4.intro': 'The open items show what still needs a decision before the results. The '
      + 'Kontrollliste helps to compare the entered times with the Zielblatt.',
    'step5.title': 'Results',
    'step5.when': 'On race day, before the prize-giving',
    'step5.needs': 'The checked race data from step 4',
    'step5.intro': 'The results are computed from the race data: categories, Kapellmeister, '
      + 'Obmänner, Fähnriche and teams. Save the race file before printing.',

    'step1.race': 'The race',
    'step1.raceNote': 'These details head every printout as they are written here. Only the date '
      + 'is required.',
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
    'step2.starterlisteNote': 'Start number, name, club and year of birth, by category. For the '
      + 'start and for the clubs: to send it, choose “Save as PDF” in the print window.',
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

    'item.noTime': 'No. {number} {name}: no run time and no NAS, NIZ or DIS.',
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

  // The browser's first language only: the page is German or English, nothing in between.
  function chooseLanguage(languageString) {
    return /^de(?![a-z])/i.test(languageString || '') ? 'de' : 'en';
  }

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
    if (h.line !== null && h.line !== undefined) {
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

  const browserLanguage = typeof navigator === 'undefined' ? '' : navigator.language;
  const text = { lang: chooseLanguage(browserLanguage), t, hint, hintSource, openItem, parseError,
    dateTime, chooseLanguage, strings };
  MSK.text = text;
})(window.MSK);
