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
  const text = { lang: chooseLanguage(browserLanguage), t, hint, openItem, parseError, dateTime,
    chooseLanguage, strings };
  MSK.text = text;
})(window.MSK);
