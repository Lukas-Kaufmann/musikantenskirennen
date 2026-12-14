import assert from 'node:assert/strict';
import { test } from 'node:test';

import { load } from './load.mjs';

const MSK = load();
const { rules } = MSK;
// Objects from the page's realm fail strict deep equality against literals from this one.
const plain = (value) => structuredClone(value);
const evaluate = (race) => plain(rules.evaluate(race));

// Race date 2026: cutoff year 1996.
function raceOf(racers, date = '2026-01-24') {
  return { header: { name: 'Musikantenskirennen 2026', date, place: 'Schoppernau',
    start: '10:00', judges: '' }, probelauf: false, racers };
}

function racer(number, time, fields = {}) {
  return { id: `r${number}`, number, name: `Fahrer ${number}`, club: 'MV Probe', year: 1980,
    category: 'Herren Alpin', roles: [], time, status: null, ...fields };
}

const ids = (rows) => rows.map((row) => row.id);
const ranks = (rows) => rows.map((row) => row.rank);
const category = (result, name) => result.categories.find((c) => c.category === name).rows;
const role = (result, name) => result.roles.find((r) => r.role === name).rows;
const team = (result, club) => result.teams.find((t) => t.club === club);
const row = (rows, id) => rows.find((r) => r.id === id);
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9,
  `${actual} is not ${expected}`);

// Every list a racer can be ranked in.
function rankedIds(result) {
  return new Set([
    ...result.categories.flatMap((c) => ids(c.rows)),
    ...result.roles.flatMap((r) => ids(r.rows)),
    ...ids(result.runList),
    ...result.teams.flatMap((t) => ids(t.rows)),
  ]);
}

test('best time 50.29 s, Jahrgang 1983 and cutoff 1996 give 13 age points and 3.27 s bonus', () => {
  const result = evaluate(raceOf([
    racer(1, 5029, { year: 1996 }),
    racer(2, 6000, { year: 1983 }),
  ]));
  assert.equal(result.cutoff, 1996);
  assert.deepStrictEqual(result.best, { time: 5029, id: 'r1', number: 1 });
  close(result.perPoint, 25.145);
  const old = row(category(result, 'Herren Alpin'), 'r2');
  assert.equal(old.points, 13);
  close(old.bonusExact, 326.885);
  assert.equal(old.bonus, 327);
  assert.equal(old.total, 5673);
  const best = row(category(result, 'Herren Alpin'), 'r1');
  assert.deepStrictEqual([best.points, best.bonus, best.total], [0, 0, 5029]);
});

test('a row holds the racer, the rank, age points, bonus and total time', () => {
  const result = evaluate(raceOf([
    racer(4, 5000, { name: 'Eva Muster', club: 'MV Au', year: 1990, category: 'Damen Alpin',
      roles: ['Obmann'] }),
  ]));
  const { bonusExact, totalExact, ...rest } = row(category(result, 'Damen Alpin'), 'r4');
  assert.deepStrictEqual(rest, { rank: 1, id: 'r4', number: 4, name: 'Eva Muster',
    club: 'MV Au', year: 1990, category: 'Damen Alpin', roles: ['Obmann'], time: 5000,
    points: 6, bonus: 150, total: 4850 });
  close(bonusExact, 150);
  close(totalExact, 4850);
});

test('totals equal after rounding but not before share a rank: 1, 1, 3', () => {
  const result = evaluate(raceOf([
    racer(1, 5029, { year: 1996, category: 'Damen Alpin' }),
    racer(2, 5673, { year: 1996 }), // 56.73
    racer(3, 6000, { year: 1983 }), // 60.00 − 3.26885 = 56.73115
    racer(4, 5674, { year: 1996 }),
  ]));
  const rows = category(result, 'Herren Alpin');
  assert.deepStrictEqual(rows.map((r) => [r.id, r.rank, r.total]),
    [['r3', 1, 5673], ['r2', 1, 5673], ['r4', 3, 5674]]);
});

test('among equal totals the older racer comes first, then the lower start number', () => {
  const result = evaluate(raceOf([
    racer(1, 6000, { year: null }),
    racer(3, 6000, { year: 1998 }),
    racer(5, 6000, { year: 1998 }),
    racer(7, 6000, { year: 1997 }),
  ]));
  const rows = category(result, 'Herren Alpin');
  assert.deepStrictEqual(ids(rows), ['r7', 'r3', 'r5', 'r1']);
  assert.deepStrictEqual(ranks(rows), [1, 1, 1, 1]);
});

test('rounding is half up to whole hundredths, absorbing floating-point error', () => {
  assert.equal(rules.round(5974.5), 5975);
  assert.equal(rules.round(5974.499999999999), 5975);
  assert.equal(rules.round(5974.49), 5974);
  assert.equal(rules.round(5974.51), 5975);
  assert.equal(rules.round(326.885), 327);
  assert.equal(rules.round(463.50000000000006), 464);
  assert.equal(rules.round(5000), 5000);
});

test('a total exactly half-way between two hundredths rounds up', () => {
  const result = evaluate(raceOf([
    racer(1, 5100, { year: 1996 }),
    racer(2, 6000, { year: 1995 }), // 60.00 − 0.255 = 59.745
  ]));
  assert.equal(row(result.runList, 'r2').total, 5975);
});

test('a bonus of 4.015 s, which floating point puts just below, rounds up to 4.02', () => {
  const result = evaluate(raceOf([
    racer(1, 3212, { year: 1996 }),
    racer(2, 6000, { year: 1971 }), // 25 points × 0.1606 s
  ]));
  const old = row(result.runList, 'r2');
  assert.equal(old.points, 25);
  assert.equal(old.bonus, 402);
  assert.equal(old.total, 5599);
});

test('a racer born in or after the cutoff year gets 0 age points', () => {
  const result = evaluate(raceOf([
    racer(1, 5000, { year: 1996 }),
    racer(2, 5000, { year: 2001 }),
    racer(3, 5000, { year: 1995 }),
  ]));
  assert.deepStrictEqual(result.runList.map((r) => [r.id, r.points, r.bonus]),
    [['r3', 1, 25], ['r1', 0, 0], ['r2', 0, 0]]);
});

test('without a race date there is no cutoff year and every racer gets 0 age points', () => {
  const result = evaluate(raceOf([
    racer(1, 5000, { year: 1950 }),
    racer(2, 5100, { year: 1960 }),
  ], ''));
  assert.equal(result.cutoff, null);
  assert.deepStrictEqual(result.runList.map((r) => [r.id, r.points, r.bonus, r.total]),
    [['r1', 0, 0, 5000], ['r2', 0, 0, 5100]]);
});

test('NAS, NIZ and DIS racers are in no ranking and not part of the best time', () => {
  const result = evaluate(raceOf([
    racer(9, 4000, { status: 'DIS', roles: ['Kapellmeister'], club: 'MV Au' }),
    racer(2, null, { status: 'NAS' }),
    racer(5, 4500, { status: 'NIZ', category: 'Damen Alpin' }),
    racer(1, 5000, { year: 1996 }),
    racer(3, 6000, { year: 1986 }),
  ]));
  assert.deepStrictEqual(result.best, { time: 5000, id: 'r1', number: 1 });
  assert.equal(row(result.runList, 'r3').bonus, 250);
  const ranked = rankedIds(result);
  for (const id of ['r9', 'r2', 'r5']) assert.ok(!ranked.has(id), id);
  assert.deepStrictEqual(result.open, []);
});

test('NAS, NIZ and DIS racers are listed apart, by start number', () => {
  const result = evaluate(raceOf([
    racer(9, 4000, { status: 'DIS', name: 'Max Muster', club: 'MV Au', year: 1970 }),
    racer(2, null, { status: 'NAS', year: null }),
    racer(5, 4500, { status: 'NIZ', category: 'Damen Alpin' }),
    racer(1, 5000),
  ]));
  assert.deepStrictEqual(result.out, [
    { id: 'r2', number: 2, name: 'Fahrer 2', club: 'MV Probe', year: null,
      category: 'Herren Alpin', status: 'NAS' },
    { id: 'r5', number: 5, name: 'Fahrer 5', club: 'MV Probe', year: 1980,
      category: 'Damen Alpin', status: 'NIZ' },
    { id: 'r9', number: 9, name: 'Max Muster', club: 'MV Au', year: 1970,
      category: 'Herren Alpin', status: 'DIS' },
  ]);
});

test('St.Nr 47 without time or status is in no ranking, not the best time, and open', () => {
  const result = evaluate(raceOf([
    racer(47, null, { roles: ['Obmann'] }),
    racer(1, 5000, { year: 1996 }),
    racer(2, 5500, { year: 1986 }),
  ]));
  assert.deepStrictEqual(result.best, { time: 5000, id: 'r1', number: 1 });
  assert.equal(row(result.runList, 'r2').bonus, 250);
  assert.ok(!rankedIds(result).has('r47'));
  assert.ok(!result.out.some((p) => p.id === 'r47'));
  assert.deepStrictEqual(result.open, ['r47']);
});

test('the best time comes from any category and sets every bonus', () => {
  const result = evaluate(raceOf([
    racer(1, 6000, { year: 1986 }),
    racer(60, 4800, { year: 1996, category: 'Damen Snowboard' }),
    racer(90, 5500, { year: 1990, category: 'Herren Snowboard' }),
  ]));
  assert.deepStrictEqual(result.best, { time: 4800, id: 'r60', number: 60 });
  assert.equal(row(category(result, 'Herren Alpin'), 'r1').bonus, 240);
  assert.equal(row(category(result, 'Herren Snowboard'), 'r90').bonus, 144);
});

test('on equal fastest times the best time names the older racer', () => {
  const result = evaluate(raceOf([
    racer(1, 4800, { year: 1990 }),
    racer(2, 4800, { year: 1985 }),
  ]));
  assert.deepStrictEqual(result.best, { time: 4800, id: 'r2', number: 2 });
});

test('every category is listed in order, also without racers', () => {
  const result = evaluate(raceOf([
    racer(1, 5000, { category: 'Herren Alpin' }),
    racer(2, 5100, { category: 'Damen Alpin' }),
  ]));
  assert.deepStrictEqual(result.categories.map((c) => [c.category, ids(c.rows)]), [
    ['Damen Alpin', ['r2']], ['Damen Snowboard', []], ['Herren Snowboard', []],
    ['Herren Alpin', ['r1']]]);
  assert.deepStrictEqual(result.roles.map((r) => r.role),
    ['Kapellmeister', 'Obmann', 'Fähnrich']);
});

test('a racer who is Obmann and Fähnrich is ranked in both, their category and team', () => {
  const result = evaluate(raceOf([
    racer(1, 5000, { roles: ['Obmann', 'Fähnrich'], category: 'Damen Alpin', club: 'MV Au' }),
    racer(2, 4900, { roles: ['Obmann'] }),
    racer(3, 5200, { roles: ['Kapellmeister'], category: 'Herren Snowboard' }),
  ]));
  assert.deepStrictEqual(ids(role(result, 'Kapellmeister')), ['r3']);
  assert.deepStrictEqual(ids(role(result, 'Obmann')), ['r2', 'r1']);
  assert.deepStrictEqual(ranks(role(result, 'Obmann')), [1, 2]);
  assert.deepStrictEqual(ids(role(result, 'Fähnrich')), ['r1']);
  assert.deepStrictEqual(ranks(role(result, 'Fähnrich')), [1]);
  assert.deepStrictEqual(ids(category(result, 'Damen Alpin')), ['r1']);
  assert.deepStrictEqual(ids(team(result, 'MV Au').rows), ['r1']);
});

test('role rankings span the categories and go by total time', () => {
  const result = evaluate(raceOf([
    racer(1, 4800, { year: 1996, roles: ['Kapellmeister'] }),
    racer(2, 5000, { year: 1976, roles: ['Kapellmeister'], category: 'Damen Snowboard' }),
  ]));
  // 50.00 − 20 × 0.24 = 45.20
  assert.deepStrictEqual(role(result, 'Kapellmeister').map((r) => [r.id, r.rank, r.total]),
    [['r2', 1, 4520], ['r1', 2, 4800]]);
});

test('the run-time list holds every ranked racer, Damen Snowboard too, by run time', () => {
  const result = evaluate(raceOf([
    racer(1, 5000, { year: 1996, category: 'Damen Alpin' }),
    racer(2, 5100, { year: 1950, category: 'Damen Snowboard' }),
    racer(3, 5100, { year: 1960, category: 'Herren Snowboard' }),
    racer(4, 5050, { year: 1996 }),
    racer(5, null, { status: 'NAS', category: 'Damen Snowboard' }),
  ]));
  assert.deepStrictEqual(result.runList.map((r) => [r.id, r.rank, r.time]),
    [['r1', 1, 5000], ['r4', 2, 5050], ['r2', 3, 5100], ['r3', 3, 5100]]);
});

test('a team of 6 counts the 5 best unrounded totals and rounds their sum once', () => {
  // Best time 40.60 s: an age point is worth 0.203 s.
  const result = evaluate(raceOf([
    racer(1, 4060, { year: 1996, club: 'MV Bestzeit' }),
    racer(11, 5000, { year: 1995, club: 'MV Au' }), // 49.797
    racer(12, 5100, { year: 1995, club: 'MV Au' }), // 50.797
    racer(13, 5200, { year: 1995, club: 'MV Au' }), // 51.797
    racer(14, 5300, { year: 1995, club: 'MV Au' }), // 52.797
    racer(15, 5400, { year: 1995, club: 'MV Au' }), // 53.797
    racer(16, 5421, { year: 1994, club: 'MV Au' }), // 53.804, older, also 53.80 rounded
  ]));
  const au = team(result, 'MV Au');
  assert.deepStrictEqual(ids(au.rows), ['r11', 'r12', 'r13', 'r14', 'r15']);
  assert.deepStrictEqual(au.rows.map((r) => r.total), [4980, 5080, 5180, 5280, 5380]);
  // 258.985 s; adding the rounded totals would give 259.00 s.
  assert.equal(au.total, 25899);
  assert.equal(au.rank, 1);
  assert.deepStrictEqual(ids(category(result, 'Herren Alpin')).slice(-2), ['r16', 'r15']);
});

test('a team time exactly half-way between two hundredths rounds up', () => {
  // Best time 44.20 s: an age point is worth 0.221 s; the exact team time is 310.815 s.
  const result = evaluate(raceOf([
    racer(1, 4420, { year: 1996, club: 'MV Bestzeit' }),
    racer(11, 6011, { year: 1995, club: 'MV Au' }),
    racer(12, 6123, { year: 1993, club: 'MV Au' }),
    racer(13, 6377, { year: 1989, club: 'MV Au' }),
    racer(14, 6555, { year: 1985, club: 'MV Au' }),
    racer(15, 6789, { year: 1983, club: 'MV Au' }),
  ]));
  assert.equal(team(result, 'MV Au').total, 31082);
});

function club(name, first, times) {
  return times.map((time, i) => racer(first + i, time, { club: name, year: 1996 }));
}

test('teams are ranked by team time; teams with fewer than 5 ranked racers follow unranked', () => {
  const result = evaluate(raceOf([
    ...club('MV Zwischenwasser', 1, [5000, 5000, 5000, 5000, 5000]),
    ...club('MV Au', 11, [5000, 5000, 5000, 5000, null]),
    racer(16, 4000, { club: 'MV Au', status: 'DIS' }),
    ...club('MV Bizau', 21, [4900, 5000, 5000, 5000, 5000, 6000]),
    ...club('MV Andelsbuch', 31, [5000]),
    racer(41, null, { club: 'MV Damüls', status: 'NAS' }),
  ]));
  assert.deepStrictEqual(result.teams.map((t) => [t.club, t.rank, t.total, t.rows.length]), [
    ['MV Bizau', 1, 24900, 5],
    ['MV Zwischenwasser', 2, 25000, 5],
    ['MV Andelsbuch', null, null, 1],
    ['MV Au', null, null, 4],
    ['MV Damüls', null, null, 0],
  ]);
  assert.deepStrictEqual(ids(team(result, 'MV Au').rows), ['r11', 'r12', 'r13', 'r14']);
});

test('equal team times share a rank and are ordered by club name', () => {
  const result = evaluate(raceOf([
    ...club('MV Zwischenwasser', 1, [5000, 5000, 5000, 5000, 5000]),
    ...club('MV Bezau', 11, [5000, 5000, 5000, 5000, 5100]),
    ...club('MV Au', 21, [5000, 5000, 5000, 5000, 5000]),
  ]));
  assert.deepStrictEqual(result.teams.map((t) => [t.club, t.rank]),
    [['MV Au', 1], ['MV Zwischenwasser', 1], ['MV Bezau', 3]]);
});

test('" MV Au " and "MV Au" are one team; "MV Mellau Gruppe 1" and "… 2" are two', () => {
  const result = evaluate(raceOf([
    ...club(' MV Au ', 1, [5000, 5000]),
    ...club('MV Au', 11, [5000, 5000, 5000]),
    ...club('MV Mellau Gruppe 1', 21, [5000, 5000, 5000]),
    ...club('MV Mellau Gruppe 2', 31, [5000, 5000]),
  ]));
  assert.deepStrictEqual(result.teams.map((t) => [t.club, t.rank, t.rows.length]), [
    ['MV Au', 1, 5], ['MV Mellau Gruppe 1', null, 3], ['MV Mellau Gruppe 2', null, 2]]);
});

test('a racer without Jahrgang is ranked with 0 age points', () => {
  const result = evaluate(raceOf([
    racer(1, 5000, { year: 1996 }),
    racer(2, 5500, { year: null }),
  ]));
  const rows = category(result, 'Herren Alpin');
  assert.deepStrictEqual(rows.map((r) => [r.id, r.rank, r.points, r.bonus, r.total]),
    [['r1', 1, 0, 0, 5000], ['r2', 2, 0, 0, 5500]]);
});

test('correcting a wrongly fast time changes the best time and every bonus', () => {
  const race = raceOf([
    racer(1, 4000, { year: 1996 }),
    racer(2, 5000, { year: 1986 }),
    racer(3, 5500, { year: 1976 }),
  ]);
  const before = evaluate(race);
  assert.deepStrictEqual(before.best, { time: 4000, id: 'r1', number: 1 });
  assert.deepStrictEqual(before.runList.map((r) => r.bonus), [0, 200, 400]);
  MSK.race.setTime(race, 'r1', 6000);
  const after = evaluate(race);
  assert.deepStrictEqual(after.best, { time: 5000, id: 'r2', number: 2 });
  assert.deepStrictEqual(after.runList.map((r) => [r.id, r.bonus]),
    [['r2', 250], ['r3', 500], ['r1', 0]]);
});

test('marking the racer without time NAS takes them off the open list', () => {
  const race = raceOf([racer(1, 5000), racer(2, null)]);
  assert.deepStrictEqual(evaluate(race).open, ['r2']);
  MSK.race.setStatus(race, 'r2', 'NAS');
  const result = evaluate(race);
  assert.deepStrictEqual(result.open, []);
  assert.deepStrictEqual(ids(result.out), ['r2']);
});

test('an empty race evaluates to empty lists', () => {
  const result = evaluate(raceOf([]));
  assert.equal(result.cutoff, 1996);
  assert.equal(result.best, null);
  assert.equal(result.perPoint, null);
  assert.ok(result.categories.every((c) => c.rows.length === 0));
  assert.ok(result.roles.every((r) => r.rows.length === 0));
  assert.deepStrictEqual([result.out, result.runList, result.teams, result.open],
    [[], [], [], []]);
});

test('a race where nobody has a time yet has no best time and everyone open', () => {
  const result = evaluate(raceOf([racer(2, null), racer(1, null, { club: 'MV Au' })]));
  assert.equal(result.best, null);
  assert.equal(result.perPoint, null);
  assert.deepStrictEqual(result.open, ['r1', 'r2']);
  assert.equal(result.runList.length, 0);
  assert.deepStrictEqual(result.teams.map((t) => [t.club, t.rank, t.rows.length]),
    [['MV Au', null, 0], ['MV Probe', null, 0]]);
});

test('evaluating leaves the race data as it was', () => {
  const race = raceOf([
    racer(1, 5000, { roles: ['Obmann', 'Fähnrich'], club: ' MV Au ' }),
    racer(2, null),
    racer(3, 4000, { status: 'DIS' }),
  ]);
  const before = structuredClone(race);
  const result = rules.evaluate(race);
  row(result.runList, 'r1').roles.push('Kapellmeister');
  assert.deepStrictEqual(race, before);
});
