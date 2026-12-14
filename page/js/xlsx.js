// The Excel export: the racers as an .xlsx in the old tool's Startliste layout, with times and
// statuses, so the rows paste into the old .xlsm. Always German. Written by hand as a minimal
// workbook in an uncompressed zip, so the page needs no Excel library.
(function (MSK) {
  'use strict';

  const { BLOCKS, HEADER, ROLES } = MSK.anmeldungen;
  const { STATUSES } = MSK.race;
  const WIDTHS = [6, 28, 32, 6, 5, 5, 5, 5, 5, 5, 10, 5, 8, 10];
  const DATE = /^(\d{4})-\d{2}-\d{2}$/;
  // Indexes into cellXfs in styles.xml.
  const BOLD = 1;
  const TITLE = 2;
  const BLOCK_TITLE = 3;
  const LAUFZEIT = 4;

  const encoder = new TextEncoder();

  const CRC_TABLE = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    CRC_TABLE[n] = c;
  }

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    return (crc ^ 0xffffffff) >>> 0;
  }

  // `files`: [{ name, data }], data a string (written as UTF-8) or bytes. Stored, not compressed.
  function zip(files) {
    const DOS_DATE = (1 << 5) | 1; // 1980-01-01
    const entries = files.map(({ name, data }) => {
      const nameBytes = encoder.encode(name);
      const bytes = typeof data === 'string' ? encoder.encode(data) : data;
      const utf8 = nameBytes.some((b) => b >= 0x80) ? 0x800 : 0;
      return { nameBytes, bytes, flags: utf8, crc: crc32(bytes) };
    });
    const localSize = entries.reduce((n, e) => n + 30 + e.nameBytes.length + e.bytes.length, 0);
    const centralSize = entries.reduce((n, e) => n + 46 + e.nameBytes.length, 0);
    const out = new Uint8Array(localSize + centralSize + 22);
    const view = new DataView(out.buffer);
    let at = 0;
    const u16 = (v) => { view.setUint16(at, v, true); at += 2; };
    const u32 = (v) => { view.setUint32(at, v, true); at += 4; };
    const put = (bytes) => { out.set(bytes, at); at += bytes.length; };
    // Fields both headers share, from "version needed" to the extra field length.
    const common = (e) => {
      u16(20);
      u16(e.flags);
      u16(0); // stored
      u16(0); // time 00:00
      u16(DOS_DATE);
      u32(e.crc);
      u32(e.bytes.length);
      u32(e.bytes.length);
      u16(e.nameBytes.length);
      u16(0);
    };

    for (const e of entries) {
      e.offset = at;
      u32(0x04034b50);
      common(e);
      put(e.nameBytes);
      put(e.bytes);
    }
    for (const e of entries) {
      u32(0x02014b50);
      u16(20);
      common(e);
      u16(0); // comment length
      u16(0); // disk number
      u16(0); // internal attributes
      u32(0); // external attributes
      u32(e.offset);
      put(e.nameBytes);
    }
    u32(0x06054b50);
    u16(0);
    u16(0);
    u16(entries.length);
    u16(entries.length);
    u32(centralSize);
    u32(localSize);
    u16(0);
    return out;
  }

  const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  const MAIN = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const PACKAGE_REL = 'http://schemas.openxmlformats.org/package/2006/relationships';
  const TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml';

  const CONTENT_TYPES = '<Types '
    + 'xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default '
    + 'Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
    + '<Default Extension="xml" ContentType="application/xml"/>'
    + `<Override PartName="/xl/workbook.xml" ContentType="${TYPE}.sheet.main+xml"/>`
    + `<Override PartName="/xl/worksheets/sheet1.xml" ContentType="${TYPE}.worksheet+xml"/>`
    + `<Override PartName="/xl/styles.xml" ContentType="${TYPE}.styles+xml"/>`
    + '</Types>';
  const ROOT_RELS = `<Relationships xmlns="${PACKAGE_REL}">`
    + `<Relationship Id="rId1" Type="${REL}/officeDocument" Target="xl/workbook.xml"/>`
    + '</Relationships>';
  const WORKBOOK = `<workbook xmlns="${MAIN}" xmlns:r="${REL}"><sheets>`
    + '<sheet name="Startliste" sheetId="1" r:id="rId1"/></sheets></workbook>';
  const WORKBOOK_RELS = `<Relationships xmlns="${PACKAGE_REL}">`
    + `<Relationship Id="rId1" Type="${REL}/worksheet" Target="worksheets/sheet1.xml"/>`
    + `<Relationship Id="rId2" Type="${REL}/styles" Target="styles.xml"/>`
    + '</Relationships>';
  const font = (size, bold) => `<font>${bold ? '<b/>' : ''}<sz val="${size}"/>`
    + '<name val="Calibri"/><family val="2"/></font>';
  const STYLES = `<styleSheet xmlns="${MAIN}">`
    + '<numFmts count="1"><numFmt numFmtId="164" formatCode="mm:ss.00"/></numFmts>'
    + `<fonts count="4">${font(11, false)}${font(11, true)}${font(14, true)}${font(12, true)}`
    + '</fonts>'
    + '<fills count="2"><fill><patternFill patternType="none"/></fill>'
    + '<fill><patternFill patternType="gray125"/></fill></fills>'
    + '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>'
    + '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>'
    + '</cellStyleXfs>'
    + '<cellXfs count="5">'
    + '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'
    + '<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>'
    + '<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>'
    + '<xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1"/>'
    + '<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>'
    + '</cellXfs>'
    + '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>'
    + '</styleSheet>';

  const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
  const NOT_XML = /[^\t\n\r\x20-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu;

  function xmlEscape(text) {
    return String(text).replace(NOT_XML, '').replace(/[&<>"]/g, (c) => ENTITIES[c]);
  }

  const column = (col) => String.fromCharCode(64 + col);

  function cell(ref, value, style) {
    const s = style ? ` s="${style}"` : '';
    if (value === null || value === undefined || value === '') {
      return style ? `<c r="${ref}"${s}/>` : '';
    }
    if (typeof value === 'number') return `<c r="${ref}"${s}><v>${value}</v></c>`;
    return `<c r="${ref}"${s} t="inlineStr"><is><t xml:space="preserve">${xmlEscape(value)}</t></is>`
      + '</c>';
  }

  // `values`: one per column from A; null leaves the cell out.
  function row(r, values, style) {
    const cells = values.map((v) => (Array.isArray(v) ? v : [v, style]))
      .map(([v, s], i) => cell(`${column(i + 1)}${r}`, v, s))
      .join('');
    return `<row r="${r}">${cells}</row>`;
  }

  function racerRow(r, p) {
    const flag = (on) => (on ? 'x' : null);
    return row(r, [p.number, p.name, p.club, p.year,
      ...ROLES.map((role) => flag(p.roles.includes(role))),
      ...STATUSES.map((status) => flag(p.status === status)),
      // Styled even when empty: the old macro rejects Laufzeit cells in any other format.
      [p.time === null ? null : p.time / 100 / 86400, LAUFZEIT]]);
  }

  function sheet(race) {
    const rows = [row(1, ['Startliste'], TITLE)];
    let shift = 0; // pushes later blocks down when a category outgrows its block
    for (const { category, title, first, last } of BLOCKS) {
      const racers = race.racers.filter((p) => p.category === category)
        .sort((a, b) => a.number - b.number);
      rows.push(row(title + shift, [category], BLOCK_TITLE));
      rows.push(row(first - 1 + shift, HEADER, BOLD));
      racers.forEach((p, i) => rows.push(racerRow(first + shift + i, p)));
      shift += Math.max(0, racers.length - (last - first + 1));
    }
    const cols = WIDTHS.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" `
      + 'customWidth="1"/>').join('');
    return `<worksheet xmlns="${MAIN}"><cols>${cols}</cols><sheetData>${rows.join('')}`
      + '</sheetData></worksheet>';
  }

  // The .xlsx file's bytes.
  function workbook(race) {
    return zip([
      { name: '[Content_Types].xml', data: XML + CONTENT_TYPES },
      { name: '_rels/.rels', data: XML + ROOT_RELS },
      { name: 'xl/workbook.xml', data: XML + WORKBOOK },
      { name: 'xl/_rels/workbook.xml.rels', data: XML + WORKBOOK_RELS },
      { name: 'xl/styles.xml', data: XML + STYLES },
      { name: 'xl/worksheets/sheet1.xml', data: XML + sheet(race) },
    ]);
  }

  // `date`: today, for a race without a date.
  function fileName(race, date) {
    if (race.probelauf) return 'Musikantenskirennen-Probelauf-Startliste.xlsx';
    const m = DATE.exec(race.header.date);
    return `Musikantenskirennen-${m ? m[1] : date.getFullYear()}-Startliste.xlsx`;
  }

  MSK.xlsx = { workbook, fileName, zip, crc32 };
})(window.MSK);
