// The printouts: Starterliste, Zielblatt, Kontrollliste and Ergebnisse as HTML for the print area.
// Always German, whatever the page language: they go to the start, the finish and the clubs.
// They look like the old Excel tool's printouts, which the team and the clubs know.
(function (MSK) {
  'use strict';

  const esc = MSK.core.escapeHtml;
  const { format } = MSK.time;
  const { CATEGORIES } = MSK.anmeldungen;

  const byNumber = (racers) => [...racers].sort((a, b) => a.number - b.number);
  const time = (h) => (h === null ? '' : format(h));

  const printout = (kind, sections) => `<div class="printout ${kind}">`
    + `${sections.map((s) => `<section>${s}</section>`).join('')}</div>`;

  const WEEKDAYS = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag',
    'Samstag'];

  // "Samstag, 30.01.2027", the way the old tool's header showed the race date.
  function longDate(text) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
    if (!m) return text;
    const weekday = WEEKDAYS[new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).getDay()];
    return `${weekday}, ${m[3]}.${m[2]}.${m[1]}`;
  }

  // A header value with its label in front, unless it was typed with it: older race data has
  // "Start: 10:30".
  function labelled(label, value) {
    const text = value.trim();
    return text && !text.toLowerCase().startsWith(label.toLowerCase()) ? `${label}: ${text}` : text;
  }

  // The old tool's header, centred: race name, date and place, then the start time on the lists
  // for the race and the list's title on the results. `lines` follow in smaller type.
  function excelHead(race, title, lines = []) {
    const h = race.header;
    return '<div class="kopf">'
      + `<div class="name">${esc(h.name.trim() || 'Musikantenskirennen')}</div>`
      + [longDate(h.date.trim()), h.place.trim()].filter(Boolean)
        .map((line) => `<div>${esc(line)}</div>`).join('')
      + (title ? `<div class="title">${esc(title)}</div>` : '')
      + lines.filter(Boolean).map((line) => `<div class="note">${esc(line)}</div>`).join('')
      + '</div>';
  }

  const raceHead = (race) => excelHead(race, labelled('Start', race.header.start));

  // The start of a table: its title, then the column labels, both repeated when the table runs
  // onto the next page. `columns` are [label, class]; the class sets width and alignment.
  function tableHead(title, columns, race, cls = '') {
    const mark = race.probelauf ? '<span class="probelauf">PROBELAUF</span>' : '';
    const group = title || mark
      ? `<tr class="group"><th colspan="${columns.length}">${esc(title)}${mark}</th></tr>` : '';
    const labels = columns.some(([label]) => label)
      ? `<tr class="labels">${columns.map(([label]) => `<th>${label}</th>`).join('')}</tr>` : '';
    return `<table${cls ? ` class="${cls}"` : ''}>`
      + `<colgroup>${columns.map(([, c]) => `<col class="${c}">`).join('')}</colgroup>`
      + (group || labels ? `<thead>${group}${labels}</thead>` : '');
  }

  const cellsRow = (columns, values) =>
    `<tr>${values.map((v, i) => `<td class="${columns[i][1]}">${v}</td>`).join('')}</tr>`;

  // `cells` are rows of escaped markup, one value per column.
  const table = (title, columns, cells, race) => tableHead(title, columns, race)
    + `<tbody>${cells.map((values) => cellsRow(columns, values)).join('')}</tbody></table>`;

  const STARTER = [['St.Nr.', 'nr'], ['Name', 'name'], ['Verein', 'club'], ['Jhg', 'year'],
    ['NAS', 'mark'], ['NIZ', 'mark'], ['DIS', 'mark'], ['Laufzeit', 'time']];

  // The header once, then the categories one after another, NAS, NIZ, DIS and Laufzeit left
  // empty.
  function starterliste(race) {
    return printout('starterliste', [raceHead(race) + CATEGORIES
      .map((category) => [category, byNumber(race.racers.filter((p) => p.category === category))])
      .filter(([, racers]) => racers.length)
      .map(([category, racers]) => table(category, STARTER, racers.map((p) =>
        [esc(p.number), esc(p.name), esc(p.club), esc(p.year), '', '', '', '']), race))
      .join('')]);
  }

  // Laufzeit first, in the order step 3 asks for it.
  const ZIEL = [['St.Nr.', 'nr'], ['Name', 'name'], ['Verein', 'club'], ['Laufzeit', 'time'],
    ['NAS', 'mark'], ['NIZ', 'mark'], ['DIS', 'mark']];

  // One list in St.Nr order, with rows tall enough to write a time by hand.
  function zielblatt(race) {
    return printout('zielblatt', [raceHead(race) + table('Zielblatt', ZIEL,
      byNumber(race.racers).map((p) => [esc(p.number), esc(p.name), esc(p.club),
        '', '', '', '']), race)]);
  }

  const KONTROLLE = [['St.Nr.', 'nr'], ['Name', 'name'], ['Verein', 'club'],
    ['Laufzeit', 'time']];

  function kontrollliste(race) {
    return printout('kontrollliste', [raceHead(race) + table('Kontrollliste', KONTROLLE,
      byNumber(race.racers).map((p) => [esc(p.number), esc(p.name), esc(p.club),
        esc(p.status ?? time(p.time))]), race)]);
  }

  // The old tool's result columns. Its empty NAS, NIZ and DIS columns are left out: they never
  // held anything for a ranked racer, and the results need the width.
  const EINZEL = [['Rang', 'rank'], ['St.Nr.', 'nr'], ['Name', 'name'], ['Verein', 'club'],
    ['Jhg', 'year'], ['Laufzeit', 'time'], ['AP', 'points'], ['Bonus', 'time'],
    ['Gesamtzeit', 'total']];
  // Like the old tool, no age points and no bonus when there are none.
  const rankedCells = (e) => [esc(e.rank), esc(e.number), esc(e.name), esc(e.club), esc(e.year),
    time(e.time), e.points ? esc(e.points) : '', e.points ? time(e.bonus) : '', time(e.total)];

  const OUT = [['St.Nr.', 'nr'], ['Name', 'name'], ['Verein', 'club'], ['Jhg', 'year'],
    ['NAS', 'mark'], ['NIZ', 'mark'], ['DIS', 'mark']];
  const outCells = (p) => [esc(p.number), esc(p.name), esc(p.club), esc(p.year),
    ...['NAS', 'NIZ', 'DIS'].map((status) => (p.status === status ? 'x' : ''))];

  const RUN = [['Rang', 'rank'], ['St.Nr.', 'nr'], ['Name', 'name'], ['Verein', 'club'],
    ['Jhg', 'year'], ['Laufzeit', 'time']];

  const TEAM = [...EINZEL, ['Zeit M.', 'time']];

  // A team as the old tool printed it: its counted racers, the team time in the last row. Rank
  // and club span the rows, so a long club name does not stretch them.
  function team(t) {
    const rows = t.rows.length ? t.rows : [null];
    const spanned = (cls, value) => `<td class="${cls}" rowspan="${rows.length}">${value}</td>`;
    return '<tbody class="team">' + rows.map((e, i) => {
      const cells = e ? rankedCells(e) : Array(EINZEL.length).fill('');
      const teamTime = i === rows.length - 1 && t.rank !== null ? time(t.total) : '';
      return '<tr>'
        + (i === 0 ? spanned('team-rank', esc(t.rank)) : '')
        + `<td class="nr">${cells[1]}</td><td class="name">${cells[2]}</td>`
        + (i === 0 ? spanned('team-club', esc(t.club)) : '')
        + cells.slice(4).map((v, j) => `<td class="${EINZEL[j + 4][1]}">${v}</td>`).join('')
        + `<td class="time">${teamTime}</td></tr>`;
    }).join('') + '</tbody>';
  }

  function teams(list, race) {
    const ranked = list.filter((t) => t.rank !== null);
    const unranked = list.filter((t) => t.rank === null);
    return (ranked.length
      ? `${tableHead('', TEAM, race, 'teams')}${ranked.map(team).join('')}</table>` : '')
      + (unranked.length
        ? tableHead('Nicht gewertete Mannschaften (weniger als 5 gewertete Läufer)', TEAM, race,
          'teams') + `${unranked.map(team).join('')}</table>` : '');
  }

  function openItem(item, race) {
    const p = item.params;
    switch (item.kind) {
      case 'noDate': return 'Datum des Rennens fehlt: keine Alterspunkte';
      case 'noTime': return `St.Nr ${p.number} ${p.name}: keine Zeit und kein NAS, NIZ oder DIS`;
      case 'zeroTime': return `St.Nr ${p.number} ${p.name}: Laufzeit 0:00`;
      case 'fastBest': return `St.Nr ${p.number} ${p.name}: Bestzeit ${p.time} viel schneller `
        + `als die zweitbeste (${p.second})`;
      case 'noYear': return `St.Nr ${p.number} ${p.name}: Jahrgang fehlt`;
      case 'similarClubs': return `Ähnliche Vereinsnamen: ${p.names.join(', ')}`;
      case 'duplicateNumber': return `St.Nr ${p.number} ist mehrfach vergeben: `
        + item.ids.map((id) => MSK.race.racer(race, id).name).join(', ');
    }
  }

  // The old tool's three result lists, each starting on a new page, then the open items. Every
  // header names the best time with its St.Nr, to check it against the Zielblatt.
  function ergebnisse(race) {
    const result = MSK.rules.evaluate(race);
    const open = MSK.checks.openItems(race);
    const best = result.best
      ? `Bestzeit: ${format(result.best.time)} (St.Nr ${result.best.number})` : 'Bestzeit: –';
    const head = (title) => excelHead(race, title, [labelled('Kampfrichter', race.header.judges),
      `${best} · Stichjahrgang: ${result.cutoff ?? '–'}`]);

    const einzel = [
      ...result.categories.filter((c) => c.rows.length)
        .map((c) => table(c.category, EINZEL, c.rows.map(rankedCells), race)),
      ...result.roles.filter((r) => r.rows.length)
        .map((r) => table(r.role, EINZEL, r.rows.map(rankedCells), race)),
      ...(result.out.length ? [table('Nicht am Start, nicht im Ziel, disqualifiziert', OUT,
        result.out.map(outCells), race)] : []),
    ];
    const sections = [];
    if (einzel.length) sections.push(head('Ergebnisliste: Einzelwertung') + einzel.join(''));
    if (result.runList.length) {
      sections.push(head('Ergebnisliste: Wertung nach Laufzeit') + table('', RUN,
        result.runList.map((e) => [esc(e.rank), esc(e.number), esc(e.name), esc(e.club),
          esc(e.year), time(e.time)]), race));
    }
    if (result.teams.length) {
      sections.push(head('Ergebnisliste: Mannschaft') + teams(result.teams, race));
    }
    if (open.length) {
      sections.push(head('Offene Punkte') + table('', [['', 'text']],
        open.map((item) => [esc(openItem(item, race))]), race));
    }
    return printout('ergebnisse', sections);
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
