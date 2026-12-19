// The printouts: Starterliste, Zielblatt, Kontrollliste and Ergebnisse as HTML for the print area.
// Always German, whatever the page language: they go to the start, the finish and the clubs.
(function (MSK) {
  'use strict';

  const esc = MSK.core.escapeHtml;
  const { format } = MSK.time;
  const { CATEGORIES } = MSK.anmeldungen;

  const col = (label, cls = '') => ({ label, cls });
  const NR = col('St.Nr', 'num');
  const NAME = col('Name');
  const CLUB = col('Verein');

  const byNumber = (racers) => [...racers].sort((a, b) => a.number - b.number);
  const time = (h) => (h === null ? '' : format(h));

  function date(text) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
    return m ? `${m[3]}.${m[2]}.${m[1]}` : text;
  }

  // Values as typed, without labels: older race data already carries them ("Start: 10:30").
  function raceHead(race, extra = []) {
    const h = race.header;
    const values = [date(h.date), h.place, h.start, h.judges].map((v) => v.trim()).filter(Boolean);
    return '<div class="race">'
      + (race.probelauf ? '<div class="probelauf">PROBELAUF</div>' : '')
      + `<div class="name">${esc(h.name.trim() || 'Musikantenskirennen')}</div>`
      + (values.length ? `<div class="meta">${esc(values.join(' · '))}</div>` : '')
      + extra.map((line) => `<div class="meta">${esc(line)}</div>`).join('')
      + '</div>';
  }

  const cell = (c, value, tag = 'td') =>
    `<${tag}${c.cls ? ` class="${c.cls}"` : ''}>${value}</${tag}>`;
  const row = (columns, values) => `<tr>${values.map((v, i) => cell(columns[i], v)).join('')}</tr>`;
  const rows = (columns, list) =>
    `<tbody>${list.map((values) => row(columns, values)).join('')}</tbody>`;

  // One page or more: the table header repeats on every printed page, so each one carries the
  // race header and the list title. `body` is the escaped <tbody> markup.
  function page(head, title, columns, body) {
    const labels = columns.some((c) => c.label)
      ? `<tr>${columns.map((c) => cell(c, esc(c.label), 'th')).join('')}</tr>` : '';
    return '<section><table><thead>'
      + `<tr><th colspan="${columns.length}">${head}`
      + `<div class="title">${esc(title)}</div></th></tr>`
      + `${labels}</thead>${body}</table></section>`;
  }

  const printout = (kind, pages) => `<div class="printout ${kind}">${pages.join('')}</div>`;

  const WEEKDAYS = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag',
    'Samstag'];

  // "Samstag, 30.01.2027", the way the old Excel tool's header showed the race date.
  function longDate(text) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
    if (!m) return text;
    const weekday = WEEKDAYS[new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).getDay()];
    return `${weekday}, ${m[3]}.${m[2]}.${m[1]}`;
  }

  // The old Excel tool's header, centred: race name, then date, place and start time. Older race
  // data has the label in the start time already ("Start: 10:30").
  function excelHead(race) {
    const h = race.header;
    const start = h.start.trim();
    const lines = [longDate(h.date.trim()), h.place.trim(),
      start && !/^start\b/i.test(start) ? `Start: ${start}` : start].filter(Boolean);
    return '<div class="kopf">'
      + `<div class="name">${esc(h.name.trim() || 'Musikantenskirennen')}</div>`
      + lines.map((line) => `<div>${esc(line)}</div>`).join('')
      + '</div>';
  }

  // A table in the old tool's look, its title above it. Title and column labels repeat when it
  // runs onto the next page. `columns` are [label, width class]; `cells` are escaped markup.
  function excelTable(title, columns, cells, race) {
    const mark = race.probelauf ? '<span class="probelauf">PROBELAUF</span>' : '';
    const td = (value, i) => `<td${['nr', 'year'].includes(columns[i][1]) ? ' class="num"' : ''}>`
      + `${value}</td>`;
    return '<table>'
      + `<colgroup>${columns.map(([, cls]) => `<col class="${cls}">`).join('')}</colgroup>`
      + `<thead><tr class="group"><th colspan="${columns.length}">${esc(title)}${mark}</th></tr>`
      + `<tr>${columns.map(([label]) => `<th>${label}</th>`).join('')}</tr></thead>`
      + `<tbody>${cells.map((values) => `<tr>${values.map(td).join('')}</tr>`).join('')}</tbody>`
      + '</table>';
  }

  // The columns of the old tool's Starterliste, with the class that sets their width.
  const STARTER = [['St.Nr.', 'nr'], ['Name', 'name'], ['Verein', 'club'], ['Jhg', 'year'],
    ['NAS', 'mark'], ['NIZ', 'mark'], ['DIS', 'mark'], ['Laufzeit', 'time']];

  // Looks like the Starterliste of the old Excel tool, which the team knows: the header once,
  // then the categories one after another, NAS, NIZ, DIS and Laufzeit left empty.
  function starterliste(race) {
    return printout('starterliste', ['<section>' + excelHead(race) + CATEGORIES
      .map((category) => [category, byNumber(race.racers.filter((p) => p.category === category))])
      .filter(([, racers]) => racers.length)
      .map(([category, racers]) => excelTable(category, STARTER, racers.map((p) =>
        [esc(p.number), esc(p.name), esc(p.club), esc(p.year), '', '', '', '']), race))
      .join('') + '</section>']);
  }

  // Laufzeit first, in the order step 3 asks for it.
  const ZIEL = [['St.Nr.', 'nr'], ['Name', 'name'], ['Verein', 'club'], ['Laufzeit', 'time'],
    ['NAS', 'mark'], ['NIZ', 'mark'], ['DIS', 'mark']];

  // In the old tool's look like the Starterliste, but one list in St.Nr order, with rows tall
  // enough to write a time by hand.
  function zielblatt(race) {
    return printout('zielblatt', ['<section>' + excelHead(race)
      + excelTable('Zielblatt', ZIEL, byNumber(race.racers).map((p) =>
        [esc(p.number), esc(p.name), esc(p.club), '', '', '', '']), race)
      + '</section>']);
  }

  function kontrollliste(race) {
    const columns = [NR, NAME, CLUB, col('Zeit', 'time')];
    return printout('kontrollliste', [page(raceHead(race), 'Kontrollliste', columns, rows(columns,
      byNumber(race.racers).map((p) => [esc(p.number), esc(p.name), esc(p.club),
        esc(p.status ?? time(p.time))])))]);
  }

  const RANKED = [col('Rang', 'num'), NR, NAME, CLUB, col('Jg.', 'num'), col('Laufzeit', 'time'),
    col('AP', 'num'), col('Bonus', 'time'), col('Gesamtzeit', 'time')];
  const rankedRow = (e) => [esc(e.rank), esc(e.number), esc(e.name), esc(e.club), esc(e.year),
    time(e.time), esc(e.points), time(e.bonus), time(e.total)];

  const OUT = [NR, NAME, CLUB, col('Klasse'), col('Status')];
  const RUN = [col('Rang', 'num'), NR, NAME, CLUB, col('Klasse'), col('Laufzeit', 'time')];
  const TEAM = [col('Rang', 'num'), NR, col('Verein / Name'), col('Zeit', 'time')];

  function team(t) {
    return '<tbody class="team">'
      + `<tr class="club"><td class="num">${esc(t.rank)}</td><td colspan="2">${esc(t.club)}</td>`
      + `<td class="time">${time(t.total)}</td></tr>`
      + t.rows.map((e) => row(TEAM, ['', esc(e.number), esc(e.name), time(e.total)])).join('')
      + '</tbody>';
  }

  function teams(list) {
    const ranked = list.filter((t) => t.rank !== null);
    const unranked = list.filter((t) => t.rank === null);
    return ranked.map(team).join('')
      + (unranked.length ? `<tbody><tr class="subhead"><td colspan="${TEAM.length}">`
        + 'ohne Wertung (weniger als 5 gewertete Läufer)</td></tr></tbody>' : '')
      + unranked.map(team).join('');
  }

  function openItem(item, race) {
    const p = item.params;
    switch (item.kind) {
      case 'noTime': return `St.Nr ${p.number} ${p.name}: keine Zeit und kein NAS, NIZ oder DIS`;
      case 'zeroTime': return `St.Nr ${p.number} ${p.name}: Laufzeit 0:00`;
      case 'noYear': return `St.Nr ${p.number} ${p.name}: Jahrgang fehlt`;
      case 'similarClubs': return `Ähnliche Vereinsnamen: ${p.names.join(', ')}`;
      case 'duplicateNumber': return `St.Nr ${p.number} ist mehrfach vergeben: `
        + item.ids.map((id) => MSK.race.racer(race, id).name).join(', ');
    }
  }

  function ergebnisse(race) {
    const result = MSK.rules.evaluate(race);
    const open = MSK.checks.openItems(race);
    const best = result.best
      ? `Bestzeit: ${format(result.best.time)} (St.Nr ${result.best.number})` : 'Bestzeit: –';
    const head = raceHead(race, [`${best} · Stichjahrgang: ${result.cutoff ?? '–'}`]);
    const ranked = (title, list) => page(head, title, RANKED, rows(RANKED, list.map(rankedRow)));

    const pages = [
      ...result.categories.filter((c) => c.rows.length).map((c) => ranked(c.category, c.rows)),
      ...result.roles.filter((r) => r.rows.length).map((r) => ranked(r.role, r.rows)),
    ];
    if (result.out.length) {
      pages.push(page(head, 'Nicht am Start, nicht im Ziel, disqualifiziert', OUT, rows(OUT,
        result.out.map((p) => [esc(p.number), esc(p.name), esc(p.club), esc(p.category),
          esc(p.status)]))));
    }
    if (result.runList.length) {
      pages.push(page(head, 'Laufzeitwertung', RUN, rows(RUN, result.runList.map((e) =>
        [esc(e.rank), esc(e.number), esc(e.name), esc(e.club), esc(e.category), time(e.time)]))));
    }
    if (result.teams.length) {
      pages.push(page(head, 'Mannschaftswertung', TEAM, teams(result.teams)));
    }
    if (open.length) {
      const columns = [col('')];
      pages.push(page(head, 'Offene Punkte', columns,
        rows(columns, open.map((item) => [esc(openItem(item, race))]))));
    }
    return printout('ergebnisse', pages);
  }

  // Browser only: the print CSS shows the print area alone, and only while `printing` is set, so
  // a later Ctrl+P prints a hint instead of this printout, which may be outdated by then.
  function show(html) {
    const today = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    // The print date at the bottom right of every page, as the old Excel tool printed it.
    document.getElementById('print-date').textContent = '@page { @bottom-right { content: "'
      + `${pad(today.getDate())}.${pad(today.getMonth() + 1)}.${today.getFullYear()}"; } }`;
    document.getElementById('print-area').innerHTML = html;
    document.body.classList.add('printing');
    window.addEventListener('afterprint', () => document.body.classList.remove('printing'),
      { once: true });
    window.print();
  }

  MSK.print = { starterliste, zielblatt, kontrollliste, ergebnisse, show };
})(window.MSK);
