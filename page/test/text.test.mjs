import assert from 'node:assert/strict';
import { test } from 'node:test';

import { load } from './load.mjs';

const german = load({ language: 'de-AT' }).text;
const english = load({ language: 'en-US' }).text;

// One example of every Hinweis from the Startliste, with the parameters it comes with.
const HINTS = [
  { kind: 'noClub', params: {} },
  { kind: 'noStamp', params: { club: 'MV Waldegg' } },
  { kind: 'slotWithoutName', params: { year: '1990' } },
  { kind: 'badYear', params: { name: 'Franz Flatz', value: '85' } },
  { kind: 'badYear', params: { name: 'Josef Simma', value: '' } },
  { kind: 'unknownClass', params: { name: 'Eva Muster', sex: 'divers', klasse: 'Langlauf' } },
  { kind: 'unknownClass', params: { name: 'Eva Muster', sex: null, klasse: null } },
  { kind: 'officialNotRacer', params: { role: 'Kapellmeister', name: 'Gebhard Nichtfahrer' } },
  { kind: 'officialYearMismatch',
    params: { role: 'Fähnrich', name: 'Simon Greber', year: '1967', racerYear: 1977 } },
  { kind: 'clubTwice', params: { club: 'Musikverein Talbach', count: 2,
    places: [{ source: 'a.txt', line: 5 }, { source: 'b.txt', line: 5 }] } },
  { kind: 'teamTooSmall', params: { club: 'MV Klein', count: 3 } },
  { kind: 'similarClubs', params: { names: ['MV Sonnenhalde', 'MV-Sonnenhalde'] } },
  { kind: 'duplicateRacer', params: { name: 'Noah Nenning', year: 1998, count: 2,
    places: [{ source: 'a.txt', line: 27 }, { source: 'b.txt', line: 27 }] } },
  { kind: 'blockFull', params: { category: 'Damen Snowboard', count: 51, capacity: 50 } },
  { kind: 'noRegistration', params: {} },
];

const OPEN_ITEMS = [
  { kind: 'noTime', ids: ['r47'], params: { number: 47, name: 'Max Muster' } },
  { kind: 'zeroTime', ids: ['r9'], params: { number: 9, name: 'Paul Null' } },
  { kind: 'noYear', ids: ['r12'], params: { number: 12, name: 'Eva Muster' } },
  { kind: 'similarClubs', ids: ['r1', 'r2'], params: { names: ['MV Bizau', 'MV-Bizau'] } },
  { kind: 'duplicateNumber', ids: ['r3', 'r9'], params: { number: 3 } },
];

const PARSE_ERRORS = ['notJson', 'notRenndatei', 'newerVersion'];

// A text is real when it is not empty, not a bare key and has every placeholder filled.
function assertText(text, label) {
  assert.equal(typeof text, 'string', label);
  assert.ok(text.trim().length > 10, `${label}: ${text}`);
  assert.doesNotMatch(text, /^(hint|item|parse)\./, label);
  assert.doesNotMatch(text, /[{}]|undefined|null|NaN/, `${label}: ${text}`);
}

test('German and English have the same text keys, none of them empty', () => {
  const { de, en } = german.strings;
  assert.deepStrictEqual(Object.keys(en).sort(), Object.keys(de).sort());
  for (const table of [de, en]) {
    for (const [key, text] of Object.entries(table)) assert.ok(text.trim(), key);
  }
});

test('every Hinweis of the Startliste has a text in both languages', () => {
  for (const text of [german, english]) {
    for (const h of HINTS) assertText(text.hint(h), `${text.lang} ${h.kind}`);
  }
});

test('every Offener Punkt has a text in both languages', () => {
  for (const text of [german, english]) {
    for (const item of OPEN_ITEMS) assertText(text.openItem(item), `${text.lang} ${item.kind}`);
  }
});

test('every reason a file is not a Renndatei has a text in both languages', () => {
  for (const text of [german, english]) {
    for (const reason of PARSE_ERRORS) {
      assertText(text.parseError(reason), `${text.lang} ${reason}`);
    }
  }
});

test('the two languages say different things', () => {
  assert.notEqual(german.t('app.title'), english.t('app.title'));
  assert.notEqual(german.hint(HINTS[1]), english.hint(HINTS[1]));
});

test('a browser language starting with de selects German, anything else English', () => {
  const { chooseLanguage } = german;
  assert.equal(chooseLanguage('de-AT'), 'de');
  assert.equal(chooseLanguage('de'), 'de');
  assert.equal(chooseLanguage('de-CH'), 'de');
  assert.equal(chooseLanguage('en-US'), 'en');
  assert.equal(chooseLanguage('fr'), 'en');
  assert.equal(chooseLanguage(''), 'en');
  assert.equal(chooseLanguage(undefined), 'en');
});

test('the page language follows the first browser language only', () => {
  assert.equal(german.lang, 'de');
  assert.equal(english.lang, 'en');
  const englishFirst = load({ globals: { navigator: { language: 'en-US',
    languages: ['en-US', 'de-AT'] } } }).text;
  assert.equal(englishFirst.lang, 'en');
  assert.equal(englishFirst.t('save.button'), english.t('save.button'));
  assert.equal(load({ language: '' }).text.lang, 'en');
});

test('parameters are filled into the text', () => {
  assert.equal(german.t('save.done', { name: 'Renndatei.json' }),
    'Gespeichert in „Renndatei.json“.');
  assert.match(english.t('save.doneDownload', { name: 'Renndatei.json' }),
    /Renndatei\.json.*Downloads/);
  const mismatch = german.hint(HINTS[8]);
  for (const part of ['Fähnrich', 'Simon Greber', '1967', '1977']) {
    assert.ok(mismatch.includes(part), mismatch);
  }
  assert.match(german.hint(HINTS[11]), /„MV Sonnenhalde“, „MV-Sonnenhalde“/);
  assert.match(german.openItem(OPEN_ITEMS.find((i) => i.kind === 'duplicateNumber')),
    /Startnummer 3 .*2/);
});

test('dates show the way the page language writes them', () => {
  const when = new Date(2027, 0, 23, 14, 5);
  assert.equal(german.dateTime(when), '23.01.2027, 14:05');
  assert.equal(english.dateTime(when), '2027-01-23 14:05');
});

test('a Hinweis names its Anmeldung: club, time, file and line', () => {
  const h = { kind: 'officialNotRacer', params: { role: 'Kapellmeister', name: 'Stefan Böhler' },
    source: '02-mv-hinterberg-2.txt', line: 81, club: 'MV Hinterberg 2',
    stamp: '2026-12-01 19:10:05' };
  assert.equal(german.hintSource(h),
    'MV Hinterberg 2 · 01.12.2026, 19:10 · 02-mv-hinterberg-2.txt, Zeile 81');
  assert.equal(english.hintSource(h),
    'MV Hinterberg 2 · 2026-12-01 19:10 · 02-mv-hinterberg-2.txt, line 81');
  assert.equal(german.hintSource({ ...h, source: '', stamp: null }),
    'MV Hinterberg 2 · eingefügter Text, Zeile 81');
  assert.equal(german.hintSource({ kind: 'noClub', params: {}, source: '', line: 3, club: '',
    stamp: null }), 'eingefügter Text, Zeile 3');
});

test('a Hinweis about the whole Startliste names no Anmeldung', () => {
  assert.equal(german.hintSource({ kind: 'similarClubs', params: { names: ['A', 'B'] },
    source: '', line: null, club: null, stamp: null }), '');
});
