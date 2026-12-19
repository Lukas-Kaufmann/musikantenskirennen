import assert from 'node:assert/strict';
import { test } from 'node:test';

import { load } from './load.mjs';

const MSK = load();
const { print } = MSK;

// Race date 2026: cutoff year 1996.
function raceOf(racers, fields = {}) {
  return { probelauf: false, header: { name: 'Musikantenskirennen 2026', date: '2026-01-24',
    place: 'Schoppernau', start: '10:00', judges: '', ...fields }, racers };
}

function racer(number, fields = {}) {
  return { id: `r${number}`, number, name: `Fahrer ${number}`, club: 'MV Probe', year: 1980,
    category: 'Herren Alpin', roles: [], time: 6000 + number, status: null, ...fields };
}

// Every list a race can print: all four categories, every role, a NAS, a ranked team (MV Probe)
// and an unranked one (MV Au).
function fullRace() {
  return raceOf([
    racer(1, { category: 'Damen Alpin', roles: ['Kapellmeister'], time: 5029, year: 1996 }),
    racer(2, { category: 'Damen Snowboard' }),
    racer(3, { category: 'Herren Snowboard', roles: ['Obmann'] }),
    racer(4, { roles: ['Fähnrich'] }),
    racer(5),
    racer(6, { time: null, status: 'NAS' }),
    racer(7, { club: 'MV Au' }),
  ]);
}

const strip = (html) => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const sections = (html) => [...html.matchAll(/<section\b[\s\S]*?<\/section>/g)].map((m) => m[0]);
// The Starterliste has no list title, like the old tool's.
const titleOf = (section) => strip(/<div class="title">([\s\S]*?)<\/div>/.exec(section)?.[1] ?? '');
const titles = (html) => sections(html).map(titleOf);
const headOf = (section) => /<thead>([\s\S]*?)<\/thead>/.exec(section)[1];
// The race header above the lists: name, date, place, title and the smaller lines.
const kopfOf = (section) => strip(/<div class="kopf">([\s\S]*?)<\/div><table/.exec(section)[1]);
const columnsOf = (section) => [...headOf(section)
  .matchAll(/<th(?! colspan)[^>]*>([\s\S]*?)<\/th>/g)]
  .map((m) => strip(m[1]));
const section = (html, title) => sections(html).find((s) => titleOf(s) === title);

// The text of every body cell, row by row.
function bodyRows(section) {
  return [...section.matchAll(/<tbody\b[^>]*>([\s\S]*?)<\/tbody>/g)]
    .flatMap((body) => [...body[1].matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)])
    .map((row) => [...row[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/g)].map((c) => strip(c[1])));
}

test('every printout is one root element', () => {
  const race = fullRace();
  for (const name of ['starterliste', 'zielblatt', 'kontrollliste', 'ergebnisse']) {
    const html = print[name](race);
    assert.match(html, /^<div class="printout [a-z]+">[\s\S]*<\/div>$/, name);
  }
});

// The Starterliste's categories: name, column labels and body rows of each.
function groups(html) {
  return [...html.matchAll(/<table\b[^>]*>[\s\S]*?<\/table>/g)].map(([table]) => ({
    category: strip(/<tr class="group"><th[^>]*>([\s\S]*?)<\/th>/.exec(table)?.[1] ?? ''),
    columns: columnsOf(table),
    rows: bodyRows(table),
  }));
}

test('the Starterliste lists every category like the old tool, St.Nr ascending', () => {
  const html = print.starterliste(raceOf([
    racer(12, { category: 'Herren Alpin', name: 'Hans Huber', club: 'MV Au', year: 1975 }),
    racer(3, { category: 'Damen Alpin' }),
    racer(1, { category: 'Damen Alpin', name: 'Eva Muster', club: 'MV Bizau', year: null }),
    racer(8, { category: 'Damen Snowboard' }),
    racer(10, { category: 'Herren Alpin' }),
  ]));
  const columns = ['St.Nr.', 'Name', 'Verein', 'Jhg', 'NAS', 'NIZ', 'DIS', 'Laufzeit'];
  assert.deepStrictEqual(groups(html), [
    { category: 'Damen Alpin', columns, rows: [
      ['1', 'Eva Muster', 'MV Bizau', '', '', '', '', ''],
      ['3', 'Fahrer 3', 'MV Probe', '1980', '', '', '', ''],
    ] },
    { category: 'Damen Snowboard', columns, rows: [
      ['8', 'Fahrer 8', 'MV Probe', '1980', '', '', '', ''],
    ] },
    { category: 'Herren Alpin', columns, rows: [
      ['10', 'Fahrer 10', 'MV Probe', '1980', '', '', '', ''],
      ['12', 'Hans Huber', 'MV Au', '1975', '', '', '', ''],
    ] },
  ]);
});

test('the Starterliste header has race name, date with weekday, place and start', () => {
  const head = (fields) => strip(/<div class="kopf">([\s\S]*?)<\/div><table>/
    .exec(print.starterliste(raceOf([racer(1)], fields)))[1]);
  assert.equal(head({ date: '2027-01-30', start: '10:30' }),
    'Musikantenskirennen 2026 Samstag, 30.01.2027 Schoppernau Start: 10:30');
  assert.equal(head({ start: 'Start: 9:30' }),
    'Musikantenskirennen 2026 Samstag, 24.01.2026 Schoppernau Start: 9:30');
  assert.equal(head({ name: '', date: '', place: '', start: '' }), 'Musikantenskirennen');
});

test('the Zielblatt lists every racer by St.Nr with empty time, NAS, NIZ and DIS cells', () => {
  const html = print.zielblatt(raceOf([
    racer(5, { category: 'Damen Alpin', time: 5000 }),
    racer(2, { status: 'NIZ' }),
    racer(9, { category: 'Herren Snowboard', time: null }),
  ], { date: '2027-01-30' }));
  assert.deepStrictEqual(groups(html), [{ category: 'Zielblatt',
    columns: ['St.Nr.', 'Name', 'Verein', 'Laufzeit', 'NAS', 'NIZ', 'DIS'], rows: [
      ['2', 'Fahrer 2', 'MV Probe', '', '', '', ''],
      ['5', 'Fahrer 5', 'MV Probe', '', '', '', ''],
      ['9', 'Fahrer 9', 'MV Probe', '', '', '', ''],
    ] }]);
  assert.equal(kopfOf(html),
    'Musikantenskirennen 2026 Samstag, 30.01.2027 Schoppernau Start: 10:00');
});

test('the Kontrollliste shows a time as mm:ss.00, a status as its letters, else nothing', () => {
  const html = print.kontrollliste(raceOf([
    racer(3, { time: null }),
    racer(1, { time: 5029 }),
    racer(2, { time: 6000, status: 'DIS' }),
    racer(4, { time: null, status: 'NAS' }),
  ]));
  assert.deepStrictEqual(groups(html), [{ category: 'Kontrollliste',
    columns: ['St.Nr.', 'Name', 'Verein', 'Laufzeit'], rows: [
      ['1', 'Fahrer 1', 'MV Probe', '00:50.29'],
      ['2', 'Fahrer 2', 'MV Probe', 'DIS'],
      ['3', 'Fahrer 3', 'MV Probe', ''],
      ['4', 'Fahrer 4', 'MV Probe', 'NAS'],
    ] }]);
});

test('a results header has the list title, the Kampfrichter, best time and cutoff year', () => {
  const html = print.ergebnisse(raceOf([racer(1, { time: 5029 })], { place: '',
    judges: 'A. Muster' }));
  assert.equal(kopfOf(sections(html)[0]), 'Musikantenskirennen 2026 Samstag, 24.01.2026 '
    + 'Ergebnisliste: Einzelwertung Kampfrichter: A. Muster '
    + 'Bestzeit: 00:50.29 (St.Nr 1) · Stichjahrgang: 1996');
  const typed = print.ergebnisse(raceOf([racer(1)], { judges: 'Kampfrichter: A. Muster' }));
  assert.match(kopfOf(sections(typed)[0]), / Kampfrichter: A\. Muster /);
});

test('every Ergebnisse list header shows the best time with its St.Nr and the cutoff year', () => {
  const race = fullRace();
  race.racers.push(racer(47, { time: null }));
  const html = print.ergebnisse(race);
  assert.equal(sections(html).length, 4);
  for (const s of sections(html)) {
    const head = kopfOf(s);
    assert.match(head, /Musikantenskirennen 2026/, titleOf(s));
    assert.match(head, /Bestzeit: 00:50\.29 \(St\.Nr 1\)/, titleOf(s));
    assert.match(head, /Stichjahrgang: 1996/, titleOf(s));
  }

  const bare = print.ergebnisse(raceOf([racer(1, { time: null, status: 'NAS' })], { date: '' }));
  assert.match(bare, /Bestzeit: –/);
  assert.match(bare, /Stichjahrgang: –/);
});

test('the Ergebnisse follow the old tool’s lists and order, each list on its own pages', () => {
  const race = fullRace();
  race.racers.push(racer(47, { time: null }));
  const html = print.ergebnisse(race);
  assert.deepStrictEqual(titles(html), ['Ergebnisliste: Einzelwertung',
    'Ergebnisliste: Wertung nach Laufzeit', 'Ergebnisliste: Mannschaft', 'Offene Punkte']);
  assert.deepStrictEqual(groups(section(html, 'Ergebnisliste: Einzelwertung'))
    .map((g) => g.category), ['Damen Alpin', 'Damen Snowboard', 'Herren Snowboard',
    'Herren Alpin', 'Kapellmeister', 'Obmann', 'Fähnrich',
    'Nicht am Start, nicht im Ziel, disqualifiziert']);
});

test('the Ergebnisse leave out empty categories and roles', () => {
  const html = print.ergebnisse(raceOf([racer(1), racer(2)]));
  assert.deepStrictEqual(titles(html), ['Ergebnisliste: Einzelwertung',
    'Ergebnisliste: Wertung nach Laufzeit', 'Ergebnisliste: Mannschaft']);
  assert.deepStrictEqual(groups(section(html, 'Ergebnisliste: Einzelwertung'))
    .map((g) => g.category), ['Herren Alpin']);
});

test('a category or role row holds rank, racer, run time, age points, bonus and total', () => {
  const html = print.ergebnisse(raceOf([
    racer(1, { time: 5029, year: 1996 }),
    racer(2, { time: 6000, year: 1983, name: 'Hans Huber', club: 'MV Au',
      roles: ['Obmann'] }),
  ]));
  const columns = ['Rang', 'St.Nr.', 'Name', 'Verein', 'Jhg', 'Laufzeit', 'AP', 'Bonus',
    'Gesamtzeit'];
  assert.deepStrictEqual(groups(section(html, 'Ergebnisliste: Einzelwertung')), [
    { category: 'Herren Alpin', columns, rows: [
      ['1', '1', 'Fahrer 1', 'MV Probe', '1996', '00:50.29', '', '', '00:50.29'],
      ['2', '2', 'Hans Huber', 'MV Au', '1983', '01:00.00', '13', '00:03.27', '00:56.73'],
    ] },
    { category: 'Obmann', columns, rows: [
      ['1', '2', 'Hans Huber', 'MV Au', '1983', '01:00.00', '13', '00:03.27', '00:56.73'],
    ] },
  ]);
});

test('racers with NAS, NIZ or DIS are listed with an x for their status', () => {
  const html = print.ergebnisse(raceOf([
    racer(1),
    racer(4, { status: 'DIS', category: 'Damen Alpin' }),
    racer(2, { time: null, status: 'NAS', club: 'MV Au' }),
  ]));
  const out = groups(section(html, 'Ergebnisliste: Einzelwertung'))
    .find((g) => g.category === 'Nicht am Start, nicht im Ziel, disqualifiziert');
  assert.deepStrictEqual(out.columns, ['St.Nr.', 'Name', 'Verein', 'Jhg', 'NAS', 'NIZ', 'DIS']);
  assert.deepStrictEqual(out.rows, [
    ['2', 'Fahrer 2', 'MV Au', '1980', 'x', '', ''],
    ['4', 'Fahrer 4', 'MV Probe', '1980', '', '', 'x'],
  ]);
});

test('the Laufzeitwertung ranks every counted racer by run time across categories', () => {
  const html = print.ergebnisse(raceOf([
    racer(1, { time: 5500, year: 1950 }),
    racer(2, { time: 5029, category: 'Damen Snowboard', club: 'MV Au' }),
  ]));
  const run = section(html, 'Ergebnisliste: Wertung nach Laufzeit');
  assert.deepStrictEqual(columnsOf(run), ['Rang', 'St.Nr.', 'Name', 'Verein', 'Jhg', 'Laufzeit']);
  assert.deepStrictEqual(bodyRows(run), [
    ['1', '2', 'Fahrer 2', 'MV Au', '1980', '00:50.29'],
    ['2', '1', 'Fahrer 1', 'MV Probe', '1950', '00:55.00'],
  ]);
});

test('a ranked team lists its five racers, its rank and team time; unranked teams follow', () => {
  const racers = [1, 2, 3, 4, 5, 6].map((n) => racer(n, { time: 5000 + n * 100, year: 1996 }));
  racers.push(racer(7, { club: 'MV Au', time: 5000, year: 1996 }));
  racers.push(racer(8, { club: 'MV Bizau', time: null, status: 'NAS' }));
  const html = print.ergebnisse(raceOf(racers));
  const teams = section(html, 'Ergebnisliste: Mannschaft');
  assert.deepStrictEqual(columnsOf(teams), ['Rang', 'St.Nr.', 'Name', 'Verein', 'Jhg',
    'Laufzeit', 'AP', 'Bonus', 'Gesamtzeit', 'Zeit M.']);
  // Rank and club span the team's rows, so only the first row has them.
  const member = (n) => [String(n), `Fahrer ${n}`, '1996', `00:5${n}.00`, '', '', `00:5${n}.00`];
  const [nr, name, ...rest] = member(1);
  assert.deepStrictEqual(groups(teams), [
    { category: '', columns: columnsOf(teams), rows: [
      ['1', nr, name, 'MV Probe', ...rest, ''],
      [...member(2), ''],
      [...member(3), ''],
      [...member(4), ''],
      [...member(5), '04:25.00'],
    ] },
    { category: 'Nicht gewertete Mannschaften (weniger als 5 gewertete Läufer)',
      columns: columnsOf(teams), rows: [
        ['', '7', 'Fahrer 7', 'MV Au', '1996', '00:50.00', '', '', '00:50.00', ''],
        ['', '', '', 'MV Bizau', '', '', '', '', '', ''],
      ] },
  ]);
});

test('with St.Nr 47 open, the Ergebnisse end with a page that lists it', () => {
  const race = fullRace();
  race.racers.push(racer(47, { time: null, name: 'Eva Muster' }));
  const pages = sections(print.ergebnisse(race));
  const last = pages[pages.length - 1];
  assert.equal(titleOf(last), 'Offene Punkte');
  assert.deepStrictEqual(bodyRows(last),
    [['St.Nr 47 Eva Muster: keine Zeit und kein NAS, NIZ oder DIS']]);
});

test('without open items, the Ergebnisse have no Offene Punkte page', () => {
  const html = print.ergebnisse(fullRace());
  assert.ok(!html.includes('Offene Punkte'));
});

test('the Offene Punkte name every kind of item in German', () => {
  const html = print.ergebnisse(raceOf([
    racer(1),
    racer(12, { year: null, name: 'Hans Huber' }),
    racer(15, { time: 0, name: 'Paul Null' }),
    racer(20, { club: 'MV-Bizau' }),
    racer(21, { club: 'MV Bizau' }),
    racer(30, { name: 'Anna' }),
    racer(30, { id: 'r30b', name: 'Berta' }),
  ]));
  assert.deepStrictEqual(bodyRows(section(html, 'Offene Punkte')), [
    ['St.Nr 15 Paul Null: Laufzeit 0:00'],
    ['St.Nr 12 Hans Huber: Jahrgang fehlt'],
    ['Ähnliche Vereinsnamen: MV Bizau, MV-Bizau'],
    ['St.Nr 30 ist mehrfach vergeben: Anna, Berta'],
  ]);
});

test('a missing race date and a far-ahead best time are printed as open items', () => {
  const html = print.ergebnisse(raceOf([
    racer(1, { time: 834, name: 'Eva Eilig' }),
    racer(2, { time: 4540 }),
  ], { date: '' }));
  assert.deepStrictEqual(bodyRows(section(html, 'Offene Punkte')), [
    ['Datum des Rennens fehlt: keine Alterspunkte'],
    ['St.Nr 1 Eva Eilig: Bestzeit 00:08.34 viel schneller als die zweitbeste (00:45.40)'],
  ]);
});

test('printouts are German whatever the page language', () => {
  const english = load();
  english.text.lang = 'en';
  const race = fullRace();
  race.racers.push(racer(47, { time: null }));
  assert.deepStrictEqual(groups(english.print.starterliste(race)).map((g) => g.columns[0]),
    ['St.Nr.', 'St.Nr.', 'St.Nr.', 'St.Nr.']);
  assert.match(english.print.starterliste(race), /Samstag, 24\.01\.2026/);
  assert.equal(groups(english.print.zielblatt(race))[0].columns[3], 'Laufzeit');
  assert.equal(groups(english.print.kontrollliste(race))[0].category, 'Kontrollliste');
  const ergebnisse = english.print.ergebnisse(race);
  assert.deepStrictEqual(titles(ergebnisse), titles(print.ergebnisse(race)));
  assert.match(ergebnisse, /keine Zeit und kein NAS, NIZ oder DIS/);
  assert.ok(columnsOf(section(ergebnisse, 'Ergebnisliste: Einzelwertung')).includes('Gesamtzeit'));
});

test('names, clubs and header values are escaped', () => {
  const race = raceOf([
    racer(1, { name: '<b>Eva & Co</b>', club: 'MV <Au>', time: null }),
    racer(2, { club: 'MV <Au>' }),
  ], { name: 'Rennen <2026>', place: 'A & B' });
  for (const name of ['starterliste', 'zielblatt', 'kontrollliste', 'ergebnisse']) {
    const html = print[name](race);
    assert.ok(!/<b>|<Au>|<2026>|A & B/.test(html), name);
    assert.ok(html.includes('&lt;b&gt;Eva &amp; Co&lt;/b&gt;'), name);
    assert.ok(html.includes('MV &lt;Au&gt;'), name);
    assert.ok(html.includes('Rennen &lt;2026&gt;'), name);
    assert.ok(html.includes('A &amp; B'), name);
  }
});

test('every page of a Probelauf is marked PROBELAUF', () => {
  const race = fullRace();
  race.probelauf = true;
  for (const name of ['starterliste', 'zielblatt', 'kontrollliste', 'ergebnisse']) {
    const pages = sections(print[name](race));
    assert.ok(pages.length > 0, name);
    for (const s of pages) assert.match(headOf(s), /PROBELAUF/, `${name}: ${titleOf(s)}`);
  }
  for (const name of ['starterliste', 'zielblatt', 'kontrollliste', 'ergebnisse']) {
    assert.ok(!print[name](fullRace()).includes('PROBELAUF'), name);
  }
});
