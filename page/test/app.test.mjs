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
