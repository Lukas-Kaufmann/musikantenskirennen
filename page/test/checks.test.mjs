import assert from 'node:assert/strict';
import { test } from 'node:test';

import { load } from './load.mjs';

const MSK = load();
const { checks } = MSK;
// Objects from the page's realm fail strict deep equality against literals from this one.
const plain = (value) => structuredClone(value);

function raceOf(racers) {
  return { header: { name: 'Musikantenskirennen 2026', date: '2026-01-24', place: 'Schoppernau',
    start: '10:00', judges: '' }, probelauf: false, racers };
}

function racer(number, fields = {}) {
  return { id: `r${number}`, number, name: `Fahrer ${number}`, club: 'MV Probe', year: 1980,
    category: 'Herren Alpin', roles: [], time: 5000, status: null, ...fields };
}

const items = (race) => plain(checks.openItems(race));

test('a race with times, statuses and Jahrgänge in order has no Offene Punkte', () => {
  assert.deepStrictEqual(items(raceOf([
    racer(1),
    racer(2, { time: null, status: 'NAS' }),
    racer(3, { status: 'DIS' }),
  ])), []);
  assert.deepStrictEqual(items(raceOf([])), []);
});

test('a racer without time and without NAS, NIZ or DIS is an Offener Punkt', () => {
  assert.deepStrictEqual(items(raceOf([
    racer(1),
    racer(47, { time: null, name: 'Max Muster' }),
    racer(2, { time: null, status: 'NIZ' }),
  ])), [{ kind: 'noTime', ids: ['r47'], params: { number: 47, name: 'Max Muster' } }]);
});

test('a run time of 0:00 is an Offener Punkt, unless NAS, NIZ or DIS is set', () => {
  assert.deepStrictEqual(items(raceOf([
    racer(1),
    racer(9, { time: 0, name: 'Paul Null' }),
    racer(10, { time: 0, status: 'DIS' }),
  ])), [{ kind: 'zeroTime', ids: ['r9'], params: { number: 9, name: 'Paul Null' } }]);
});

test('a racer without Jahrgang is an Offener Punkt, with or without a time', () => {
  assert.deepStrictEqual(items(raceOf([
    racer(8, { year: null, name: 'Eva Muster' }),
    racer(3, { year: null, status: 'NAS' }),
  ])), [
    { kind: 'noYear', ids: ['r3'], params: { number: 3, name: 'Fahrer 3' } },
    { kind: 'noYear', ids: ['r8'], params: { number: 8, name: 'Eva Muster' } },
  ]);
});

test('"MV Bizau" next to "MV-Bizau" and "mv bizau" names every racer of those clubs', () => {
  assert.deepStrictEqual(items(raceOf([
    racer(5, { club: 'MV Bizau' }),
    racer(2, { club: 'MV-Bizau' }),
    racer(9, { club: 'MV Bizau' }),
    racer(7, { club: 'mv bizau' }),
    racer(1, { club: 'MV Au' }),
  ])), [{ kind: 'similarClubs', ids: ['r2', 'r5', 'r7', 'r9'],
    params: { names: ['MV Bizau', 'MV-Bizau', 'mv bizau'] } }]);
});

test('spaces around a club name and numbered groups are not similar club names', () => {
  assert.deepStrictEqual(items(raceOf([
    racer(1, { club: ' MV Au ' }),
    racer(2, { club: 'MV Au' }),
    racer(3, { club: 'MV Mellau Gruppe 1' }),
    racer(4, { club: 'MV Mellau Gruppe 2' }),
  ])), []);
});

test('a start number held by two racers is an Offener Punkt naming both', () => {
  assert.deepStrictEqual(items(raceOf([
    racer(12, { id: 'a' }),
    racer(3),
    racer(12, { id: 'b' }),
  ])), [{ kind: 'duplicateNumber', ids: ['a', 'b'], params: { number: 12 } }]);
});

test('a missing race date is an Offener Punkt: without it no racer gets age points', () => {
  const race = raceOf([racer(1)]);
  race.header.date = '';
  assert.deepStrictEqual(items(race), [{ kind: 'noDate', ids: [], params: {} }]);
});

test('a best time more than 20 % ahead of the second best is an Offener Punkt', () => {
  assert.deepStrictEqual(items(raceOf([
    racer(1, { time: 4540 }),
    racer(2, { time: 834, name: 'Eva Eilig' }),
    racer(3, { time: 5000 }),
  ])), [{ kind: 'fastBest', ids: ['r2'], params: { number: 2, name: 'Eva Eilig',
    time: '00:08.34', second: '00:45.40' } }]);
  // 4540 is 90.8 % of 5000: a fast racer, not a slip.
  assert.deepStrictEqual(items(raceOf([racer(1, { time: 4540 }), racer(2)])), []);
});

test('a far-ahead time with NAS, NIZ or DIS, or of 0:00, is not taken as the best time', () => {
  assert.deepStrictEqual(items(raceOf([
    racer(1, { time: 834, status: 'DIS' }),
    racer(2, { time: 4540 }),
    racer(3),
  ])), []);
  assert.deepStrictEqual(items(raceOf([racer(1, { time: 0 }), racer(2, { time: 4540 }),
    racer(3)])).map((item) => item.kind), ['zeroTime']);
});

test('Offene Punkte come by kind, then by start number', () => {
  assert.deepStrictEqual(items(raceOf([
    racer(30, { club: 'MV-Bizau', year: null }),
    racer(12, { id: 'r12a' }),
    racer(20, { time: null, year: null }),
    racer(12, { id: 'r12b', club: 'MV Bizau' }),
    racer(5, { time: null }),
    racer(25, { club: 'MV Schoppernau' }),
    racer(26, { club: 'MV-Schoppernau' }),
    racer(4, { id: 'r4a' }),
    racer(4, { id: 'r4b' }),
  ])).map((item) => [item.kind, item.ids]), [
    ['noTime', ['r5']],
    ['noTime', ['r20']],
    ['noYear', ['r20']],
    ['noYear', ['r30']],
    ['similarClubs', ['r12b', 'r30']],
    ['similarClubs', ['r25', 'r26']],
    ['duplicateNumber', ['r4a', 'r4b']],
    ['duplicateNumber', ['r12a', 'r12b']],
  ]);
});

test('a correction clears its Offener Punkt on the next check', () => {
  const race = raceOf([racer(1), racer(2, { time: null }), racer(3, { year: null })]);
  assert.deepStrictEqual(items(race).map((item) => item.kind), ['noTime', 'noYear']);
  MSK.race.setTime(race, 'r2', 5100);
  MSK.race.updateRacer(race, 'r3', { year: 1990 });
  assert.deepStrictEqual(items(race), []);
});
