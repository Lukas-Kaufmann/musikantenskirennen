import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

import { load, root } from './load.mjs';

const MSK = load();
const { probelauf } = MSK;
// Objects from the page's realm fail strict deep equality against literals from this one.
const plain = (value) => structuredClone(value);

const mailDir = join(root, 'tools', 'testdata', 'anmeldungen');
const samples = readdirSync(mailDir)
  .filter((name) => name.endsWith('.txt'))
  .sort()
  .map((name) => ({ name, text: readFileSync(join(mailDir, name), 'utf8') }));

test('the Probelauf e-mails are the sample e-mails, byte for byte', () => {
  assert.equal(samples.length, 15);
  assert.deepStrictEqual(plain(probelauf.emails), samples);
});

test('the Probelauf race is a marked, complete Renndatei of the sample registrations', () => {
  const race = probelauf.race();
  assert.equal(race.probelauf, true);
  assert.equal(race.header.name, 'Probelauf Musikantenskirennen');
  assert.equal(race.header.date, '2027-01-23');
  for (const key of ['place', 'start', 'judges']) assert.ok(race.header[key], key);
  assert.equal(race.racers.length, MSK.anmeldungen.read(samples).racers.length);

  const reread = MSK.storage.parse(MSK.storage.serialize(race, new Date(2027, 0, 23, 9, 0)));
  assert.equal(reread.error, undefined);
  assert.deepStrictEqual(plain(reread.race), plain(race));
});

test('Probelauf times are plausible run times', () => {
  const times = probelauf.race().racers.map((p) => p.time).filter((t) => t !== null);
  assert.ok(times.length > 100);
  for (const t of times) assert.ok(t >= 4500 && t <= 9000, String(t));
});

test('the Probelauf race contains every rule edge', () => {
  const race = probelauf.race();
  const result = MSK.rules.evaluate(race);
  const statuses = race.racers.map((p) => p.status);

  const tied = result.categories.some(({ rows }) => rows.some((r, i) => i > 0
    && r.rank === rows[i - 1].rank));
  assert.ok(tied, 'a tie in a category');
  for (const status of ['NAS', 'NIZ', 'DIS']) assert.ok(statuses.includes(status), status);
  assert.equal(MSK.checks.openItems(race).filter((item) => item.kind === 'noTime').length, 1,
    'exactly one missing time');
  assert.ok(race.racers.some((p) => p.roles.length >= 2), 'two roles on one racer');
  assert.ok(result.teams.some((team) => team.total === null && team.rows.length > 0
    && team.rows.length < 5), 'a team under five');
});

test('every call makes a new race, the same each time', () => {
  const first = probelauf.race();
  const pristine = plain(first);
  first.racers[0].time = 1;
  first.racers[1].roles.push('Obmann');
  first.header.name = 'geändert';
  assert.deepStrictEqual(plain(probelauf.race()), pristine);
  assert.notEqual(probelauf.race().racers, probelauf.race().racers);
});
