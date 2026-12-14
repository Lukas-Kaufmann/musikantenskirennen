import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

import { load, root } from './load.mjs';

const MSK = load();
// Objects from the page's realm fail strict deep equality against literals from this one.
const plain = (value) => structuredClone(value);
const read = (sources) => plain(MSK.anmeldungen.read(sources));

const dataDir = join(root, 'tools', 'testdata');
const expected = JSON.parse(readFileSync(join(dataDir, 'startliste-expected.json'), 'utf8'));
const samples = readdirSync(join(dataDir, 'anmeldungen'))
  .filter((name) => name.endsWith('.txt'))
  .sort()
  .map((name) => ({ name, text: readFileSync(join(dataDir, 'anmeldungen', name), 'utf8') }));
const sample = (prefix) => samples.find((s) => s.name.startsWith(prefix));

// The words the former tools/startliste.py printed for each Hinweis, so the kind and its
// parameters can be held against the messages in the fixture.
const repr = (s) => (s === null ? 'None' : `'${s}'`);
const at = (places) => places.map((p) => `${p.source}:${p.line}`).join(', ');
const MESSAGES = {
  noClub: () => 'Anmeldung ohne Musikverein',
  noStamp: (p) => `${repr(p.club)} ohne Datum/Uhrzeit: kommt nach den Anmeldungen mit`,
  slotWithoutName: (p) => `Teilnehmer ohne Name, aber mit Jahrgang ${p.year}: ignoriert`,
  badYear: (p) => `${p.name}: Jahrgang fehlt oder ungültig (${repr(p.value)})`,
  unknownClass: (p) => `${p.name}: Klasse nicht erkannt (Geschlecht ${repr(p.sex)}, `
    + `Klasse ${repr(p.klasse)}): nicht in der Startliste`,
  officialNotRacer: (p) => `${p.role} ${repr(p.name)} steht nicht unter den Teilnehmern: `
    + 'Funktion nicht vergeben',
  officialYearMismatch: (p) => `${p.role} ${repr(p.name)}: Jahrgang ${p.year}, `
    + `als Teilnehmer ${p.racerYear}`,
  clubTwice: (p) => `Verein ${repr(p.club)} hat ${p.count} Anmeldungen (${at(p.places)}): `
    + 'gelten als eine Mannschaft. Doppelt angemeldet, oder braucht die zweite Gruppe einen '
    + 'eigenen Namen?',
  teamTooSmall: (p) => `Verein ${repr(p.club)}: nur ${p.count} Teilnehmer, die Mannschaftswertung `
    + 'braucht 5',
  similarClubs: (p) => `Ähnliche Vereinsnamen: ${p.names.map(repr).join(', ')}. `
    + 'Eine Mannschaft oder getrennte?',
  duplicateRacer: (p) => `${p.name} (${p.year ?? 'None'}) ist ${p.count}× angemeldet: `
    + at(p.places),
  blockFull: (p) => `${p.category}: ${p.count} Läufer, das alte Excel-Werkzeug hat Platz für `
    + `${p.capacity}. Die folgenden Blöcke sind nach unten verschoben.`,
};
const message = (hint) => MESSAGES[hint.kind](hint.params);

// One registration e-mail in the website form's layout. A racer is [name, year, sex, class].
function mail({ club = 'MV Probe', stamp = '2026-12-01 10:00:00', racers = [] }) {
  const lines = ['Hallo, du hast eine Nachricht erhalten:', '', ` Musikverein: ${club}`, ''];
  racers.forEach(([name, year, sex, klasse], i) => {
    lines.push(`Teilnehmer ${i + 1}: ${name}`, '', `Jahrgang: ${year}`, '',
      `Geschlecht: ${sex}`, '', `Klasse: ${klasse}`, '');
  });
  lines.push(`Nutzer hat die Datenschutzerklärung akzeptiert. Datum/Uhrzeit: ${stamp} CET`);
  return lines.join('\n') + '\n';
}
const five = (prefix = 'Fahrer') => Array.from({ length: 5 },
  (_, i) => [`${prefix} ${'ABCDE'[i]}`, 1980 + i, 'männlich', 'Schi Alpin']);

test('all sample e-mails give 17 Anmeldungen, 108 racers and 12 Hinweise', () => {
  const result = read(samples);
  assert.equal(result.error, null);
  assert.equal(result.registrations.length, 17);
  assert.equal(result.registrations.length, expected.registrations);
  assert.equal(result.racers.length, 108);
  assert.equal(result.hints.length, 12);
});

test('every racer matches the script in number, name, club, Jahrgang, category and roles', () => {
  assert.deepStrictEqual(read(samples).racers, expected.racers);
});

test('the Hinweise match the script in order, source, line and wording', () => {
  const { hints } = read(samples);
  assert.deepStrictEqual(
    hints.map((h) => ({ source: h.source, line: h.line, message: message(h) })),
    expected.hints,
  );
});

test('the free start numbers per category match the script', () => {
  assert.deepStrictEqual(read(samples).free, expected.free);
});

test('each Hinweis names the Anmeldung it belongs to, if any', () => {
  const { hints } = read(samples);
  const of = (kind) => hints.filter((h) => h.kind === kind).map((h) => [h.club, h.stamp]);
  assert.deepStrictEqual(of('noStamp'), [['MV Waldegg', null]]);
  assert.deepStrictEqual(of('badYear'), [
    ['MV Alpenrose Hochegg', '2026-12-08 12:44:00'],
    ['MV Alpenrose Hochegg', '2026-12-08 12:44:00'],
  ]);
  assert.deepStrictEqual(of('clubTwice'), [['Musikverein Talbach', '2026-12-14 08:12:55']]);
  assert.deepStrictEqual(of('similarClubs'), [[null, null]]);
  assert.deepStrictEqual(of('duplicateRacer')[0], ['Musikverein Talbach', '2026-12-14 08:12:55']);
});

test('the text of all sample files pasted at once gives the same Startliste', () => {
  const files = read(samples);
  const pasted = read([{ name: '', text: samples.map((s) => s.text).join('') }]);
  assert.deepStrictEqual(pasted.racers, files.racers);
  assert.deepStrictEqual(pasted.free, files.free);
  assert.deepStrictEqual(pasted.hints.map((h) => h.kind), files.hints.map((h) => h.kind));
  assert.ok(pasted.hints.every((h) => h.source === ''));
});

test('one racer can be Obmann and Kapellmeister at once', () => {
  const { racers } = read([sample('03-')]);
  assert.deepStrictEqual(racers.find((r) => r.name === 'Franz Greber').roles,
    ['Kapellmeister', 'Obmann']);
});

test('a Kapellmeister written surname first is still matched to the racer', () => {
  const { racers, hints } = read([sample('04-')]);
  assert.deepStrictEqual(racers.find((r) => r.name === 'Raphael Natter').roles, ['Kapellmeister']);
  assert.deepStrictEqual(hints.map((h) => h.kind), ['officialYearMismatch']);
  assert.deepStrictEqual(hints[0].params,
    { role: 'Fähnrich', name: 'Simon Greber', year: '1967', racerYear: 1977 });
});

test('an empty or two-digit Jahrgang gives a Hinweis and keeps the racer without a year', () => {
  const { racers, hints } = read([sample('07-')]);
  const bad = hints.filter((h) => h.kind === 'badYear');
  assert.deepStrictEqual(bad.map((h) => [h.params, h.line]), [
    [{ name: 'Josef Simma', value: '' }, 27],
    [{ name: 'Franz Flatz', value: '85' }, 51],
  ]);
  for (const name of ['Josef Simma', 'Franz Flatz']) {
    assert.equal(racers.find((r) => r.name === name).year, null);
  }
  assert.equal(racers.length, 8);
});

test('an empty form slot is skipped without a Hinweis', () => {
  const { registrations, racers, hints } = read([sample('09-')]);
  assert.equal(registrations[0].count, 7);
  assert.equal(racers.length, 7);
  assert.deepStrictEqual(hints, []);
});

test('a forwarded, quoted mail is read and a mail without date comes last', () => {
  const { registrations, hints } = read([sample('14-')]);
  const name = sample('14-').name;
  assert.deepStrictEqual(registrations, [
    { club: 'MV Seeblick', stamp: '2027-01-04 10:12:33', source: name, line: 10, count: 6 },
    { club: 'MV Hinterberg 3', stamp: '2027-01-07 22:01:16', source: name, line: 105, count: 5 },
    { club: 'MV Waldegg', stamp: null, source: name, line: 200, count: 5 },
  ]);
  assert.deepStrictEqual(hints[0], {
    kind: 'noStamp', params: { club: 'MV Waldegg' }, source: name, line: 200,
    club: 'MV Waldegg', stamp: null,
  });
});

test('Windows line endings read the same as Unix ones', () => {
  const crlf = sample('15-');
  assert.match(crlf.text, /\r\n/);
  const unix = { name: crlf.name, text: crlf.text.replace(/\r\n/g, '\n') };
  const result = read([crlf]);
  assert.deepStrictEqual(result, read([unix]));
  assert.equal(result.racers.length, 8);
});

test('text without a "Musikverein:" line is an error, not an empty Startliste', () => {
  const empty = { registrations: [], racers: [], free: {}, hints: [], error: 'noRegistration' };
  assert.deepStrictEqual(read([{ name: 'x.txt', text: 'Hallo\n\nTeilnehmer 1: Anna Probe\n' }]),
    empty);
  assert.deepStrictEqual(read([]), empty);
});

test('club names differing only in "ß" and "ss" count as similar', () => {
  const { hints } = read([
    { name: '', text: mail({ club: 'MV Straße', racers: five('Eins') }) },
    { name: '', text: mail({ club: 'mv strasse', racers: five('Zwei') }) },
  ]);
  assert.deepStrictEqual(hints.map((h) => [h.kind, h.params]),
    [['similarClubs', { names: ['MV Straße', 'mv strasse'] }]]);
});

test('similar club names are listed in code point order, as Python sorts them', () => {
  // UTF-16 order would put the emoji, stored as a surrogate pair, before the full-width "!".
  const { hints } = read([
    { name: '', text: mail({ club: 'MV Probe \u{1F3BA}', racers: five('Eins') }) },
    { name: '', text: mail({ club: 'MV Probe \uff01', racers: five('Zwei') }) },
  ]);
  assert.deepStrictEqual(hints[0].params.names, ['MV Probe \uff01', 'MV Probe \u{1F3BA}']);
});

test('more racers than the old tool has rows for gives a Hinweis', () => {
  const ladies = (n) => Array.from({ length: n },
    (_, i) => [`Läuferin ${i + 1}`, 1990, 'weiblich', 'Schi Alpin']);
  const full = read([{ name: '', text: mail({ racers: ladies(150) }) }]);
  assert.deepStrictEqual(full.hints.map((h) => [h.kind, h.params, h.club, h.stamp]), [
    ['blockFull', { category: 'Damen Alpin', count: 150, capacity: 149 }, null, null],
  ]);
  assert.equal(full.racers.at(-1).number, 150);
  assert.deepStrictEqual(full.free['Damen Alpin'], [151, 160]);
  assert.deepStrictEqual(read([{ name: '', text: mail({ racers: ladies(149) }) }]).hints, []);
});

test('a byte order mark at the start of a source is ignored', () => {
  const text = mail({ club: 'MV Probe', racers: five() }).replace(/^[^\n]*\n\n/, '');
  const { registrations } = read([{ name: 'bom.txt', text: '\ufeff' + text }]);
  assert.deepStrictEqual(registrations,
    [{ club: 'MV Probe', stamp: '2026-12-01 10:00:00', source: 'bom.txt', line: 1, count: 5 }]);
});

test('an unknown class, a nameless slot with a year, a missing club and a small team', () => {
  const text = mail({
    club: '',
    racers: [
      ['Anna Probe', 1990, 'weiblich', 'Langlauf'],
      ['', 1991, 'männlich', 'Schi Alpin'],
      ['Ben Probe', 1992, 'MÄNNLICH', 'SNOWBOARD'],
    ],
  });
  const { racers, hints } = read([{ name: 'a.txt', text }]);
  assert.deepStrictEqual(hints.map((h) => [h.kind, h.params, h.line]), [
    ['noClub', {}, 3],
    ['unknownClass', { name: 'Anna Probe', sex: 'weiblich', klasse: 'Langlauf' }, 5],
    ['slotWithoutName', { year: '1991' }, 13],
    ['teamTooSmall', { club: '', count: 1 }, 3],
  ]);
  assert.deepStrictEqual(racers.map((r) => [r.name, r.category]),
    [['Ben Probe', 'Herren Snowboard']]);
});

test('a racer without Geschlecht or Klasse lines is reported with None', () => {
  const text = ' Musikverein: MV Probe\nTeilnehmer 1: Anna Probe\nJahrgang: 1990\n';
  const { hints } = read([{ name: '', text }]);
  assert.equal(message(hints.find((h) => h.kind === 'unknownClass')),
    "Anna Probe: Klasse nicht erkannt (Geschlecht None, Klasse None): nicht in der Startliste");
});

test('Anmeldungen with the same date keep their input order', () => {
  const { registrations } = read([
    { name: '', text: mail({ club: 'MV Zwei', stamp: '2026-12-02 10:00:00', racers: five() }) },
    { name: '', text: mail({ club: 'MV Beta', stamp: '2026-12-01 10:00:00', racers: five() }) },
    { name: '', text: mail({ club: 'MV Alpha', stamp: '2026-12-01 10:00:00', racers: five() }) },
  ]);
  assert.deepStrictEqual(registrations.map((r) => r.club), ['MV Beta', 'MV Alpha', 'MV Zwei']);
});

test('teams take turns within a category, in registration order', () => {
  const { racers } = read([
    { name: '', text: mail({ club: 'MV A', racers: five('A') }) },
    { name: '', text: mail({ club: 'MV B', racers: five('B').slice(0, 2) }) },
  ]);
  assert.deepStrictEqual(racers.map((r) => [r.number, r.name]), [
    [31, 'A A'], [32, 'B A'], [33, 'A B'], [34, 'B B'], [35, 'A C'], [36, 'A D'], [37, 'A E'],
  ]);
});

test('names and values split on Unicode whitespace and lines break as in Python', () => {
  const text = ' Musikverein:\u00a0MV\u2007Probe \u2028'
    + 'Teilnehmer 1: Anna\u00a0\u00a0Probe\x1cJahrgang: 1990\x85Geschlecht: w\u2029Klasse: alpin\v'
    + 'Kapellmeister: probe ANNA\f';
  const { registrations, racers } = read([{ name: '', text }]);
  assert.deepStrictEqual(registrations.map((r) => [r.club, r.line]), [['MV Probe', 1]]);
  assert.deepStrictEqual(racers.map((r) => [r.name, r.year, r.category, r.roles]),
    [['Anna Probe', 1990, 'Damen Alpin', ['Kapellmeister']]]);
});

test('nameKey ignores order, case and spacing; casefold folds "ß" like Python', () => {
  const { nameKey, casefold } = MSK.anmeldungen;
  assert.equal(nameKey('Natter  Raphael'), nameKey('raphael NATTER'));
  assert.notEqual(nameKey('Raphael Natter'), nameKey('Raphael Natter-Moll'));
  assert.equal(casefold('Straße STRASSE ẞ'), 'strasse strasse ss');
  assert.equal(casefold('ΟΔΟΣ'), 'οδοσ');
});

test('the block table follows the old tool', () => {
  const { CATEGORIES, BLOCKS, ROLES, HEADER, LATE_ENTRIES } = MSK.anmeldungen;
  assert.deepStrictEqual(plain(CATEGORIES),
    ['Damen Alpin', 'Damen Snowboard', 'Herren Snowboard', 'Herren Alpin']);
  assert.deepStrictEqual(plain(BLOCKS), [
    { category: 'Damen Alpin', title: 7, first: 10, last: 158 },
    { category: 'Damen Snowboard', title: 159, first: 162, last: 211 },
    { category: 'Herren Snowboard', title: 213, first: 216, last: 255 },
    { category: 'Herren Alpin', title: 258, first: 260, last: 523 },
  ]);
  assert.deepStrictEqual(plain(ROLES), ['Kapellmeister', 'Obmann', 'Fähnrich']);
  assert.equal(HEADER.length, 14);
  assert.equal(LATE_ENTRIES, 10);
});
