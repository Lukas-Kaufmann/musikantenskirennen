import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { crc32 } from 'node:zlib';

import { load, root } from './load.mjs';

const MSK = load();
const { race, xlsx } = MSK;

const dataDir = join(root, 'tools', 'testdata');
const samples = readdirSync(join(dataDir, 'anmeldungen'))
  .filter((name) => name.endsWith('.txt'))
  .sort()
  .map((name) => ({ name, text: readFileSync(join(dataDir, 'anmeldungen', name), 'utf8') }));
const expected = JSON.parse(readFileSync(join(dataDir, 'startliste-expected.json'), 'utf8'));

const HEADER = { name: 'Musikantenskirennen 2027', date: '2027-01-23', place: 'Schoppernau',
  start: '10:00', judges: '' };
const COLUMNS = ['St.Nr', 'Name', 'Verein', 'Jhg.', 'Kap.', 'Ob.', 'Fähn.', 'NAS', 'NIZ', 'DIS',
  'Laufzeit', 'AP', 'Bonus', 'Gesamtzeit'];

const sampleRace = () => race.create(HEADER, MSK.anmeldungen.read(samples));

// A race with the given number of racers per category, start numbers running through them.
function raceWith(counts) {
  const racers = [];
  for (const [category, count] of Object.entries(counts)) {
    for (let i = 0; i < count; i++) {
      const number = racers.length + 1;
      racers.push({ number, name: `Fahrer ${number}`, club: 'MV Probe', year: 1980, category,
        roles: [] });
    }
  }
  return race.create(HEADER, { racers });
}

// Reads a stored zip back, checking that every local header agrees with the central directory.
function readZip(bytes) {
  const buf = Buffer.from(bytes);
  const end = buf.length - 22;
  assert.equal(buf.readUInt32LE(end), 0x06054b50, 'end of central directory');
  const count = buf.readUInt16LE(end + 10);
  assert.equal(buf.readUInt16LE(end + 8), count);
  const size = buf.readUInt32LE(end + 12);
  let at = buf.readUInt32LE(end + 16);
  assert.equal(at + size, end);
  const entries = [];
  let next = 0;
  for (let i = 0; i < count; i++) {
    assert.equal(buf.readUInt32LE(at), 0x02014b50, 'central directory header');
    const flags = buf.readUInt16LE(at + 8);
    const method = buf.readUInt16LE(at + 10);
    const crc = buf.readUInt32LE(at + 16);
    const compressed = buf.readUInt32LE(at + 20);
    const size = buf.readUInt32LE(at + 24);
    const nameLength = buf.readUInt16LE(at + 28);
    const extraLength = buf.readUInt16LE(at + 30);
    const commentLength = buf.readUInt16LE(at + 32);
    const offset = buf.readUInt32LE(at + 42);
    const name = buf.subarray(at + 46, at + 46 + nameLength);

    assert.equal(offset, next, 'entries follow one another');
    assert.equal(buf.readUInt32LE(offset), 0x04034b50, 'local file header');
    assert.equal(buf.readUInt16LE(offset + 6), flags);
    assert.equal(buf.readUInt16LE(offset + 8), method);
    assert.equal(buf.readUInt32LE(offset + 14), crc);
    assert.equal(buf.readUInt32LE(offset + 18), compressed);
    assert.equal(buf.readUInt32LE(offset + 22), size);
    const localName = buf.readUInt16LE(offset + 26);
    const localExtra = buf.readUInt16LE(offset + 28);
    assert.ok(buf.subarray(offset + 30, offset + 30 + localName).equals(name));
    const start = offset + 30 + localName + localExtra;
    const data = buf.subarray(start, start + compressed);
    next = start + compressed;

    entries.push({ name: name.toString('utf8'), flags, method, crc, compressed, size, data });
    at += 46 + nameLength + extraLength + commentLength;
  }
  assert.equal(next, buf.readUInt32LE(end + 16), 'central directory follows the entries');
  return entries;
}

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const unescape = (s) => s.replace(/&(amp|lt|gt|quot|apos);/g, (_, e) => ENTITIES[e]);
const attributes = (s) => Object.fromEntries(
  [...s.matchAll(/([\w:]+)="([^"]*)"/g)].map((m) => [m[1], unescape(m[2])]));
const section = (xml, tag) => new RegExp(`<${tag}\\b[^>]*>(.*?)</${tag}>`, 's').exec(xml)[1];

// The sheet's cells by reference ('A1'), each with its value and the style it resolves to.
function readWorkbook(bytes) {
  const files = new Map(readZip(bytes).map((e) => [e.name, e.data.toString('utf8')]));
  const styles = files.get('xl/styles.xml');
  const formats = new Map([...styles.matchAll(/<numFmt\b([^>]*)\/>/g)]
    .map((m) => attributes(m[1]))
    .map((a) => [a.numFmtId, a.formatCode]));
  formats.set('0', 'General');
  const fonts = [...section(styles, 'fonts').matchAll(/<font\b[^>]*>(.*?)<\/font>/gs)]
    .map((m) => ({ bold: /<b\/>/.test(m[1]), size: Number(/<sz val="([\d.]+)"/.exec(m[1])[1]) }));
  const xfs = [...section(styles, 'cellXfs').matchAll(/<xf\b([^>]*?)\/?>/g)]
    .map((m) => attributes(m[1]))
    .map((a) => ({ format: formats.get(a.numFmtId), ...fonts[Number(a.fontId)] }));

  const sheet = files.get('xl/worksheets/sheet1.xml');
  const cells = new Map();
  let last = 0;
  for (const row of sheet.matchAll(/<row\b([^>]*)>(.*?)<\/row>/gs)) {
    const r = Number(attributes(row[1]).r);
    assert.ok(r > last, `row ${r} after row ${last}`);
    last = r;
    for (const c of row[2].matchAll(/<c\b([^>]*?)(?:\/>|>(.*?)<\/c>)/gs)) {
      const a = attributes(c[1]);
      assert.equal(Number(/\d+$/.exec(a.r)[0]), r, `cell ${a.r} in row ${r}`);
      const content = c[2] ?? '';
      let value = null;
      if (a.t === 'inlineStr') value = unescape(/<t\b[^>]*>(.*?)<\/t>/s.exec(content)[1]);
      else if (/<v>/.test(content)) value = Number(/<v>(.*?)<\/v>/.exec(content)[1]);
      cells.set(a.r, { value, ...xfs[Number(a.s ?? 0)] });
    }
  }
  const cols = [...sheet.matchAll(/<col\b([^>]*)\/>/g)].map((m) => attributes(m[1]));
  return { files, sheet, cells, cols };
}

const value = (book, ref) => book.cells.get(ref)?.value ?? null;
const rowValues = (book, row, columns = 'ABCDEFG') =>
  [...columns].map((col) => value(book, `${col}${row}`));

test('crc32 gives the standard check value and agrees with zlib', () => {
  assert.equal(xlsx.crc32(new TextEncoder().encode('123456789')), 0xcbf43926);
  assert.equal(xlsx.crc32(new Uint8Array(0)), 0);
  const bytes = Uint8Array.from({ length: 1000 }, (_, i) => (i * 7919) % 256);
  assert.equal(xlsx.crc32(bytes), crc32(bytes));
  assert.equal(xlsx.crc32(new TextEncoder().encode('Fähnrich & Obmann')),
    crc32('Fähnrich & Obmann'));
});

test('a zip holds every file stored as given, with matching headers and CRCs', () => {
  const binary = Uint8Array.from({ length: 300 }, (_, i) => 255 - (i % 256));
  const entries = readZip(xlsx.zip([
    { name: 'a.txt', data: 'hello' },
    { name: 'dir/empty.txt', data: '' },
    { name: 'dir/bin', data: binary },
    { name: 'dir/Bär.xml', data: '<Bär/>' },
  ]));
  assert.deepStrictEqual(entries.map((e) => e.name), ['a.txt', 'dir/empty.txt', 'dir/bin',
    'dir/Bär.xml']);
  for (const e of entries) {
    assert.equal(e.method, 0, e.name);
    assert.equal(e.compressed, e.size, e.name);
    assert.equal(e.crc, crc32(e.data), e.name);
  }
  assert.equal(entries[0].data.toString('utf8'), 'hello');
  assert.equal(entries[1].size, 0);
  assert.ok(entries[2].data.equals(Buffer.from(binary)));
  assert.equal(entries[3].data.toString('utf8'), '<Bär/>');
  assert.equal(entries[0].flags & 0x800, 0, 'ASCII name without the UTF-8 flag');
  assert.equal(entries[3].flags & 0x800, 0x800, 'non-ASCII name with the UTF-8 flag');
});

test('the workbook has the parts Excel needs and one sheet named Startliste', () => {
  const entries = readZip(xlsx.workbook(sampleRace()));
  assert.deepStrictEqual(entries.map((e) => e.name).sort(), ['[Content_Types].xml',
    '_rels/.rels', 'xl/_rels/workbook.xml.rels', 'xl/styles.xml', 'xl/workbook.xml',
    'xl/worksheets/sheet1.xml']);
  for (const e of entries) assert.equal(e.crc, crc32(e.data), e.name);
  const workbook = entries.find((e) => e.name === 'xl/workbook.xml').data.toString('utf8');
  assert.deepStrictEqual([...workbook.matchAll(/<sheet\b[^>]*name="([^"]*)"/g)].map((m) => m[1]),
    ['Startliste']);
});

test('the sheet has the Startliste title, block titles and header rows of the old tool', () => {
  const book = readWorkbook(xlsx.workbook(sampleRace()));
  assert.deepStrictEqual(book.cells.get('A1'), { value: 'Startliste', format: 'General',
    bold: true, size: 14 });
  const blocks = [['Damen Alpin', 7, 9], ['Damen Snowboard', 159, 161],
    ['Herren Snowboard', 213, 215], ['Herren Alpin', 258, 259]];
  for (const [category, title, header] of blocks) {
    assert.deepStrictEqual(book.cells.get(`A${title}`), { value: category, format: 'General',
      bold: true, size: 12 });
    assert.deepStrictEqual(rowValues(book, header, 'ABCDEFGHIJKLMN'), COLUMNS);
    for (const col of 'ABCDEFGHIJKLMN') {
      assert.equal(book.cells.get(`${col}${header}`).bold, true, `${col}${header}`);
    }
  }
});

test('the first Damen Alpin racer is in row 10 and Herren Alpin starts at row 260', () => {
  const book = readWorkbook(xlsx.workbook(sampleRace()));
  const first = expected.racers[0];
  assert.deepStrictEqual(rowValues(book, 10), [first.number, first.name, first.club, first.year,
    null, null, null]);
  const herren = expected.racers.find((p) => p.category === 'Herren Alpin');
  assert.deepStrictEqual(rowValues(book, 260, 'ABCD'), [herren.number, herren.name, herren.club,
    herren.year]);
});

test('the racer cells of the sample race match the expected Startliste, row by row', () => {
  const book = readWorkbook(xlsx.workbook(sampleRace()));
  const firstRows = { 'Damen Alpin': 10, 'Damen Snowboard': 162, 'Herren Snowboard': 216,
    'Herren Alpin': 260 };
  for (const [category, first] of Object.entries(firstRows)) {
    const racers = expected.racers.filter((p) => p.category === category);
    racers.forEach((p, i) => {
      const flags = ['Kapellmeister', 'Obmann', 'Fähnrich']
        .map((role) => (p.roles.includes(role) ? 'x' : null));
      assert.deepStrictEqual(rowValues(book, first + i, 'ABCDEFGHIJKLMN'),
        [p.number, p.name, p.club, p.year, ...flags, null, null, null, null, null, null, null],
        `${category} row ${first + i}`);
    });
    assert.equal(value(book, `A${first + racers.length}`), null, `${category} ends`);
  }
});

test('each of the 14 columns has its Startliste width', () => {
  const book = readWorkbook(xlsx.workbook(sampleRace()));
  assert.deepStrictEqual(book.cols.map((c) => [Number(c.min), Number(c.max), Number(c.width)]),
    [6, 28, 32, 6, 5, 5, 5, 5, 5, 5, 10, 5, 8, 10].map((w, i) => [i + 1, i + 1, w]));
});

test('6834 hundredths is written as 68.34 / 86400 of a day, styled mm:ss.00', () => {
  const r = raceWith({ 'Damen Alpin': 3 });
  race.setTime(r, r.racers[1].id, 6834);
  const book = readWorkbook(xlsx.workbook(r));
  assert.deepStrictEqual(book.cells.get('K11'), { value: 68.34 / 86400, format: 'mm:ss.00',
    bold: false, size: 11 });
  assert.deepStrictEqual(rowValues(book, 11, 'HIJLMN'), [null, null, null, null, null, null]);
});

test('a racer without a time has an empty Laufzeit cell, still styled mm:ss.00', () => {
  const book = readWorkbook(xlsx.workbook(raceWith({ 'Damen Alpin': 1 })));
  assert.deepStrictEqual(book.cells.get('K10'), { value: null, format: 'mm:ss.00', bold: false,
    size: 11 });
});

test('a NIZ racer has x in column I and no Laufzeit', () => {
  const r = raceWith({ 'Herren Alpin': 2 });
  race.setStatus(r, r.racers[0].id, 'NIZ');
  const book = readWorkbook(xlsx.workbook(r));
  assert.deepStrictEqual(rowValues(book, 260, 'HIJK'), [null, 'x', null, null]);
});

test('NAS and DIS are marked in columns H and J; a time next to a status is kept', () => {
  const r = raceWith({ 'Herren Alpin': 2 });
  race.setStatus(r, r.racers[0].id, 'NAS');
  race.setTime(r, r.racers[1].id, 7012);
  race.setStatus(r, r.racers[1].id, 'DIS');
  const book = readWorkbook(xlsx.workbook(r));
  assert.deepStrictEqual(rowValues(book, 260, 'HIJK'), ['x', null, null, null]);
  assert.deepStrictEqual(rowValues(book, 261, 'HIJK'), [null, null, 'x', 70.12 / 86400]);
});

test('with 149 Damen Alpin racers the blocks stay in place', () => {
  const book = readWorkbook(xlsx.workbook(raceWith({ 'Damen Alpin': 149,
    'Damen Snowboard': 1 })));
  assert.equal(value(book, 'A158'), 149);
  assert.equal(value(book, 'A159'), 'Damen Snowboard');
  assert.equal(value(book, 'A162'), 150);
});

test('with 150 Damen Alpin racers every later block moves down by one row', () => {
  const book = readWorkbook(xlsx.workbook(raceWith({ 'Damen Alpin': 150, 'Damen Snowboard': 1,
    'Herren Snowboard': 1, 'Herren Alpin': 1 })));
  assert.equal(value(book, 'A159'), 150);
  for (const [category, title, header, first, number] of [['Damen Snowboard', 160, 162, 163, 151],
    ['Herren Snowboard', 214, 216, 217, 152], ['Herren Alpin', 259, 260, 261, 153]]) {
    assert.equal(value(book, `A${title}`), category);
    assert.equal(value(book, `A${header}`), 'St.Nr', category);
    assert.equal(value(book, `A${first}`), number, category);
  }
});

test('the racers of a category are in start number order', () => {
  const r = raceWith({ 'Damen Alpin': 3, 'Herren Alpin': 2 });
  race.addRacer(r, { name: 'Nachzüglerin', club: 'MV Probe', year: 2001,
    category: 'Damen Alpin', roles: ['Obmann'], number: 4 });
  race.updateRacer(r, r.racers[0].id, { number: 10 });
  const book = readWorkbook(xlsx.workbook(r));
  assert.deepStrictEqual([10, 11, 12, 13].map((row) => rowValues(book, row, 'ABF')), [
    [2, 'Fahrer 2', null], [3, 'Fahrer 3', null], [4, 'Nachzüglerin', 'x'],
    [10, 'Fahrer 1', null]]);
});

test('a racer without a Jahrgang has an empty Jhg. cell', () => {
  const r = raceWith({ 'Damen Alpin': 1 });
  race.updateRacer(r, r.racers[0].id, { year: null });
  assert.equal(value(readWorkbook(xlsx.workbook(r)), 'D10'), null);
});

test('&, <, quotes and umlauts in names come out intact', () => {
  const r = raceWith({ 'Damen Alpin': 1 });
  race.updateRacer(r, r.racers[0].id, { name: 'Anna & <Bär> "Österle"',
    club: 'MV Grüß & Co' });
  const book = readWorkbook(xlsx.workbook(r));
  assert.deepStrictEqual(rowValues(book, 10, 'BC'), ['Anna & <Bär> "Österle"', 'MV Grüß & Co']);
  assert.ok(book.sheet.includes('Anna &amp; &lt;Bär&gt; &quot;Österle&quot;'));
});

test('characters XML 1.0 does not allow are left out', () => {
  const r = raceWith({ 'Damen Alpin': 1 });
  race.updateRacer(r, r.racers[0].id, { name: 'Eva\u0007 Mus\ud800ter\ufffe',
    club: 'MV\u0000 Probe' });
  const book = readWorkbook(xlsx.workbook(r));
  assert.deepStrictEqual(rowValues(book, 10, 'BC'), ['Eva Muster', 'MV Probe']);
  assert.ok(!/[\u0000-\u0008\ud800-\udfff\ufffe]/.test(book.sheet));
});

test('an empty race still gives the titles and header rows', () => {
  const book = readWorkbook(xlsx.workbook(race.create(HEADER, { racers: [] })));
  assert.equal(value(book, 'A1'), 'Startliste');
  assert.equal(value(book, 'A258'), 'Herren Alpin');
  assert.equal(value(book, 'A260'), null);
});

test('the file name carries the race year, else the given date\'s year', () => {
  const r = raceWith({ 'Damen Alpin': 1 });
  const today = new Date(2026, 11, 14);
  assert.equal(xlsx.fileName(r, today), 'Musikantenskirennen-2027-Startliste.xlsx');
  race.updateHeader(r, { date: '' });
  assert.equal(xlsx.fileName(r, today), 'Musikantenskirennen-2026-Startliste.xlsx');
});

test('a Probelauf export is named as such', () => {
  const r = raceWith({ 'Damen Alpin': 1 });
  r.probelauf = true;
  assert.equal(xlsx.fileName(r, new Date(2026, 11, 14)),
    'Musikantenskirennen-Probelauf-Startliste.xlsx');
});
