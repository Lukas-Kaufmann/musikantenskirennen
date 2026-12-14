import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

import { load, root } from './load.mjs';

const MSK = load();
const { race, storage } = MSK;
// Objects from the page's realm fail strict deep equality against literals from this one.
const plain = (value) => structuredClone(value);

const mailDir = join(root, 'tools', 'testdata', 'anmeldungen');
const samples = readdirSync(mailDir)
  .filter((name) => name.endsWith('.txt'))
  .sort()
  .map((name) => ({ name, text: readFileSync(join(mailDir, name), 'utf8') }));

const KEY = 'musikantenskirennen.arbeitskopie';
const HEADER = { name: 'Musikantenskirennen 2027', date: '2027-01-23', place: 'Schoppernau',
  start: '10:00', judges: 'Hans' };
const at = (hour, minute) => new Date(2027, 0, 23, hour, minute);

function sampleRace() {
  return race.create(HEADER, MSK.anmeldungen.read(samples));
}

function bigRace(count) {
  const racers = Array.from({ length: count }, (_, i) => ({ number: i + 1,
    name: `Fahrer ${i + 1}`, club: 'MV Probe', year: 1980, category: 'Herren Alpin', roles: [] }));
  return race.create(HEADER, { racers });
}

function probeRace() {
  const r = bigRace(5);
  r.probelauf = true;
  return r;
}

function fakeStorage() {
  const data = new Map();
  return {
    data,
    writes: 0,
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem(key, value) {
      this.writes++;
      data.set(key, String(value));
    },
    removeItem: (key) => data.delete(key),
  };
}

function session(store = fakeStorage(), now = () => at(14, 30)) {
  return storage.createSession({ storage: store, now });
}

// A browser that writes files in place; records what it wrote and how often it asked for a file.
function pickerEnv() {
  const env = { picks: 0, written: [] };
  env.showSaveFilePicker = async (options) => {
    env.picks++;
    const name = options.suggestedName;
    return {
      name,
      createWritable: async () => ({
        write: async (text) => env.written.push({ name, text }),
        close: async () => {},
      }),
    };
  };
  return env;
}

function downloadEnv() {
  const env = { downloads: [] };
  env.download = (name, text) => env.downloads.push({ name, text });
  return env;
}

test('a Renndatei read back gives the same race data and the time it was saved', () => {
  const r = sampleRace();
  race.setTime(r, r.racers[0].id, 6834);
  race.setStatus(r, r.racers[1].id, 'NIZ');
  race.updateRacer(r, r.racers[2].id, { year: null });
  const result = storage.parse(storage.serialize(r, at(14, 30)));
  assert.equal(result.error, undefined);
  assert.deepStrictEqual(plain(result.race), plain(r));
  assert.equal(result.savedAt.getTime(), at(14, 30).getTime());
});

test('the Renndatei is readable JSON with a format marker, a version and the local save time',
  () => {
    const text = storage.serialize(bigRace(1), at(14, 30));
    assert.match(text, /\n {2}"version": 1,\n/);
    const data = JSON.parse(text);
    assert.equal(data.format, 'Musikantenskirennen-Renndatei');
    assert.equal(data.version, 1);
    assert.equal(data.savedAt, '2027-01-23T14:30:00');
    assert.equal(data.probelauf, false);
    assert.deepStrictEqual(Object.keys(data.racers[0]),
      ['id', 'number', 'name', 'club', 'year', 'category', 'roles', 'time', 'status']);
  });

test('a Probelauf stays marked as one in its Renndatei', () => {
  const result = storage.parse(storage.serialize(probeRace(), at(9, 5)));
  assert.equal(result.race.probelauf, true);
});

test('fields the page does not know are ignored when reading a Renndatei', () => {
  const data = JSON.parse(storage.serialize(bigRace(1), at(14, 30)));
  data.comment = 'von Hand';
  data.header.weather = 'Neuschnee';
  data.racers[0].bonus = 12;
  const result = storage.parse(JSON.stringify(data));
  assert.deepStrictEqual(plain(result.race), plain(bigRace(1)));
});

test('a Renndatei without save time opens with none', () => {
  const data = JSON.parse(storage.serialize(bigRace(1), at(14, 30)));
  delete data.savedAt;
  const result = storage.parse(JSON.stringify(data));
  assert.deepStrictEqual(plain(result.race), plain(bigRace(1)));
  assert.equal(result.savedAt, null);
});

test('reading rejects text that is not JSON', () => {
  assert.deepStrictEqual(plain(storage.parse('Startnummer;Name\n1;Anna')), { error: 'notJson' });
  assert.deepStrictEqual(plain(storage.parse('')), { error: 'notJson' });
});

test('reading rejects JSON without the format marker', () => {
  for (const text of ['{"racers": []}', '[]', 'null', '42',
    '{"format": "Etwas anderes", "version": 1, "header": {}, "racers": []}']) {
    assert.deepStrictEqual(plain(storage.parse(text)), { error: 'notRenndatei' }, text);
  }
});

test('reading rejects a Renndatei from a newer page', () => {
  const data = JSON.parse(storage.serialize(bigRace(1), at(14, 30)));
  data.version = 2;
  assert.deepStrictEqual(plain(storage.parse(JSON.stringify(data))), { error: 'newerVersion' });
});

test('reading rejects a Renndatei with broken racers or header', () => {
  const breakages = [
    (d) => { d.version = '1'; },
    (d) => { d.header = null; },
    (d) => { d.racers = {}; },
    (d) => { d.racers[0] = 'Anna'; },
    (d) => { delete d.racers[0].id; },
    (d) => { d.racers[1].id = d.racers[0].id; },
    (d) => { d.racers[0].number = '1'; },
    (d) => { d.racers[0].number = 0; },
    (d) => { d.racers[0].number = 10000; },
    (d) => { d.racers[0].name = null; },
    (d) => { d.racers[0].club = 3; },
    (d) => { d.racers[0].year = '1980'; },
    (d) => { d.racers[0].category = 'Kinder'; },
    (d) => { d.racers[0].roles = 'Obmann'; },
    (d) => { d.racers[0].roles = ['Dirigent']; },
    (d) => { d.racers[0].time = -1; },
    (d) => { d.racers[0].time = 68.34; },
    (d) => { d.racers[0].status = 'OK'; },
  ];
  for (const breakage of breakages) {
    const data = JSON.parse(storage.serialize(bigRace(2), at(14, 30)));
    breakage(data);
    assert.deepStrictEqual(plain(storage.parse(JSON.stringify(data))),
      { error: 'notRenndatei' }, String(breakage));
  }
});

test('the file name carries the race year and the save time', () => {
  assert.equal(storage.fileName(bigRace(1), at(14, 30)),
    'Musikantenskirennen-2027-Renndatei-2027-01-23-1430.json');
  assert.equal(storage.fileName(bigRace(1), new Date(2026, 11, 14, 9, 5)),
    'Musikantenskirennen-2027-Renndatei-2026-12-14-0905.json');
});

test('without a race date the file name takes the year of the save time', () => {
  const r = race.create({ ...HEADER, date: '' }, { racers: [] });
  assert.equal(storage.fileName(r, new Date(2026, 11, 14, 9, 5)),
    'Musikantenskirennen-2026-Renndatei-2026-12-14-0905.json');
});

test('a Probelauf file is named as one', () => {
  assert.equal(storage.fileName(probeRace(), at(14, 30)),
    'Musikantenskirennen-Probelauf-2027-01-23-1430.json');
});

test('a new session without a working copy has no race and asks nothing', () => {
  const s = session();
  assert.equal(s.restore(), false);
  assert.equal(s.race, null);
  assert.equal(s.lastSaved, null);
  assert.equal(s.changed, false);
  assert.equal(s.probelauf, false);
  assert.equal(s.needsConfirmation(), false);
});

test('a new Startliste counts as changes not yet saved to a Renndatei', () => {
  const store = fakeStorage();
  const s = session(store);
  s.replace(sampleRace());
  assert.equal(s.changed, true);
  assert.equal(s.lastSaved, null);
  assert.equal(store.writes, 1);
  assert.equal(s.needsConfirmation(), true);
});

test('an opened Renndatei starts without changes, saved at the time in the file', () => {
  const s = session();
  const opened = storage.parse(storage.serialize(sampleRace(), at(14, 30)));
  s.replace(opened.race, { saved: opened.savedAt });
  assert.equal(s.changed, false);
  assert.equal(s.lastSaved.getTime(), at(14, 30).getTime());
  assert.equal(s.needsConfirmation(), false);
});

test('every edit of a real race writes the working copy once', () => {
  const store = fakeStorage();
  const s = session(store);
  s.replace(sampleRace());
  const writes = store.writes;
  const id = s.race.racers[0].id;
  s.edit((r) => race.setTime(r, id, 6834));
  assert.equal(store.writes, writes + 1);
  s.edit((r) => {
    race.setTime(r, id, 6900);
    race.setStatus(r, id, 'NAS');
  });
  assert.equal(store.writes, writes + 2);
  const stored = JSON.parse(store.data.get(KEY));
  assert.equal(stored.race.racers[0].time, 6900);
  assert.equal(stored.race.racers[0].status, 'NAS');
});

test('a stale session writes nothing, so the newer working copy of another window stays', () => {
  const store = fakeStorage();
  const s = session(store);
  s.replace(sampleRace());
  const newer = store.data.get(KEY);
  const writes = store.writes;
  s.stale = true;
  s.edit((r) => race.setTime(r, r.racers[0].id, 6834));
  s.replace(sampleRace());
  assert.equal(store.writes, writes);
  assert.equal(store.data.get(KEY), newer);
});

test('an edit returns what the change returns, and a refused change writes nothing', () => {
  const store = fakeStorage();
  const s = session(store);
  const opened = storage.parse(storage.serialize(sampleRace(), at(14, 30)));
  s.replace(opened.race, { saved: opened.savedAt });
  const writes = store.writes;
  const id = s.edit((r) => race.addRacer(r, { name: 'Neu', club: 'MV Probe', year: 1990,
    category: 'Herren Alpin', roles: [] }));
  assert.equal(race.racer(s.race, id).name, 'Neu');
  assert.throws(() => s.edit((r) => race.setTime(r, id, -5)));
  assert.equal(store.writes, writes + 1);
});

test('a working copy survives a new session on the same storage', () => {
  const store = fakeStorage();
  const first = session(store);
  first.replace(sampleRace());
  first.markSaved(at(14, 30));
  first.edit((r) => race.setTime(r, r.racers[3].id, 7123));

  const second = session(store);
  assert.equal(second.restore(), true);
  assert.deepStrictEqual(plain(second.race), plain(first.race));
  assert.equal(second.lastSaved.getTime(), at(14, 30).getTime());
  assert.equal(second.changed, true);
  assert.equal(second.needsConfirmation(), true);
});

test('a corrupt working copy is reported, not thrown', () => {
  for (const text of ['{kaputt', '{"race": {"format": "x"}}', 'null']) {
    const store = fakeStorage();
    store.data.set(KEY, text);
    const s = session(store);
    assert.equal(s.restore(), false, text);
    assert.equal(s.race, null);
    assert.equal(s.storageError, 'unreadable');
  }
});

test('a browser storage that cannot be read is reported, not thrown', () => {
  const s = session({ getItem: () => { throw new Error('SecurityError'); } });
  assert.equal(s.restore(), false);
  assert.equal(s.storageError, 'unreadable');
});

test('a Probelauf does not lose real changes the browser refused to store', () => {
  const store = fakeStorage();
  const s = session(store);
  s.replace(sampleRace());
  store.setItem = () => {
    throw new Error('QuotaExceededError');
  };
  s.edit((r) => race.setTime(r, r.racers[0].id, 6834));
  s.startProbelauf(probeRace());
  s.endProbelauf();
  assert.equal(s.race.racers[0].time, 6834);
  assert.equal(s.changed, true);
});

test('a storage that refuses to write keeps the race in the page and says so', () => {
  const store = fakeStorage();
  let full = true;
  store.setItem = (key, value) => {
    if (full) throw new Error('QuotaExceededError');
    store.data.set(key, value);
  };
  const s = session(store);
  s.replace(sampleRace());
  s.edit((r) => race.setTime(r, r.racers[0].id, 6834));
  assert.equal(s.race.racers[0].time, 6834);
  assert.equal(s.storageError, 'writeFailed');
  full = false;
  s.edit((r) => race.setTime(r, r.racers[1].id, 6900));
  assert.equal(s.storageError, null);
  assert.equal(JSON.parse(store.data.get(KEY)).race.racers[0].time, 6834);
});

test('times typed after the last save show as changes and are not in the Renndatei', async () => {
  let clock = at(14, 0);
  const store = fakeStorage();
  const s = session(store, () => clock);
  s.replace(bigRace(130));
  for (const p of s.race.racers.slice(0, 120)) s.edit((r) => race.setTime(r, p.id, 6000));
  clock = at(14, 30);
  const env = downloadEnv();
  const saved = await storage.saveToFile(s, env);
  assert.deepStrictEqual(plain(saved),
    { name: 'Musikantenskirennen-2027-Renndatei-2027-01-23-1430.json', method: 'download' });
  assert.equal(s.changed, false);
  clock = at(14, 45);
  for (const p of s.race.racers.slice(120)) s.edit((r) => race.setTime(r, p.id, 7000));

  assert.equal(s.changed, true);
  assert.equal(s.lastSaved.getTime(), at(14, 30).getTime());

  // Browser data cleared, the file opened elsewhere.
  const elsewhere = session(fakeStorage());
  const opened = storage.parse(env.downloads[0].text);
  elsewhere.replace(opened.race, { saved: opened.savedAt });
  const times = elsewhere.race.racers.map((p) => p.time);
  assert.equal(times.filter((t) => t === 6000).length, 120);
  assert.equal(times.filter((t) => t === null).length, 10);
  assert.equal(elsewhere.lastSaved.getTime(), at(14, 30).getTime());
});

test('saving where the browser allows it writes one file in place and reuses it', async () => {
  let clock = at(14, 30);
  const s = session(fakeStorage(), () => clock);
  s.replace(sampleRace());
  const env = pickerEnv();
  const first = await storage.saveToFile(s, env);
  assert.deepStrictEqual(plain(first),
    { name: 'Musikantenskirennen-2027-Renndatei-2027-01-23-1430.json', method: 'inplace' });
  assert.equal(s.changed, false);
  assert.equal(s.lastSaved.getTime(), at(14, 30).getTime());

  s.edit((r) => race.setTime(r, r.racers[0].id, 6834));
  clock = at(15, 10);
  const second = await storage.saveToFile(s, env);
  assert.equal(second.name, first.name);
  assert.equal(env.picks, 1);
  assert.equal(env.written.length, 2);
  assert.equal(storage.parse(env.written[1].text).race.racers[0].time, 6834);
  assert.equal(s.lastSaved.getTime(), at(15, 10).getTime());
});

test('a cancelled save dialog leaves the race marked as changed', async () => {
  const s = session();
  s.replace(sampleRace());
  const env = {
    showSaveFilePicker: async () => {
      throw Object.assign(new Error('The user aborted a request.'), { name: 'AbortError' });
    },
  };
  assert.deepStrictEqual(plain(await storage.saveToFile(s, env)), { cancelled: true });
  assert.equal(s.changed, true);
  assert.equal(s.lastSaved, null);
  assert.equal(s.fileHandle, null);
});

test('a failing save is reported and leaves the race marked as changed', async () => {
  const s = session();
  s.replace(sampleRace());
  const env = { showSaveFilePicker: async () => ({ name: 'x.json',
    createWritable: async () => { throw Object.assign(new Error('denied'),
      { name: 'NotAllowedError' }); } }) };
  await assert.rejects(storage.saveToFile(s, env), { name: 'NotAllowedError' });
  assert.equal(s.changed, true);
  assert.equal(s.fileHandle, null);
});

test('after a save, replacing the race forgets the saved file so the next save asks again',
  async () => {
    const real = (s) => s.replace(sampleRace());
    const cases = {
      'opening another Renndatei': [real, (s) => {
        const opened = storage.parse(storage.serialize(bigRace(3), at(12, 0)));
        s.replace(opened.race, { saved: opened.savedAt });
      }],
      'creating a Startliste': [real, (s) => s.replace(sampleRace())],
      'starting a Probelauf': [real, (s) => s.startProbelauf(probeRace())],
      'ending a Probelauf': [(s) => {
        real(s);
        s.startProbelauf(probeRace());
      }, (s) => s.endProbelauf()],
    };
    for (const [what, [setUp, replace]] of Object.entries(cases)) {
      const s = session();
      setUp(s);
      const env = pickerEnv();
      await storage.saveToFile(s, env);
      assert.ok(s.fileHandle, what);
      replace(s);
      assert.equal(s.fileHandle, null, what);
      await storage.saveToFile(s, env);
      assert.equal(env.picks, 2, what);
    }
  });

test('replacing a race with unsaved changes needs a confirmation; a saved one does not', () => {
  const s = session();
  s.replace(sampleRace());
  assert.equal(s.needsConfirmation(), true);
  s.markSaved(at(14, 30));
  assert.equal(s.needsConfirmation(), false);
  s.edit((r) => race.setTime(r, r.racers[0].id, 6834));
  assert.equal(s.needsConfirmation(), true);
});

test('a Probelauf leaves the stored working copy untouched and ends with the real race back',
  async () => {
    const store = fakeStorage();
    const s = session(store);
    s.replace(sampleRace());
    s.markSaved(at(14, 30));
    s.edit((r) => race.setTime(r, r.racers[0].id, 6834));
    const real = plain(s.race);
    const stored = store.data.get(KEY);
    const writes = store.writes;

    s.startProbelauf(probeRace());
    assert.equal(s.probelauf, true);
    assert.equal(s.race.probelauf, true);
    assert.equal(s.needsConfirmation(), false);
    s.edit((r) => race.setTime(r, r.racers[0].id, 5000));
    s.replace(bigRace(4));
    assert.equal(s.needsConfirmation(), false);
    const opened = storage.parse(storage.serialize(bigRace(2), at(12, 0)));
    s.replace(opened.race, { saved: opened.savedAt });
    s.edit((r) => race.removeRacer(r, r.racers[0].id));
    await storage.saveToFile(s, downloadEnv());
    assert.equal(store.writes, writes);
    assert.equal(store.data.get(KEY), stored);

    s.endProbelauf();
    assert.equal(s.probelauf, false);
    assert.deepStrictEqual(plain(s.race), real);
    assert.equal(s.changed, true);
    assert.equal(s.lastSaved.getTime(), at(14, 30).getTime());
    assert.equal(store.data.get(KEY), stored);
    assert.equal(s.needsConfirmation(), true);
  });

test('a Probelauf started in a fresh browser ends without a race', () => {
  const store = fakeStorage();
  const s = session(store);
  s.restore();
  s.startProbelauf(probeRace());
  s.endProbelauf();
  assert.equal(s.race, null);
  assert.equal(s.probelauf, false);
  assert.equal(store.writes, 0);
});

test('persistent storage is asked for where the browser offers it', async () => {
  let asked = 0;
  const granted = await storage.requestPersistence({ storage: { persist: async () => {
    asked++;
    return true;
  } } });
  assert.equal(asked, 1);
  assert.equal(granted, true);
});

test('asking for persistent storage never fails', async () => {
  assert.equal(await storage.requestPersistence({}), false);
  assert.equal(await storage.requestPersistence(undefined), false);
  assert.equal(await storage.requestPersistence({ storage: { persist: async () => {
    throw new Error('nope');
  } } }), false);
  assert.equal(await storage.requestPersistence({ storage: { persist: () => {
    throw new Error('nope');
  } } }), false);
});
