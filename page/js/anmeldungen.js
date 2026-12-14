// Turns the registration e-mails of the website form into the Startliste: racers with start
// numbers, the numbers left free per category for late entries, and a Hinweis for anything that
// needs a human decision. A port of the former tools/startliste.py (in git history), held to the
// results that script gave for the sample e-mails (tools/testdata/startliste-expected.json).
(function (MSK) {
  'use strict';

  // Category, title row, first and last racer row of its block in the old tool's Startliste.
  // The old macros read exactly these rows.
  const BLOCKS = [
    { category: 'Damen Alpin', title: 7, first: 10, last: 158 },
    { category: 'Damen Snowboard', title: 159, first: 162, last: 211 },
    { category: 'Herren Snowboard', title: 213, first: 216, last: 255 },
    { category: 'Herren Alpin', title: 258, first: 260, last: 523 },
  ];
  const CATEGORIES = BLOCKS.map((b) => b.category);
  const HEADER = ['St.Nr', 'Name', 'Verein', 'Jhg.', 'Kap.', 'Ob.', 'Fähn.', 'NAS', 'NIZ', 'DIS',
    'Laufzeit', 'AP', 'Bonus', 'Gesamtzeit'];
  const ROLES = ['Kapellmeister', 'Obmann', 'Fähnrich']; // in column order E, F, G
  // Start numbers kept free after each category, so late entries get a number in their
  // category's range.
  const LATE_ENTRIES = 10;

  // Python's whitespace, line breaks, digits and word characters differ from JavaScript's \s,
  // line terminators, \d and \w; spelled out so the e-mails split as the script splits them.
  const WS = '\\t\\n\\v\\f\\r\\x1c-\\x20\\x85\\xa0\\u1680\\u2000-\\u200a\\u2028\\u2029\\u202f'
    + '\\u205f\\u3000';
  const SPACES = new RegExp(`[${WS}]+`, 'u');
  const LINE_BREAK = /\r\n|[\n\v\f\r\x1c-\x1e\x85\u2028\u2029]/;
  const DIGIT = /^\p{Nd}$/u;
  const NON_WORD = /[^\p{L}\p{N}]/gu;

  // Club names that differ only in case, spaces or punctuation share this key.
  const clubKey = (club) => casefold(club).replace(NON_WORD, '');

  // "Key: value"; tolerates the leading space the form puts before the first field and "> "
  // quoting from forwarded mails.
  const FIELD = new RegExp(`^[${WS}>]*([^:]+?)[${WS}]*:[ \\t]*(.*?)[${WS}]*$`, 'su');
  const STAMP = new RegExp(`Datum/Uhrzeit:[${WS}]*`
    + '(\\p{Nd}{4}-\\p{Nd}{2}-\\p{Nd}{2} \\p{Nd}{2}:\\p{Nd}{2}:\\p{Nd}{2})', 'u');
  const RACER = /^Teilnehmer \p{Nd}+$/u;
  const YEAR = /^(?:19|20)\p{Nd}{2}$/u;

  function splitlines(text) {
    const lines = text.split(LINE_BREAK);
    if (lines[lines.length - 1] === '') lines.pop();
    return lines;
  }

  function words(s) {
    return s.split(SPACES).filter(Boolean);
  }

  // Python's str.casefold(). Upper- then lower-casing folds the same, except that Python keeps
  // the dotless ı, turns ẞ into "ss" and has no final ς.
  function casefold(s) {
    return s.replace(/[^ı]+/g, (part) => part.toUpperCase().toLowerCase())
      .replace(/ß/g, 'ss')
      .replace(/ς/g, 'σ');
  }

  // Python compares strings by code point, JavaScript by UTF-16 unit.
  function byCodePoint(a, b) {
    const x = Array.from(a);
    const y = Array.from(b);
    for (let i = 0; i < x.length && i < y.length; i++) {
      if (x[i] !== y[i]) return x[i].codePointAt(0) - y[i].codePointAt(0);
    }
    return x.length - y.length;
  }

  // Python's int() takes the digits of any script. Unicode lays them out as runs of 0 to 9, some
  // back to back, so a digit's value is its distance from the start of the run, modulo 10.
  function decimal(digits) {
    let n = 0;
    for (const ch of digits) {
      const cp = ch.codePointAt(0);
      let run = 0;
      while (DIGIT.test(String.fromCodePoint(cp - run - 1))) run++;
      n = n * 10 + (run % 10);
    }
    return n;
  }

  // Order-insensitive: the old Startliste has names both first name first and surname first.
  function nameKey(name) {
    return words(casefold(name)).sort(byCodePoint).join(' ');
  }

  function person(name, where, reg) {
    return { name, where, reg, fields: new Map(), club: '', year: null, category: null,
      roles: new Set(), number: null };
  }

  function parse(source) {
    const text = source.text.replace(/^\ufeff/, '').normalize('NFC');
    const regs = [];
    let reg = null;
    let target = null;
    splitlines(text).forEach((line, i) => {
      const where = { source: source.name, line: i + 1 };
      let m;
      if (reg && (m = STAMP.exec(line))) {
        reg.stamp = m[1];
        return;
      }
      if (!(m = FIELD.exec(line))) return;
      const key = m[1];
      const value = words(m[2]).join(' ');
      if (key === 'Musikverein') {
        reg = { club: value, where, stamp: null, racers: [], officials: new Map() };
        target = null;
        regs.push(reg);
      } else if (reg === null) {
        return;
      } else if (RACER.test(key)) {
        target = person(value, where, reg);
        reg.racers.push(target);
      } else if (ROLES.includes(key) || key === 'Mannschaftsführer') {
        target = person(value, where, reg);
        reg.officials.set(key, target);
      } else if (target !== null) {
        target.fields.set(key, value);
      }
    });
    return regs;
  }

  // Fills in year, category and roles; drops empty form slots and racers without category.
  function checkRegistration(reg, warn) {
    if (!reg.club) warn('noClub', {}, reg.where, reg);
    const racers = [];
    for (const p of reg.racers) {
      const year = p.fields.get('Jahrgang') ?? '';
      if (!p.name) {
        if (year) warn('slotWithoutName', { year }, p.where, reg);
        continue;
      }
      p.club = reg.club;
      if (YEAR.test(year)) p.year = decimal(year);
      else warn('badYear', { name: p.name, value: year }, p.where, reg);
      const initial = casefold(p.fields.get('Geschlecht') ?? '').charAt(0);
      const sex = initial === 'w' ? 'Damen' : initial === 'm' ? 'Herren' : null;
      const klasse = casefold(p.fields.get('Klasse') ?? '');
      const disc = klasse.includes('snowboard') ? 'Snowboard'
        : klasse.includes('alpin') ? 'Alpin' : null;
      if (sex && disc) {
        p.category = `${sex} ${disc}`;
        racers.push(p);
      } else {
        warn('unknownClass', { name: p.name, sex: p.fields.get('Geschlecht') ?? null,
          klasse: p.fields.get('Klasse') ?? null }, p.where, reg);
      }
    }
    reg.racers = racers;

    for (const role of ROLES) {
      const o = reg.officials.get(role);
      if (!o || !o.name) continue;
      const match = racers.filter((p) => nameKey(p.name) === nameKey(o.name));
      if (!match.length) {
        warn('officialNotRacer', { role, name: o.name }, o.where, reg);
        continue;
      }
      match[0].roles.add(role);
      const year = o.fields.get('Jahrgang');
      if (year && match[0].year && year !== String(match[0].year)) {
        warn('officialYearMismatch', { role, name: o.name, year, racerYear: match[0].year },
          o.where, reg);
      }
    }
  }

  function group(items, keyOf) {
    const groups = new Map();
    for (const item of items) {
      const key = keyOf(item);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(item);
    }
    return groups;
  }

  const place = (where) => ({ source: where.source, line: where.line });

  function checkAcross(regs, warn) {
    const byClub = group(regs, (reg) => reg.club);
    for (const [club, same] of byClub) {
      if (same.length > 1) {
        warn('clubTwice', { club, count: same.length, places: same.map((r) => place(r.where)) },
          same[1].where, same[1]);
      }
      const count = same.reduce((n, r) => n + r.racers.length, 0);
      if (count < 5) warn('teamTooSmall', { club, count }, same[0].where, same[0]);
    }

    const spellings = group(byClub.keys(), clubKey);
    for (const names of spellings.values()) {
      if (names.length > 1) warn('similarClubs', { names: names.sort(byCodePoint) }, null, null);
    }

    const seen = group(regs.flatMap((reg) => reg.racers), (p) => `${nameKey(p.name)}\n${p.year}`);
    for (const same of seen.values()) {
      if (same.length > 1) {
        warn('duplicateRacer', { name: same[0].name, year: same[0].year, count: same.length,
          places: same.map((p) => place(p.where)) }, same[1].where, same[1].reg);
      }
    }
  }

  // Start numbers per category; teams take turns, in registration order. Numbers are left free
  // after each category but the last, whose late entries simply follow on.
  function assignNumbers(regs) {
    let number = 0;
    const lists = {};
    const free = {};
    for (const category of CATEGORIES) {
      const teams = regs.map((reg) => reg.racers.filter((p) => p.category === category));
      const longest = Math.max(0, ...teams.map((t) => t.length));
      const order = [];
      for (let i = 0; i < longest; i++) {
        for (const t of teams) if (i < t.length) order.push(t[i]);
      }
      for (const p of order) p.number = ++number;
      lists[category] = order;
      if (category !== CATEGORIES[CATEGORIES.length - 1]) {
        free[category] = [number + 1, number + LATE_ENTRIES];
        number += LATE_ENTRIES;
      }
    }
    return { lists, free };
  }

  // The old tool's blocks have fixed rows; the Excel export pushes later blocks down instead.
  function checkBlocks(lists, warn) {
    for (const { category, first, last } of BLOCKS) {
      const capacity = last - first + 1;
      const count = lists[category].length;
      if (count > capacity) warn('blockFull', { category, count, capacity }, null, null);
    }
  }

  // `sources`: [{ name, text }], name being the file name, or '' for pasted text.
  function read(sources) {
    const hints = [];
    const warn = (kind, params, where, reg) => hints.push({
      kind,
      params,
      source: where ? where.source : '',
      line: where ? where.line : null,
      club: reg ? reg.club : null,
      stamp: reg ? reg.stamp : null,
    });

    const regs = sources.flatMap((source) => parse(source));
    if (!regs.length) {
      return { registrations: [], racers: [], free: {}, hints: [], error: 'noRegistration' };
    }
    for (const reg of regs) {
      if (reg.stamp === null) warn('noStamp', { club: reg.club }, reg.where, reg);
    }
    // Stable: ties keep input order.
    regs.sort((a, b) => (a.stamp === null) - (b.stamp === null)
      || byCodePoint(a.stamp ?? '', b.stamp ?? ''));

    for (const reg of regs) checkRegistration(reg, warn);
    checkAcross(regs, warn);
    const { lists, free } = assignNumbers(regs);
    checkBlocks(lists, warn);

    return {
      registrations: regs.map((r) => ({ club: r.club, stamp: r.stamp, source: r.where.source,
        line: r.where.line, count: r.racers.length })),
      racers: CATEGORIES.flatMap((category) => lists[category].map((p) => ({
        number: p.number, name: p.name, club: p.club, year: p.year, category: p.category,
        roles: ROLES.filter((role) => p.roles.has(role)),
      }))),
      free,
      hints,
      error: null,
    };
  }

  MSK.anmeldungen = { read, CATEGORIES, BLOCKS, ROLES, HEADER, LATE_ENTRIES, nameKey, casefold,
    clubKey };
})(window.MSK);
