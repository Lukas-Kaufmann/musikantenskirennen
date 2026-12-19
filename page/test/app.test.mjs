import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

import { load, root } from './load.mjs';

const MSK = load();
const { race } = MSK;
const { startNumbers, racerOfHint } = MSK.app.helpers;
// Objects from the page's realm fail strict deep equality against literals from this one.
const plain = (value) => structuredClone(value);

const mailDir = join(root, 'tools', 'testdata', 'anmeldungen');
const samples = readdirSync(mailDir)
  .filter((name) => name.endsWith('.txt'))
  .sort()
  .map((name) => ({ name, text: readFileSync(join(mailDir, name), 'utf8') }));

const HEADER = { name: '', date: '2027-01-23', place: '', start: '', judges: '' };

// A race with the given start numbers per category, e.g. { 'Damen Alpin': [1, 35] } for 1–35.
function raceWith(ranges) {
  const racers = [];
  for (const [category, [from, to]] of Object.entries(ranges)) {
    for (let n = from; n <= to; n++) {
      racers.push({ number: n, name: `Fahrer ${n}`, club: 'MV Probe', year: 1980, category,
        roles: [] });
    }
  }
  return race.create(HEADER, { racers });
}

const byCategory = (r) => Object.fromEntries(plain(startNumbers(r)).map((s) => [s.category, s]));

test('the sample Startliste shows each category with the numbers it left free', () => {
  const startliste = MSK.anmeldungen.read(samples);
  const summary = byCategory(race.create(HEADER, startliste));
  assert.deepStrictEqual(Object.keys(summary), plain(MSK.anmeldungen.CATEGORIES));
  assert.equal(Object.values(summary).reduce((n, s) => n + s.count, 0), 108);
  for (const [category, range] of Object.entries(plain(startliste.free))) {
    assert.deepStrictEqual(summary[category].free, [range], category);
  }
  assert.deepStrictEqual(summary['Damen Alpin'], { category: 'Damen Alpin', count: 35,
    first: 1, last: 35, free: [[36, 45]] });
  // The last category's late entries follow on after the highest start number.
  assert.deepStrictEqual(summary['Herren Alpin'].free, [[139, null]]);
});

test('the first free number of every category is the one a late entry gets', () => {
  const r = raceWith({ 'Damen Alpin': [1, 35], 'Damen Snowboard': [46, 50],
    'Herren Alpin': [56, 70] });
  race.removeRacer(r, r.racers.find((p) => p.number === 7).id);
  race.removeRacer(r, r.racers.find((p) => p.number === 60).id);
  for (const s of startNumbers(r)) {
    assert.equal(s.free[0][0], race.proposeNumber(r, s.category), s.category);
  }
});

test('a removed racer\'s number shows as free in its category', () => {
  const r = raceWith({ 'Damen Alpin': [1, 35], 'Herren Alpin': [46, 70] });
  race.removeRacer(r, r.racers.find((p) => p.number === 7).id);
  assert.deepStrictEqual(byCategory(r)['Damen Alpin'].free, [[7, 7], [36, 45]]);
});

test('a category whose free numbers are used up gets numbers after the highest one', () => {
  const r = raceWith({ 'Damen Alpin': [1, 45], 'Herren Alpin': [46, 70] });
  assert.deepStrictEqual(byCategory(r)['Damen Alpin'].free, [[71, null]]);
});

test('a category without racers has no start numbers and gets numbers after the highest', () => {
  const s = byCategory(raceWith({ 'Damen Alpin': [1, 35], 'Herren Alpin': [46, 70] }));
  assert.deepStrictEqual(s['Herren Snowboard'], { category: 'Herren Snowboard', count: 0,
    first: null, last: null, free: [[71, null]] });
});

test('a Hinweis about a racer in the Startliste finds that racer', () => {
  const startliste = MSK.anmeldungen.read(samples);
  const r = race.create(HEADER, startliste);
  const hint = (kind) => startliste.hints.find((h) => h.kind === kind);
  const simma = racerOfHint(r, startliste.hints.find((h) => h.params.name === 'Josef Simma'));
  assert.equal(race.racer(r, simma).name, 'Josef Simma');
  const greber = racerOfHint(r, hint('officialYearMismatch'));
  assert.equal(race.racer(r, greber).name, 'Simon Greber');
  assert.equal(race.racer(r, greber).club, 'MV Cäcilia Unterwald');
  assert.equal(racerOfHint(r, hint('officialNotRacer')), null);
  assert.equal(racerOfHint(r, hint('similarClubs')), null);
  assert.equal(racerOfHint(r, hint('noStamp')), null);
});

test('a Hinweis finds its racer with the name in any order, but only in its own club', () => {
  const r = raceWith({ 'Damen Alpin': [1, 3] });
  race.updateRacer(r, r.racers[1].id, { name: 'Josef Simma' });
  const about = (name, club) => ({ kind: 'badYear', params: { name, value: '' }, club });
  assert.equal(racerOfHint(r, about('Simma Josef', 'MV Probe')), r.racers[1].id);
  assert.equal(racerOfHint(r, about('Josef Simma', 'MV Anders')), null);
  assert.equal(racerOfHint(r, about('Josef Simma', null)), r.racers[1].id);
  assert.equal(racerOfHint(r, about('Josef Muster', 'MV Probe')), null);
});

const { timeEntry, progress, racerFields } = MSK.app.helpers;

test('a typed time is stored as hundredths in every accepted spelling', () => {
  for (const text of ['1:08,34', '1:08.34', '68,34', ' 01:08.34 ']) {
    assert.deepStrictEqual(plain(timeEntry(text)), { kind: 'time', time: 6834 }, text);
  }
  assert.deepStrictEqual(plain(timeEntry('68,3')), { kind: 'time', time: 6830 });
});

test('text that can never become a time is invalid at once', () => {
  for (const text of ['1:08,3x', '1:08,345', '1:60', '123:4', ',5', 'x', '1:08:34']) {
    assert.deepStrictEqual(plain(timeEntry(text)), { kind: 'invalid', time: null }, text);
  }
});

test('a run time of zero is not a time', () => {
  assert.equal(timeEntry('0,00').kind, 'invalid');
  assert.equal(timeEntry('0:00.00').kind, 'invalid');
});

test('a time typed halfway is unfinished and stores nothing yet', () => {
  for (const text of ['1', '68', '1:', '1:0', '1:08', '1:6', '1:08,', '68,']) {
    assert.deepStrictEqual(plain(timeEntry(text)), { kind: 'unfinished', time: null }, text);
  }
});

test('an empty time field clears the time', () => {
  assert.deepStrictEqual(plain(timeEntry('  ')), { kind: 'empty', time: null });
});

test('racers count once each: with NAS, NIZ or DIS, else with a time, else open', () => {
  const r = raceWith({ 'Damen Alpin': [1, 5] });
  const [a, b, c, d] = r.racers;
  race.setTime(r, a.id, 6834);
  race.setStatus(r, b.id, 'NAS');
  race.setTime(r, c.id, 7000);
  race.setStatus(r, c.id, 'DIS');
  race.setTime(r, d.id, 5000);
  assert.deepStrictEqual(plain(progress(r)), { time: 2, status: 2, open: 1 });
});

const form = (values) => ({ number: '36', name: 'Anna Muster', club: 'MV Probe', year: '1990',
  category: 'Damen Alpin', roles: [], ...values });

test('the racer form gives the fields of a racer', () => {
  assert.deepStrictEqual(plain(racerFields(form({ name: '  Anna Muster ', club: ' MV Probe ',
    roles: ['Fähnrich', 'Kapellmeister'] }))), { fields: { number: 36, name: 'Anna Muster',
    club: 'MV Probe', year: 1990, category: 'Damen Alpin',
    roles: ['Kapellmeister', 'Fähnrich'] } });
});

test('a racer may have no Jahrgang', () => {
  assert.equal(racerFields(form({ year: ' ' })).fields.year, null);
});

test('the racer form names the first field that needs fixing', () => {
  const error = (values) => plain(racerFields(form(values)));
  assert.deepStrictEqual(error({ name: ' ' }), { error: 'step3.needName', field: 'name' });
  assert.deepStrictEqual(error({ club: '' }), { error: 'step3.needClub', field: 'club' });
  for (const year of ['85', '1885', '19x5', '20255']) {
    assert.deepStrictEqual(error({ year }), { error: 'step3.badYear', field: 'year' }, year);
  }
  assert.deepStrictEqual(error({ category: '' }),
    { error: 'step3.needCategory', field: 'category' });
  for (const number of ['', '0', '-3', '3.5', 'x', '10000', '460000000']) {
    assert.deepStrictEqual(error({ number }), { error: 'step3.badNumber', field: 'number' },
      number);
  }
  assert.equal(racerFields(form({ number: '9999' })).fields.number, 9999);
});

test('a Jahrgang after the race year is refused, one in the race year is not', () => {
  assert.deepStrictEqual(plain(racerFields(form({ year: '2028' }), 2027)),
    { error: 'step3.lateYear', field: 'year', params: { year: 2027 } });
  assert.equal(racerFields(form({ year: '2027' }), 2027).fields.year, 2027);
});

const { openItemRacers } = MSK.app.helpers;

test('an Offener Punkt leads to the field it is about: the time, or a field of the form', () => {
  const r = raceWith({ 'Damen Alpin': [1, 5] });
  const [a, b, c, d, e] = r.racers;
  for (const p of r.racers) race.setTime(r, p.id, 6000);
  race.setTime(r, a.id, null);
  race.setTime(r, d.id, 0);
  race.updateRacer(r, b.id, { year: null });
  race.updateRacer(r, e.id, { number: 3 });
  race.updateRacer(r, d.id, { club: 'MV-Probe' });
  const items = MSK.checks.openItems(r);
  const of = (kind) => plain(openItemRacers(r, items.find((i) => i.kind === kind)));
  const link = (p, field = null) => ({ id: p.id, number: p.number, name: p.name,
    edit: field !== null, field });
  assert.deepStrictEqual(of('noTime'), [{ club: null, racers: [link(a)] }]);
  assert.deepStrictEqual(of('zeroTime'), [{ club: null, racers: [link(d)] }]);
  assert.deepStrictEqual(of('noYear'), [{ club: null, racers: [link(b, 'year')] }]);
  assert.deepStrictEqual(of('duplicateNumber'),
    [{ club: null, racers: [link(c, 'number'), link(e, 'number')] }]);
});

test('similar club names lead to their racers, grouped by spelling', () => {
  const r = raceWith({ 'Damen Alpin': [1, 4] });
  const [a, b, c, d] = r.racers;
  race.updateRacer(r, b.id, { club: 'MV-Probe' });
  race.updateRacer(r, d.id, { club: ' MV-Probe ' });
  const item = MSK.checks.openItems(r).find((i) => i.kind === 'similarClubs');
  const link = (p) => ({ id: p.id, number: p.number, name: p.name, edit: true, field: 'club' });
  assert.deepStrictEqual(plain(openItemRacers(r, item)), [
    { club: 'MV Probe', racers: [link(a), link(c)] },
    { club: 'MV-Probe', racers: [link(b), link(d)] },
  ]);
});
