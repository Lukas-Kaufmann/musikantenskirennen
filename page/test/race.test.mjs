import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

import { load, root } from './load.mjs';

const MSK = load();
const { race } = MSK;
// Objects from the page's realm fail strict deep equality against literals from this one.
const plain = (value) => structuredClone(value);

const mailDir = join(root, 'tools', 'testdata', 'anmeldungen');
const samples = readdirSync(mailDir)
  .filter((name) => name.endsWith('.txt'))
  .sort()
  .map((name) => ({ name, text: readFileSync(join(mailDir, name), 'utf8') }));

const HEADER = { name: 'Musikantenskirennen 2027', date: '2027-01-23', place: 'Schoppernau',
  start: '10:00', judges: '' };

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

test('a race from the sample e-mails holds every racer of the Startliste, without times', () => {
  const startliste = MSK.anmeldungen.read(samples);
  const r = race.create(HEADER, startliste);
  assert.equal(r.format, 'Musikantenskirennen-Renndatei');
  assert.equal(r.version, 1);
  assert.equal(r.probelauf, false);
  assert.deepStrictEqual(plain(r.header), HEADER);
  assert.equal(r.racers.length, 108);
  assert.deepStrictEqual(
    plain(r.racers.map(({ number, name, club, year, category, roles }) =>
      ({ number, name, club, year, category, roles }))),
    plain(startliste.racers),
  );
  assert.equal(new Set(r.racers.map((p) => p.id)).size, 108);
  assert.ok(r.racers.every((p) => typeof p.id === 'string' && p.time === null
    && p.status === null));
});

test('the race data does not share objects with the Startliste it came from', () => {
  const startliste = MSK.anmeldungen.read(samples);
  const before = plain(startliste);
  const r = race.create(HEADER, startliste);
  for (const p of r.racers) {
    p.roles.push('Obmann');
    p.name = 'geändert';
  }
  assert.deepStrictEqual(plain(startliste), before);
});

test('the race date 2027-01-23 gives cutoff year 1997', () => {
  assert.equal(race.cutoffYear(race.create(HEADER, { racers: [] })), 1997);
});

test('a race without a date has no cutoff year', () => {
  assert.equal(race.cutoffYear(race.create({ ...HEADER, date: '' }, { racers: [] })), null);
});

test('with Damen Alpin on 1–35 and 36–45 free, the proposed number is 36', () => {
  const r = raceWith({ 'Damen Alpin': [1, 35], 'Damen Snowboard': [46, 50],
    'Herren Alpin': [51, 70] });
  assert.equal(race.proposeNumber(r, 'Damen Alpin'), 36);
});

test('with Damen Alpin on 1–45, the number above the highest start number is proposed', () => {
  const r = raceWith({ 'Damen Alpin': [1, 45], 'Damen Snowboard': [46, 50],
    'Herren Alpin': [51, 70] });
  assert.equal(race.proposeNumber(r, 'Damen Alpin'), 71);
});

test('a number taken by a racer of another category is not proposed', () => {
  const r = raceWith({ 'Damen Alpin': [1, 35], 'Damen Snowboard': [46, 50] });
  race.addRacer(r, { name: 'Verschoben', club: 'MV Probe', year: 1990,
    category: 'Herren Alpin', roles: [], number: 36 });
  assert.equal(race.proposeNumber(r, 'Damen Alpin'), 37);
});

test('the number of a removed racer is proposed again in its category', () => {
  const r = raceWith({ 'Damen Alpin': [1, 45], 'Herren Alpin': [46, 70] });
  race.removeRacer(r, r.racers.find((p) => p.number === 7).id);
  assert.equal(race.proposeNumber(r, 'Damen Alpin'), 7);
});

test('the free range reaches up to the next category that has racers', () => {
  const r = raceWith({ 'Damen Alpin': [1, 35], 'Herren Alpin': [56, 70] });
  assert.equal(race.proposeNumber(r, 'Damen Alpin'), 36);
});

test('a category without racers gets the number above the highest start number', () => {
  const r = raceWith({ 'Damen Alpin': [1, 35], 'Herren Alpin': [46, 70] });
  assert.equal(race.proposeNumber(r, 'Herren Snowboard'), 71);
});

test('the last category gets the number above the highest start number', () => {
  const r = raceWith({ 'Damen Alpin': [1, 35], 'Herren Alpin': [46, 70] });
  race.removeRacer(r, r.racers.find((p) => p.number === 50).id);
  assert.equal(race.proposeNumber(r, 'Herren Alpin'), 71);
});

test('an empty race proposes start number 1', () => {
  assert.equal(race.proposeNumber(race.create(HEADER, { racers: [] }), 'Damen Alpin'), 1);
});

test('the sample Startliste proposes the first number it left free per category', () => {
  const startliste = MSK.anmeldungen.read(samples);
  const r = race.create(HEADER, startliste);
  for (const [category, [first]] of Object.entries(startliste.free)) {
    assert.equal(race.proposeNumber(r, category), first, category);
  }
});

test('a time is stored in hundredths and can be cleared', () => {
  const r = raceWith({ 'Herren Alpin': [1, 3] });
  const id = r.racers[1].id;
  race.setTime(r, id, 6834);
  assert.equal(race.racer(r, id).time, 6834);
  race.setTime(r, id, null);
  assert.equal(race.racer(r, id).time, null);
});

test('a time must be a whole, non-negative number of hundredths', () => {
  const r = raceWith({ 'Herren Alpin': [1, 1] });
  const id = r.racers[0].id;
  race.setTime(r, id, 0);
  for (const bad of [-1, 68.34, '6834', undefined, NaN]) {
    assert.throws(() => race.setTime(r, id, bad), undefined, String(bad));
  }
  assert.equal(race.racer(r, id).time, 0);
});

test('setting NAS on a racer with a time keeps the time; clearing the status brings them back',
  () => {
    const r = raceWith({ 'Herren Alpin': [1, 1] });
    const id = r.racers[0].id;
    race.setTime(r, id, 6834);
    race.setStatus(r, id, 'NAS');
    assert.equal(race.racer(r, id).status, 'NAS');
    assert.equal(race.racer(r, id).time, 6834);
    race.setStatus(r, id, null);
    assert.equal(race.racer(r, id).status, null);
    assert.equal(race.racer(r, id).time, 6834);
  });

test('NIZ and DIS are statuses too; anything else is refused', () => {
  const r = raceWith({ 'Herren Alpin': [1, 1] });
  const id = r.racers[0].id;
  race.setStatus(r, id, 'NIZ');
  race.setStatus(r, id, 'DIS');
  assert.equal(race.racer(r, id).status, 'DIS');
  for (const bad of ['nas', 'OK', '', undefined]) {
    assert.throws(() => race.setStatus(r, id, bad), undefined, String(bad));
  }
  assert.equal(race.racer(r, id).status, 'DIS');
});

test('a late entry gets a new id and the given fields, without time or status', () => {
  const r = raceWith({ 'Damen Alpin': [1, 35], 'Herren Alpin': [46, 70] });
  const ids = new Set(r.racers.map((p) => p.id));
  const id = race.addRacer(r, { name: 'Anna Nachzügler', club: 'MV Probe', year: 1999,
    category: 'Damen Alpin', roles: ['Fähnrich', 'Kapellmeister'], number: 36 });
  assert.ok(!ids.has(id));
  assert.deepStrictEqual(plain(race.racer(r, id)), { id, number: 36, name: 'Anna Nachzügler',
    club: 'MV Probe', year: 1999, category: 'Damen Alpin',
    roles: ['Kapellmeister', 'Fähnrich'], time: null, status: null });
});

test('a late entry without a start number takes the proposed one', () => {
  const r = raceWith({ 'Damen Alpin': [1, 35], 'Herren Alpin': [46, 70] });
  const id = race.addRacer(r, { name: 'Anna', club: 'MV Probe', year: 1999,
    category: 'Damen Alpin', roles: [] });
  assert.equal(race.racer(r, id).number, 36);
});

test('a new racer never takes the id of a racer still in the race', () => {
  const r = raceWith({ 'Herren Alpin': [1, 5] });
  race.removeRacer(r, r.racers[0].id);
  const fields = { name: 'Neu', club: 'MV Probe', year: 1980, category: 'Herren Alpin',
    roles: [] };
  race.addRacer(r, fields);
  race.addRacer(r, fields);
  assert.equal(new Set(r.racers.map((p) => p.id)).size, r.racers.length);
});

test('changing a start number keeps the racer\'s time and status', () => {
  const r = raceWith({ 'Herren Alpin': [1, 3] });
  const id = r.racers[2].id;
  race.setTime(r, id, 7012);
  race.setStatus(r, id, 'DIS');
  race.updateRacer(r, id, { number: 99 });
  assert.deepStrictEqual(plain(race.racer(r, id)), { id, number: 99, name: 'Fahrer 3',
    club: 'MV Probe', year: 1980, category: 'Herren Alpin', roles: [], time: 7012,
    status: 'DIS' });
});

test('name, club, Jahrgang, category and roles can be corrected; time and id cannot', () => {
  const r = raceWith({ 'Herren Alpin': [1, 1] });
  const id = r.racers[0].id;
  race.setTime(r, id, 5000);
  race.updateRacer(r, id, { name: 'Eva Muster', club: 'MV Neu', year: null,
    category: 'Damen Snowboard', roles: ['Fähnrich', 'Obmann'], time: 1, id: 'x', extra: 1 });
  assert.deepStrictEqual(plain(race.racer(r, id)), { id, number: 1, name: 'Eva Muster',
    club: 'MV Neu', year: null, category: 'Damen Snowboard', roles: ['Obmann', 'Fähnrich'],
    time: 5000, status: null });
});

test('a removed racer is gone from the race', () => {
  const r = raceWith({ 'Herren Alpin': [1, 3] });
  const id = r.racers[1].id;
  race.removeRacer(r, id);
  assert.equal(r.racers.length, 2);
  assert.ok(r.racers.every((p) => p.id !== id));
});

test('an unknown racer id is an error', () => {
  const r = raceWith({ 'Herren Alpin': [1, 1] });
  assert.throws(() => race.racer(r, 'nope'));
  assert.throws(() => race.setTime(r, 'nope', 100));
  assert.throws(() => race.setStatus(r, 'nope', 'NAS'));
  assert.throws(() => race.updateRacer(r, 'nope', { name: 'X' }));
  assert.throws(() => race.removeRacer(r, 'nope'));
  assert.equal(r.racers.length, 1);
});

test('the race header can be corrected, which moves the cutoff year', () => {
  const r = race.create(HEADER, { racers: [] });
  race.updateHeader(r, { date: '2028-01-22', judges: 'Hans, Grete', other: 'x' });
  assert.deepStrictEqual(plain(r.header), { ...HEADER, date: '2028-01-22',
    judges: 'Hans, Grete' });
  assert.equal(race.cutoffYear(r), 1998);
});
