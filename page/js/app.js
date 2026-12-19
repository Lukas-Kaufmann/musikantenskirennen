// The page: the race year as five steps that open in any order, the save state of the race data
// with saving and opening the Renndatei, and the Probelauf. Starts once the document is there.
(function (MSK) {
  'use strict';

  const { el } = MSK.core;
  const { t } = MSK.text;

  // `render(body, target)` fills the open step's card; `target` is what openStep was given.
  const STEPS = [
    { number: 1, render: renderStep1 },
    { number: 2, render: renderStep2 },
    { number: 3, render: renderStep3 },
    { number: 4, render: renderStep4 },
    { number: 5, render: renderStep5 },
  ];

  // `message`: { text, kind: 'info' | 'error' | 'prompt' }, shown in a bar at the bottom.
  const state = { open: 1, target: null, message: null };
  let session = null;
  let fileInput = null;

  const button = (text, onclick, attrs = {}) => el('button',
    { type: 'button', class: 'button', text, onclick, ...attrs });
  const figure = (label, value) => el('div', { class: 'figure' },
    el('dt', { text: label }), el('dd', { text: String(value) }));

  // Helpers without the document

  // Per category: the number of racers, their lowest and highest start number, and the numbers
  // free for late entries (MSK.race.freeNumbers).
  function startNumbers(race) {
    return MSK.anmeldungen.CATEGORIES.map((category) => {
      const own = race.racers.filter((p) => p.category === category).map((p) => p.number);
      return { category, count: own.length, first: own.length ? Math.min(...own) : null,
        last: own.length ? Math.max(...own) : null, free: MSK.race.freeNumbers(race, category) };
    });
  }

  // The id of the racer a Hinweis is about, when that racer is in the race data: same name in
  // any word order, and the Hinweis's club when it has one. Null otherwise.
  function racerOfHint(race, h) {
    const name = h.params && h.params.name;
    if (!name) return null;
    const { nameKey } = MSK.anmeldungen;
    const p = race.racers.find((r) => nameKey(r.name) === nameKey(name)
      && (!h.club || r.club === h.club));
    return p ? p.id : null;
  }

  // Text on its way to a time, e.g. "1:0" while "1:08,34" is typed.
  const UNFINISHED = /^(?:\d*|\d+[.,]|\d{1,2}:(?:[0-5]?\d?|[0-5]?\d[.,]))$/;

  // What a time field holds: kind 'time' (with `time` in hundredths), 'empty', 'unfinished' or
  // 'invalid'. Only a time is stored. A run time of zero is a typing mistake: counted as a time
  // it would become the best time and wipe out every age bonus.
  function timeEntry(text) {
    const value = text.trim();
    if (!value) return { kind: 'empty', time: null };
    const time = MSK.time.parse(value);
    if (time) return { kind: 'time', time };
    return { kind: time === null && UNFINISHED.test(value) ? 'unfinished' : 'invalid', time: null };
  }

  // Race-day progress: racers with NAS, NIZ or DIS; else with a time; else still open.
  function progress(race) {
    const status = race.racers.filter((p) => p.status !== null).length;
    const time = race.racers.filter((p) => p.status === null && p.time !== null).length;
    return { time, status, open: race.racers.length - time - status };
  }

  // The texts of the add or edit form as racer fields: { fields }, or { error, field, params }
  // with the error's text key and the first field to fix. Without a Jahrgang a racer gets no age
  // points; one after `latestYear` (the race year) cannot be right.
  function racerFields(values, latestYear = null) {
    const { CATEGORIES, ROLES } = MSK.anmeldungen;
    const name = values.name.trim();
    const club = values.club.trim();
    const year = values.year.trim();
    const number = values.number.trim();
    if (!name) return { error: 'step3.needName', field: 'name' };
    if (!club) return { error: 'step3.needClub', field: 'club' };
    if (year && !/^(?:19|20)\d{2}$/.test(year)) return { error: 'step3.badYear', field: 'year' };
    if (year && latestYear !== null && Number(year) > latestYear) {
      return { error: 'step3.lateYear', field: 'year', params: { year: latestYear } };
    }
    if (!CATEGORIES.includes(values.category)) {
      return { error: 'step3.needCategory', field: 'category' };
    }
    if (!/^\d+$/.test(number) || Number(number) < 1 || Number(number) > MSK.race.MAX_NUMBER) {
      return { error: 'step3.badNumber', field: 'number' };
    }
    return { fields: { number: Number(number), name, club, year: year ? Number(year) : null,
      category: values.category, roles: ROLES.filter((role) => values.roles.includes(role)) } };
  }

  // The field of the edit form an Offener Punkt is fixed in; the others are fixed in the time
  // field of the racer's row.
  const FIX_FIELD = { noYear: 'year', similarClubs: 'club', duplicateNumber: 'number' };

  // The racers an Offener Punkt names, as jumps to step 3: to the edit form with the cursor in
  // the field to fix, or to the racer's time field. Similar club names come grouped by spelling,
  // so the admin sees which racers carry which one.
  function openItemRacers(race, item) {
    const racers = item.ids.map((id) => MSK.race.racer(race, id))
      .sort((a, b) => a.number - b.number);
    const field = FIX_FIELD[item.kind] || null;
    const link = (p) => ({ id: p.id, number: p.number, name: p.name, edit: field !== null,
      field });
    if (item.kind !== 'similarClubs') return [{ club: null, racers: racers.map(link) }];
    return item.params.names.map((club) => ({ club,
      racers: racers.filter((p) => p.club.trim() === club).map(link) }));
  }

  // Steps

  function intro(body, number) {
    body.append(el('p', { class: 'step-intro', text: t(`step${number}.intro`) }));
  }

  // Says what is missing when no race data is loaded; returns whether it is missing.
  function missingRace(body) {
    if (session.race) return false;
    body.append(el('div', { class: 'missing' },
      el('p', { text: t('step.noRace') }),
      el('div', { class: 'actions' },
        button(t('step.toStep1'), () => openStep(1)),
        button(t('open.button'), chooseFile))));
    return true;
  }

  // Step 1 keeps what was entered before a Startliste exists, and the last Startliste made during
  // this page visit with its Hinweise, which the race data does not hold.
  const step1 = {
    draft: Object.fromEntries(MSK.race.HEADER_FIELDS.map((key) => [key, ''])),
    pasted: '',
    files: [], // { name, text }
    last: null, // { race, result }
  };

  const cutoffOf = (date) => MSK.race.cutoffYear({ header: { date } });
  const currentHeader = () => (session.race ? session.race.header : step1.draft);

  // Hinweise that are fixed in the Jahrgang field of the racer's edit form.
  const YEAR_HINTS = new Set(['badYear', 'badYearMissing', 'officialYearMismatch']);

  function renderStep1(body, target) {
    intro(body, 1);
    const race = session.race;
    const error = el('div', { class: 'inline-error', role: 'alert' });
    const fail = (text, field) => {
      error.replaceChildren(el('p', { text }));
      if (field) field.focus();
    };
    const clearError = () => error.replaceChildren();

    const cutoff = el('p', { class: 'field-note', id: 'race-cutoff', 'aria-live': 'polite' });
    const showCutoff = () => {
      const year = cutoffOf(currentHeader().date);
      cutoff.textContent = year ? t('step1.cutoff', { year }) : t('step1.cutoffMissing');
    };
    showCutoff();
    // Typing goes straight into the race data once there is one; the step is not drawn anew, so
    // the field keeps the focus.
    const field = (key, attrs = {}) => el('div', { class: `field field-${key}` },
      el('label', { for: `race-${key}`, text: t(`step1.${key}`) }),
      el('input', { type: 'text', id: `race-${key}`, value: currentHeader()[key], ...attrs,
        oninput: (event) => {
          const value = event.target.value;
          if (!session.race) step1.draft[key] = value;
          else if (session.race.header[key] !== value) {
            edit((r) => MSK.race.updateHeader(r, { [key]: value }));
          }
          if (key === 'date') showCutoff();
          clearError();
        } }),
      key === 'date' && cutoff);
    const dateField = field('date', { type: 'date', required: true,
      'aria-describedby': 'race-cutoff' });

    const textarea = el('textarea', { id: 'step1-mails', class: 'mails', rows: '12',
      spellcheck: 'false', 'aria-describedby': 'step1-mails-note', value: step1.pasted,
      oninput: () => {
        step1.pasted = textarea.value;
        clearError();
      } });
    const fileList = el('div', { class: 'files', 'aria-live': 'polite' });
    const showFiles = () => fileList.replaceChildren(...(step1.files.length ? [
      el('p', { text: t('step1.files') }),
      el('ul', {}, step1.files.map((f) => {
        const count = MSK.anmeldungen.read([f]).registrations.length;
        return el('li', { class: count ? null : 'warn',
          text: t(count ? 'step1.fileCount' : 'step1.fileNone', { name: f.name, count }) });
      })),
      el('div', { class: 'actions' }, button(t('step1.clearFiles'), () => {
        step1.files = [];
        showFiles();
        textarea.focus();
      })),
    ] : []));
    showFiles();

    async function addFiles(event) {
      zone.classList.remove('dragging');
      const list = Array.from(event.dataTransfer?.files || []);
      // A Renndatei dropped here opens as one, as anywhere else on the page.
      if (!list.length || list.some((f) => /\.json$/i.test(f.name))) return;
      event.preventDefault();
      clearError();
      for (const file of list) {
        let text;
        try {
          text = await file.text();
        } catch {
          fail(t('step1.unreadable', { name: file.name }));
          continue;
        }
        // The same file dropped twice would register every racer twice.
        if (!step1.files.some((f) => f.name === file.name && f.text === text)) {
          step1.files.push({ name: file.name, text });
        }
      }
      showFiles();
    }

    const zone = el('div', { class: 'drop-zone',
      ondragover: (event) => {
        if (carriesFiles(event)) zone.classList.add('dragging');
      },
      ondragleave: (event) => {
        if (!zone.contains(event.relatedTarget)) zone.classList.remove('dragging');
      },
      ondrop: addFiles },
    el('label', { for: 'step1-mails', class: 'field-label', text: t('step1.mails') }),
    el('p', { class: 'field-note', id: 'step1-mails-note', text: t('step1.mailsNote') }),
    textarea,
    fileList);

    function create() {
      const header = currentHeader();
      // Race-day data is the most expensive to lose, so it gets its own question.
      const done = session.race ? session.race.racers
        .filter((p) => p.time !== null || p.status !== null).length : 0;
      if (!cutoffOf(header.date)) {
        fail(t('step1.needDate'), document.getElementById('race-date'));
        return;
      }
      const sources = [...step1.files];
      if (step1.pasted.trim()) sources.push({ name: '', text: step1.pasted });
      if (!sources.length) {
        fail(t('step1.needText'), textarea);
        return;
      }
      const result = MSK.anmeldungen.read(sources);
      if (result.error) {
        fail(MSK.text.hint({ kind: result.error }), textarea);
        return;
      }
      if (done && !window.confirm(t('confirm.recreate', { count: done }))) return;
      const created = MSK.race.create(header, result);
      const before = { ...step1 };
      // Set before the replace, which draws the step anew with them.
      Object.assign(step1, { pasted: '', files: [], last: { race: created, result } });
      if (!replaceRace(created, done > 0)) {
        Object.assign(step1, before);
        return;
      }
      askToSave(t('step1.saveNow'));
      document.getElementById('step1-result').focus();
    }

    const createButton = el('div', { class: 'actions' },
      button(t(race ? 'step1.recreate' : 'step1.create'), create,
        { id: 'step1-create', class: 'button primary' }));
    body.append(
      el('fieldset', { class: 'form-section' },
        el('legend', { text: t('step1.race') }),
        el('p', { class: 'field-note', text: t('step1.raceNote') }),
        el('div', { class: 'fields' },
          dateField,
          field('name'),
          field('place'),
          field('start'),
          field('judges'))),
      ...(race
        ? [startlisteResult(race),
          el('details', { class: 'recreate',
            open: Boolean(step1.pasted.trim() || step1.files.length) },
          el('summary', { text: t('step1.recreate') }),
          el('div', { class: 'form-section recreate-body' },
            el('p', { class: 'notice',
              text: t('step1.replaceNote', { count: race.racers.length }) }),
            zone, createButton, error))]
        : [el('div', { class: 'form-section' }, zone, createButton, error)]));
    if (target && target.field === 'date') document.getElementById('race-date').focus();
  }

  function numbersText(first, last) {
    if (first === null) return '–';
    return first === last ? String(first) : `${first}–${last}`;
  }

  // The Startliste in the race data, with the Hinweise when it was made during this page visit.
  function startlisteResult(race) {
    const result = step1.last && step1.last.race === race ? step1.last.result : null;
    const cells = (tag, values) => el('tr', {}, values.map((text) => el(tag, { text })));
    const free = (ranges) => ranges.map(([from, to]) => (to === null
      ? t('step1.freeFrom', { number: from }) : numbersText(from, to))).join(', ');

    return el('section', { class: 'result' },
      el('h3', { id: 'step1-result', tabindex: '-1', text: t('step1.result') }),
      el('dl', { class: 'figures' },
        result && figure(t('step1.registrations'), result.registrations.length),
        figure(t('step1.racers'), race.racers.length),
        result && figure(t('step1.hintCount'), result.hints.length)),
      el('table', { class: 'summary' },
        el('thead', {}, cells('th', [t('step1.category'), t('step1.count'), t('step1.numbers'),
          t('step1.free')])),
        el('tbody', {}, startNumbers(race).map((s) => cells('td', [s.category, String(s.count),
          numbersText(s.first, s.last), free(s.free)])))),
      el('h3', { text: t('step1.hints') }),
      result ? hintList(race, result.hints)
        : el('p', { class: 'field-note', text: t('step1.hintsLater') }),
      el('p', { text: t('step1.next') }),
      el('div', { class: 'actions' }, button(t('step1.toStep2'), () => openStep(2))));
  }

  function hintList(race, hints) {
    if (!hints.length) return el('p', { text: t('step1.noHints') });
    return [
      el('p', { text: t('step1.hintsIntro') }),
      el('ol', { class: 'hints' }, hints.map((h) => {
        const where = MSK.text.hintSource(h);
        const id = racerOfHint(race, h);
        return el('li', { class: 'hint' },
          el('p', { text: MSK.text.hint(h) }),
          where
            ? el('p', { class: 'hint-source', text: t('step1.from', { text: where }) }) : null,
          id && button(t('step1.showRacer'), () => openStep(3, { id, edit: true,
            field: YEAR_HINTS.has(h.kind) ? 'year' : null }), { class: 'button link' }));
      })),
    ];
  }

  const XLSX_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

  function exportExcel() {
    const name = MSK.xlsx.fileName(session.race, new Date());
    download(name, MSK.xlsx.workbook(session.race), XLSX_TYPE);
    showMessage(t('step2.excelDone', { name }));
  }

  function renderStep2(body) {
    if (missingRace(body)) return;
    const task = (key, action) => el('section', { class: 'task' },
      el('h3', { text: t(`step2.${key}`) }),
      el('p', { text: t(`step2.${key}Note`) }),
      el('div', { class: 'actions' },
        button(t(`step2.${key}Button`), action, { id: `step2-${key}` })));
    body.append(el('div', { class: 'tasks' },
      task('starterliste', () => MSK.print.show(MSK.print.starterliste(session.race))),
      task('zielblatt', () => MSK.print.show(MSK.print.zielblatt(session.race))),
      task('excel', exportExcel)));
  }

  // The add and edit form for a racer. `values` holds the racer's fields; `exceptId` is the racer
  // being edited, who may keep their own start number.
  function racerForm(prefix, values, { submit, onSubmit, actions = [], exceptId = null,
    propose = false }) {
    const { CATEGORIES, ROLES } = MSK.anmeldungen;
    const fieldId = (key) => `${prefix}-${key}`;
    const input = (key, value, attrs = {}) => el('input', { type: 'text', id: fieldId(key),
      autocomplete: 'off', value, ...attrs });
    const inputs = {
      name: input('name', values.name),
      club: input('club', values.club, { list: 'step3-clubs',
        'aria-describedby': fieldId('club-note') }),
      year: input('year', values.year === null ? '' : String(values.year),
        { inputmode: 'numeric', maxlength: '4', 'aria-describedby': fieldId('year-note') }),
      category: el('select', { id: fieldId('category'), value: values.category || '' },
        !values.category && el('option', { value: '', text: t('step3.chooseCategory') }),
        CATEGORIES.map((c) => el('option', { value: c, text: c }))),
      number: input('number', values.number === null ? '' : String(values.number),
        { inputmode: 'numeric', 'aria-describedby': fieldId('number-note') }),
    };
    const roleBoxes = ROLES.map((role, i) => el('input', { type: 'checkbox',
      id: fieldId(`role-${i}`), value: role, checked: values.roles.includes(role) }));
    const numberNote = el('p', { class: 'field-note warn', id: fieldId('number-note'),
      'aria-live': 'polite' });
    const showNumberNote = () => {
      const n = Number(inputs.number.value.trim());
      const other = session.race.racers.find((p) => p.number === n && p.id !== exceptId);
      numberNote.textContent = other ? t('step3.numberTaken', { number: n, name: other.name })
        : '';
    };
    showNumberNote();
    inputs.number.addEventListener('input', showNumberNote);
    // A club nobody else has is a team of its own, or a typo: "MV Seblick" for "MV Seeblick".
    const clubNote = el('p', { class: 'field-note warn', id: fieldId('club-note'),
      'aria-live': 'polite' });
    const showClubNote = () => {
      const club = inputs.club.value.trim();
      const key = MSK.anmeldungen.clubKey(club);
      const known = session.race.racers.some((p) => p.id !== exceptId
        && MSK.anmeldungen.clubKey(p.club) === key);
      clubNote.textContent = club && !known ? t('step3.newClub', { club }) : '';
    };
    showClubNote();
    inputs.club.addEventListener('change', showClubNote);
    const raceYear = Number(/^(\d{4})/.exec(session.race.header.date)?.[1])
      || new Date().getFullYear();
    if (propose) {
      inputs.category.addEventListener('change', () => {
        const category = inputs.category.value;
        inputs.number.value = category
          ? String(MSK.race.proposeNumber(session.race, category)) : '';
        showNumberNote();
      });
    }
    const error = el('div', { class: 'inline-error', role: 'alert' });
    const field = (key, ...notes) => el('div', { class: `field racer-field-${key}` },
      el('label', { for: fieldId(key), text: t(`step3.field.${key}`) }), inputs[key], notes);

    return el('form', { class: 'racer-form', novalidate: true,
      onsubmit: (event) => {
        event.preventDefault();
        const values = Object.fromEntries(Object.entries(inputs)
          .map(([key, node]) => [key, node.value]));
        values.roles = roleBoxes.filter((box) => box.checked).map((box) => box.value);
        const result = racerFields(values, raceYear);
        for (const node of Object.values(inputs)) node.removeAttribute('aria-invalid');
        if (result.error) {
          error.replaceChildren(el('p', { text: t(result.error, result.params) }));
          inputs[result.field].setAttribute('aria-invalid', 'true');
          inputs[result.field].focus();
          return;
        }
        error.replaceChildren();
        onSubmit(result.fields);
      } },
    el('div', { class: 'fields' },
      field('name'),
      field('club', clubNote),
      field('year', el('p', { class: 'field-note', id: fieldId('year-note'),
        text: t('step3.yearNote') })),
      field('category'),
      field('number', numberNote),
      el('fieldset', { class: 'field roles' },
        el('legend', { text: t('step3.field.roles') }),
        roleBoxes.map((box, i) => el('label', { class: 'check', for: box.id }, box, ROLES[i])))),
    error,
    el('div', { class: 'actions' },
      el('button', { type: 'submit', class: 'button primary', text: submit }),
      actions));
  }

  // The rows are drawn once; a typed time or a status updates its row and the counts in place,
  // so the focus stays in the field being typed in.
  function renderStep3(body, target) {
    intro(body, 3);
    if (missingRace(body)) return;
    const race = session.race;
    const racers = [...race.racers].sort((a, b) => a.number - b.number);
    const current = (id) => MSK.race.racer(session.race, id);
    const label = (p) => ({ number: p.number, name: p.name });

    const figures = { time: el('dd'), status: el('dd'), open: el('dd') };
    let openBefore = progress(race).open;
    function showProgress() {
      const now = progress(session.race);
      for (const [key, dd] of Object.entries(figures)) dd.textContent = String(now[key]);
      if (openBefore > 0 && now.open === 0) askToSave(t('step3.allDone'));
      openBefore = now.open;
    }
    showProgress();

    const rows = el('tbody');
    function moveFrom(field, step) {
      const fields = Array.from(rows.querySelectorAll('input.time'));
      const next = fields[fields.indexOf(field) + step];
      if (!next) return;
      next.focus();
      next.select();
    }

    function racerRow(p) {
      const { id } = p;
      const error = el('p', { class: 'time-error', id: `time-error-${id}` });
      const time = el('input', { type: 'text', class: 'time', id: `time-${id}`,
        inputmode: 'decimal', autocomplete: 'off', spellcheck: 'false',
        'aria-label': t('step3.timeLabel', label(p)), 'aria-describedby': error.id,
        value: p.time === null ? '' : MSK.time.format(p.time) });
      const mark = (bad) => {
        time.setAttribute('aria-invalid', String(bad));
        error.textContent = bad ? t('step3.badTime') : '';
      };
      // Whatever the field holds is the racer's time: no time while it is not a valid one.
      time.addEventListener('input', () => {
        const entry = timeEntry(time.value);
        if (current(id).time !== entry.time) edit((r) => MSK.race.setTime(r, id, entry.time));
        mark(entry.kind === 'invalid');
        showProgress();
      });
      const tidy = () => {
        const entry = timeEntry(time.value);
        if (entry.kind === 'time') time.value = MSK.time.format(entry.time);
        mark(entry.kind === 'invalid' || entry.kind === 'unfinished');
        return entry.kind;
      };
      time.addEventListener('blur', tidy);
      // Enter goes on to the next row as in a spreadsheet, Shift+Enter back.
      time.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter') return;
        event.preventDefault();
        const kind = tidy();
        if (kind === 'invalid' || kind === 'unfinished') {
          // Whoever types from the paper without looking would add the next time to this one;
          // selected, the refused text gets replaced instead.
          time.select();
          return;
        }
        moveFrom(time, event.shiftKey ? -1 : 1);
      });

      const statusButtons = MSK.race.STATUSES.map((code) => el('button', { type: 'button',
        class: 'status', text: code, title: t(`step3.${code}`),
        'aria-pressed': String(p.status === code),
        onclick: () => {
          const status = current(id).status === code ? null : code;
          edit((r) => MSK.race.setStatus(r, id, status));
          row.classList.toggle('out', status !== null);
          for (const b of statusButtons) {
            b.setAttribute('aria-pressed', String(b.textContent === status));
          }
          showProgress();
        } }));

      const row = el('tr', { class: p.status === null ? 'racer-row' : 'racer-row out',
        id: `racer-${id}` },
      el('td', { class: 'racer-number', text: String(p.number) }),
      el('td', { class: 'racer-name' },
        el('span', { class: 'name', text: p.name }),
        el('span', { class: 'club', text: p.club })),
      el('td', { class: 'racer-time' }, time, error),
      el('td', { class: 'racer-status' },
        el('div', { class: 'statuses', role: 'group',
          'aria-label': t('step3.statusLabel', label(p)) }, statusButtons)),
      el('td', { class: 'racer-actions' },
        button(t('step3.edit'), () => openEditor(id), { class: 'button link',
          id: `edit-${id}`, 'aria-expanded': 'false',
          'aria-label': t('step3.editLabel', label(p)) })));
      return row;
    }

    let editor = null; // { panel, toggle }
    function closeEditor() {
      if (!editor) return;
      editor.panel.remove();
      editor.toggle.setAttribute('aria-expanded', 'false');
      editor = null;
    }

    // `field`: the form field to put the cursor in; the first one when not given.
    function openEditor(id, field = null) {
      closeEditor();
      const p = current(id);
      const toggle = document.getElementById(`edit-${id}`);
      const form = racerForm('edit', p, { submit: t('step3.apply'), exceptId: id,
        onSubmit: (fields) => {
          edit((r) => MSK.race.updateRacer(r, id, fields));
          openStep(3, { id });
        },
        actions: [
          button(t('step3.cancel'), () => {
            closeEditor();
            toggle.focus();
          }),
          button(t('step3.remove'), () => removeRacer(id), { class: 'button danger' }),
        ] });
      const panel = el('tr', { class: 'racer-edit', id: 'racer-editor' },
        el('td', { colspan: '5' },
          el('h3', { text: t('step3.editTitle', label(p)) }),
          form));
      document.getElementById(`racer-${id}`).after(panel);
      toggle.setAttribute('aria-expanded', 'true');
      editor = { panel, toggle };
      panel.scrollIntoView({ block: 'nearest' });
      const input = (field && form.querySelector(`#edit-${field}`)) || form.querySelector('input');
      input.focus({ preventScroll: true });
      if (field && input.select) input.select();
    }

    function removeRacer(id) {
      const p = current(id);
      const question = p.time === null ? t('step3.removeConfirm', label(p))
        : t('step3.removeConfirmTime', { ...label(p), time: MSK.time.format(p.time) });
      if (!window.confirm(question)) return;
      const i = racers.findIndex((r) => r.id === id);
      const neighbour = racers[i + 1] || racers[i - 1];
      edit((r) => MSK.race.removeRacer(r, id));
      openStep(3, neighbour ? { id: neighbour.id } : null);
      askToSave(t('step3.removed', label(p)));
    }

    const clubs = [...new Set(race.racers.map((p) => p.club.trim()).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b, 'de'));
    const addForm = racerForm('add', { number: null, name: '', club: '', year: null,
      category: '', roles: [] }, { submit: t('step3.addButton'), propose: true,
      onSubmit: (fields) => {
        const id = edit((r) => MSK.race.addRacer(r, fields));
        openStep(3, { id });
        askToSave(t('step3.added', label(fields)));
      } });

    rows.append(...racers.map(racerRow));
    const figure = (key) => el('div', { class: 'figure' },
      el('dt', { text: t(`step3.count.${key}`) }), figures[key]);
    body.append(
      el('dl', { class: 'figures' }, figure('time'), figure('status'), figure('open')),
      el('details', { class: 'add-racer' },
        el('summary', { text: t('step3.add') }),
        el('div', { class: 'add-racer-body' },
          el('p', { class: 'field-note', text: t('step3.addNote') }),
          addForm)),
      el('datalist', { id: 'step3-clubs' }, clubs.map((club) => el('option', { value: club }))),
      ...(racers.length ? [
        el('p', { text: t('step3.typing') }),
        el('div', { class: 'table-wrap' },
          el('table', { class: 'racers' },
            el('thead', {}, el('tr', {},
              el('th', { text: t('step3.col.number') }),
              el('th', { text: t('step3.col.name') }),
              el('th', { text: t('step3.col.time') }),
              el('th', { text: t('step3.col.status') }),
              el('th', {}, el('span', { class: 'visually-hidden', text: t('step3.edit') })))),
            rows)),
      ] : [el('p', { text: t('step3.noRacers') })]));

    const row = target && document.getElementById(`racer-${target.id}`);
    if (!row) return;
    row.classList.add('target');
    row.scrollIntoView({ block: 'center' });
    if (target.edit) openEditor(target.id, target.field);
    else document.getElementById(`time-${target.id}`).focus({ preventScroll: true });
  }

  // The Offene Punkte in words, each with jumps to where it is fixed in step 3.
  function openItemList(race, items) {
    const jump = (r, text, attrs = {}) => button(text,
      () => openStep(3, { id: r.id, edit: r.edit, field: r.field }),
      { class: 'button link', ...attrs });
    return el('ul', { class: 'open-items' }, items.map((item) => {
      const groups = openItemRacers(race, item);
      let jumps;
      if (item.kind === 'noDate') {
        jumps = button(t('step4.fix.noDate'), () => openStep(1, { field: 'date' }),
          { class: 'button link' });
      } else if (['noTime', 'zeroTime', 'fastBest', 'noYear'].includes(item.kind)) {
        const r = groups[0].racers[0];
        const text = t(`step4.fix.${item.kind}`);
        jumps = jump(r, text, { 'aria-label': t('step4.fixLabel', { text, ...r }) });
      } else {
        jumps = groups.map((g) => el('p', { class: 'open-item-racers' },
          g.club && el('span', { text: t('step4.club', { club: g.club }) }),
          g.racers.map((r) => jump(r, t('step4.racer', r)))));
      }
      return el('li', { class: 'open-item' }, el('p', { text: MSK.text.openItem(item) }), jumps);
    }));
  }

  function renderStep4(body) {
    if (missingRace(body)) return;
    const race = session.race;
    const items = MSK.checks.openItems(race);
    const { best, cutoff } = MSK.rules.evaluate(race);
    const fastest = best && MSK.race.racer(race, best.id);
    body.append(
      el('div', { class: 'tasks' },
        el('section', { class: 'task' },
          el('h3', { text: t('step4.items') }),
          items.length
            ? [el('p', { text: t('step4.itemsNote') }), openItemList(race, items)]
            : el('p', { class: 'all-clear', text: t('step4.noItems') })),
        el('section', { class: 'task' },
          el('h3', { text: t('step4.best') }),
          el('p', { text: t('step4.bestNote') }),
          el('dl', { class: 'figures' },
            figure(t('step4.bestTime'), best ? MSK.time.format(best.time) : '–'),
            figure(t('step4.cutoff'), cutoff === null ? '–' : String(cutoff))),
          fastest
            ? el('p', { class: 'best-by' },
              t('step4.bestBy', { number: fastest.number, name: fastest.name, club: fastest.club }),
              ' ',
              button(t('step4.showRacer'), () => openStep(3, { id: fastest.id }),
                { class: 'button link' }))
            : el('p', { text: t('step4.noBest') })),
        el('section', { class: 'task' },
          el('h3', { text: t('step4.kontrollliste') }),
          el('p', { text: t('step4.kontrolllisteNote') }),
          el('div', { class: 'actions' },
            button(t('step4.kontrolllisteButton'),
              () => MSK.print.show(MSK.print.kontrollliste(session.race)),
              { id: 'step4-kontrollliste' })))),
      el('p', { text: t('step4.next') }),
      el('div', { class: 'actions' }, button(t('step4.toStep5'), () => openStep(5))));
  }

  function renderStep5(body) {
    intro(body, 5);
    if (missingRace(body)) return;
    const race = session.race;
    const items = MSK.checks.openItems(race);

    const printNow = () => {
      choice.hidden = true;
      MSK.print.show(MSK.print.ergebnisse(session.race));
    };
    // Unsaved changes get a choice rather than a block: the printout is what counts on race day.
    const print = () => {
      if (!session.changed) {
        printNow();
        return;
      }
      choice.hidden = false;
      saveFirst.focus();
    };
    const saveFirst = button(t('step5.saveAndPrint'), async () => {
      await save();
      if (!session.changed) printNow();
    }, { id: 'step5-save-print', class: 'button primary', 'aria-describedby': 'step5-save-note' });
    const choice = el('div', { class: 'notice save-first', hidden: true },
      el('p', { id: 'step5-save-note', text: t('step5.saveFirst') }),
      el('div', { class: 'actions' },
        saveFirst,
        button(t('step5.printOnly'), printNow, { id: 'step5-print-only' })));

    body.append(el('div', { class: 'tasks' },
      el('section', { class: 'task' },
        el('h3', { text: t('step5.results') }),
        el('p', { text: t('step5.resultsNote') }),
        el('div', { class: 'print-row' },
          el('div', { class: 'actions' },
            button(t('step5.printButton'), print, { id: 'step5-print', class: 'button primary' })),
          el('div', { class: 'print-items' }, items.length ? [
            el('p', { class: 'print-items-count',
              text: t('step5.items', { count: items.length }) }),
            openItemList(race, items),
            el('p', { class: 'field-note', text: t('step5.itemsNote') }),
          ] : el('p', { class: 'all-clear', text: t('step5.noItems') }))),
        choice),
      el('section', { class: 'task' },
        el('h3', { text: t('step5.archive') }),
        el('p', { text: t('step5.archiveNote') }),
        el('div', { class: 'actions' },
          button(t('save.button'), save, { id: 'step5-save' }),
          button(t('step2.excelButton'), exportExcel, { id: 'step5-excel' })))));
  }

  // Rendering

  // Rendering replaces the elements; a focus lost with them moves on to the new element with the
  // same id.
  function keepingFocus(render) {
    const id = document.activeElement ? document.activeElement.id : '';
    render();
    const lost = !document.activeElement || document.activeElement === document.body;
    const again = id && document.getElementById(id);
    if (lost && again) again.focus({ preventScroll: true });
  }

  function saveState() {
    if (!session.race) return { kind: 'none', text: t('save.noRace') };
    if (!session.lastSaved) return { kind: 'changed', text: t('save.never') };
    const last = t('save.last', { when: MSK.text.dateTime(session.lastSaved) });
    return session.changed
      ? { kind: 'changed', text: `${last} · ${t('save.changedSince')}` }
      : { kind: 'saved', text: `${last} · ${t('save.unchangedSince')}` };
  }

  function message() {
    const m = state.message;
    if (!m) return null;
    const close = () => showMessage(null);
    return el('div', { class: `message ${m.kind}`, role: m.kind === 'error' ? 'alert' : 'status' },
      el('p', { text: m.text }),
      el('div', { class: 'actions' },
        m.kind === 'prompt' && button(t('save.button'), save, { class: 'button primary' }),
        button(m.kind === 'prompt' ? t('save.later') : t('message.close'), close)));
  }

  function renderHeader() {
    const race = session.race;
    const saved = saveState();
    document.body.classList.toggle('probelauf', session.probelauf);
    const parts = [
      session.stale && el('div', { class: 'stale-banner', role: 'alert' },
        el('p', { text: t('stale.text') }),
        button(t('stale.reload'), () => window.location.reload(),
          { id: 'stale-reload', class: 'button primary' })),
      !session.stale && session.probelauf && el('div', { class: 'probelauf-banner' },
        el('p', { text: t('probelauf.banner') }),
        button(t('probelauf.end'), endProbelauf, { id: 'probelauf-end' })),
      el('div', { class: 'header-row' },
        el('div', { class: 'header-title' },
          el('h1', { text: t('app.title') }),
          race && race.header.name && el('p', { class: 'race-name', text: race.header.name }),
          el('p', { class: `save-state ${saved.kind}`, text: saved.text })),
        !session.stale && el('div', { class: 'actions' },
          button(t('save.button'), save,
            { id: 'save-button', class: 'button primary', disabled: !race }),
          button(t('open.button'), chooseFile, { id: 'open-button' }),
          !session.probelauf
            && button(t('probelauf.button'), startProbelauf, { id: 'probelauf-button' }))),
      session.storageError
        && el('p', { class: 'notice', text: t(`storage.${session.storageError}`) }),
      message(),
    ];
    keepingFocus(() => document.getElementById('app-header')
      .replaceChildren(...parts.filter(Boolean)));
  }

  function renderSteps() {
    const list = el('ol', { class: 'steps' });
    let open = null;
    for (const step of STEPS) {
      const n = step.number;
      const isOpen = state.open === n;
      const body = isOpen ? el('div', { class: 'step-body', id: `step-body-${n}` }) : null;
      if (isOpen) open = { step, body };
      const meta = (key) => el('span', { class: 'step-meta',
        text: t(`step.${key}`, { text: t(`step${n}.${key}`) }) });
      list.append(el('li', { class: isOpen ? 'step open' : 'step' },
        el('h2', { class: 'step-head' },
          el('button', { type: 'button', class: 'step-toggle', id: `step-toggle-${n}`,
            'aria-expanded': String(isOpen), 'aria-controls': body && body.id,
            onclick: () => toggleStep(n) },
            el('span', { class: 'step-number', 'aria-hidden': 'true', text: String(n) }),
            el('span', { class: 'step-text' },
              el('span', { class: 'visually-hidden',
                text: `${t('step.label', { number: n })}: ` }),
              el('span', { class: 'step-title', text: t(`step${n}.title`) }),
              isOpen && meta('when'),
              isOpen && meta('needs')))),
        body));
    }
    keepingFocus(() => {
      // The introduction is for the first visit of the year; once there is a race it is known.
      document.getElementById('app').replaceChildren(...(session.race ? [] : [
        el('p', { class: 'lead', text: t('app.lead') }),
        el('ul', { class: 'tips' },
          el('li', { text: t('app.recordTip') }),
          el('li', { text: t('app.probelaufTip') }))]),
      list);
      // The body is in the document by now, so a step can focus its own elements.
      if (open) open.step.render(open.body, state.target);
    });
    // A target is a one-time jump; a later redraw, e.g. after opening a file, starts plain.
    state.target = null;
  }

  function rerender() {
    renderHeader();
    renderSteps();
    // A stale window shows its outdated data but takes no input until it is reloaded.
    document.getElementById('app').inert = session.stale;
  }

  // Times and corrections are typed in step 3, so leaving it is the moment to save them.
  function leaving(from, to) {
    if (from === 3 && to !== 3) askToSave(t('step3.saveNow'));
  }

  // `target` is handed to the step's render function, e.g. the racer to show.
  function openStep(number, target = null) {
    const from = state.open;
    state.open = number;
    state.target = target;
    renderSteps();
    leaving(from, number);
    if (target === null) document.getElementById(`step-toggle-${number}`).focus();
  }

  function toggleStep(number) {
    if (state.open !== number) {
      openStep(number);
      return;
    }
    state.open = null;
    state.target = null;
    renderSteps();
    leaving(number, null);
  }

  // A plain confirmation goes away by itself; errors and save prompts stay until answered.
  const MESSAGE_SECONDS = 8;
  let messageTimer = null;

  function showMessage(text, kind = 'info') {
    clearTimeout(messageTimer);
    const shown = text ? { text, kind } : null;
    state.message = shown;
    if (shown && kind === 'info') {
      messageTimer = setTimeout(() => {
        if (state.message === shown) showMessage(null);
      }, MESSAGE_SECONDS * 1000);
    }
    renderHeader();
  }

  // The save prompt for the moments a save matters. Shows only while there is something to
  // save, and never takes the focus.
  function askToSave(text) {
    if (!session.race || !session.changed) return false;
    showMessage(text, 'prompt');
    return true;
  }

  // Race data

  // Changes the race data through `change(race)`; the working copy and the header follow.
  function edit(change) {
    const result = session.edit(change);
    renderHeader();
    return result;
  }

  // True when nothing unsaved is at stake or the admin agrees to lose it.
  function confirmReplace() {
    return !session.needsConfirmation() || window.confirm(t('confirm.replace'));
  }

  // A new Startliste. Returns whether the race was replaced. `confirmed`: the admin already
  // agreed to lose the current race data.
  function replaceRace(race, confirmed = false) {
    if (!confirmed && !confirmReplace()) return false;
    // A Startliste made during a Probelauf is Probelauf data too.
    if (session.probelauf) race.probelauf = true;
    session.replace(race);
    rerender();
    return true;
  }

  function download(name, data, type) {
    const url = URL.createObjectURL(new Blob([data], { type }));
    const link = el('a', { href: url, download: name, hidden: true });
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  async function save() {
    if (!session.race) return;
    const fallback = { download: (name, text) => download(name, text, 'application/json') };
    const env = window.showSaveFilePicker
      ? { ...fallback, showSaveFilePicker: window.showSaveFilePicker.bind(window) }
      : fallback;
    let result;
    try {
      result = await MSK.storage.saveToFile(session, env);
    } catch (e) {
      // A browser that refuses to write the chosen file still lets the page download it.
      try {
        result = await MSK.storage.saveToFile(session, fallback);
      } catch {
        showMessage(t('save.failed', { reason: (e && e.message) || String(e) }), 'error');
        return;
      }
    }
    if (result.cancelled) showMessage(t('save.cancelled'));
    else {
      showMessage(t(result.method === 'download' ? 'save.doneDownload' : 'save.done',
        { name: result.name }));
    }
  }

  function chooseFile() {
    fileInput.click();
  }

  async function openFile(file) {
    let text;
    try {
      text = await file.text();
    } catch {
      showMessage(t('open.failed', { name: file.name, reason: t('open.unreadable') }), 'error');
      return;
    }
    const result = MSK.storage.parse(text);
    if (result.error) {
      showMessage(t('open.failed', { name: file.name,
        reason: MSK.text.parseError(result.error) }), 'error');
      return;
    }
    if (result.race.probelauf) {
      session.startProbelauf(result.race);
      if (result.savedAt) session.markSaved(result.savedAt);
    } else {
      // A real Renndatei ends the Probelauf; the confirmation is about the real race data.
      if (session.probelauf) session.endProbelauf();
      // An older Renndatei over newer race data is most likely the wrong file.
      const older = session.race && session.lastSaved && result.savedAt
        && result.savedAt < session.lastSaved;
      if (older && !window.confirm(t('confirm.older', { file: MSK.text.dateTime(result.savedAt),
        last: MSK.text.dateTime(session.lastSaved) }))) {
        rerender();
        return;
      }
      if (!confirmReplace()) {
        rerender();
        return;
      }
      session.replace(result.race, { saved: result.savedAt });
    }
    state.message = null;
    rerender();
    showMessage(t('open.done', { name: file.name }));
  }

  const carriesFiles = (event) => Array.from(event.dataTransfer?.types || []).includes('Files');

  function onDragOver(event) {
    if (!carriesFiles(event)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
  }

  // A file dropped anywhere opens as a Renndatei, unless a step took it first (preventDefault).
  function onDrop(event) {
    if (event.defaultPrevented || !carriesFiles(event)) return;
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file) openFile(file);
  }

  // Probelauf

  function startProbelauf() {
    session.startProbelauf(MSK.probelauf.race());
    state.message = null;
    rerender();
  }

  function endProbelauf() {
    session.endProbelauf();
    state.message = null;
    rerender();
  }

  // Start

  // localStorage, or a stand-in that refuses to store when the browser blocks it.
  function browserStorage() {
    try {
      if (window.localStorage) return window.localStorage;
    } catch {
      // Blocked by the browser's settings; the stand-in below reports it on the first write.
    }
    return { getItem: () => null, setItem() { throw new Error('No storage'); } };
  }

  function start() {
    document.documentElement.lang = MSK.text.lang;
    document.title = t('app.title');
    document.getElementById('print-hint').textContent = t('print.hint');
    session = MSK.storage.createSession({ storage: browserStorage() });
    app.session = session;
    session.restore();
    MSK.storage.requestPersistence(navigator);
    fileInput = el('input', { type: 'file', accept: '.json,application/json', hidden: true,
      onchange: () => {
        const file = fileInput.files[0];
        // Choosing the same file again must fire another change.
        fileInput.value = '';
        if (file) openFile(file);
      } });
    document.body.append(fileInput);
    document.addEventListener('dragover', onDragOver);
    document.addEventListener('drop', onDrop);
    // Another window of the page stored the working copy; this window's race is outdated from now
    // on, and only a reload brings the current one.
    window.addEventListener('storage', (event) => {
      if (event.key !== MSK.storage.KEY || session.stale) return;
      session.stale = true;
      state.message = null;
      rerender();
      document.getElementById('stale-reload').focus();
    });
    rerender();
  }

  const app = { session, t, rerender, renderHeader, openStep, showMessage, askToSave, edit,
    confirmReplace, replaceRace, save, chooseFile, openFile, download,
    helpers: { startNumbers, racerOfHint, timeEntry, progress, racerFields, openItemRacers } };
  MSK.app = app;

  window.addEventListener('DOMContentLoaded', start);
})(window.MSK);
