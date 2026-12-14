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

  function renderStep1(body) {
    intro(body, 1);
  }

  function renderStep2(body) {
    intro(body, 2);
    if (missingRace(body)) return;
  }

  function renderStep3(body) {
    intro(body, 3);
    if (missingRace(body)) return;
  }

  function renderStep4(body) {
    intro(body, 4);
    if (missingRace(body)) return;
  }

  function renderStep5(body) {
    intro(body, 5);
    if (missingRace(body)) return;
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
      session.probelauf && el('div', { class: 'probelauf-banner' },
        el('p', { text: t('probelauf.banner') }),
        button(t('probelauf.end'), endProbelauf, { id: 'probelauf-end' })),
      el('div', { class: 'header-row' },
        el('div', { class: 'header-title' },
          el('h1', { text: t('app.title') }),
          race && race.header.name && el('p', { class: 'race-name', text: race.header.name }),
          el('p', { class: `save-state ${saved.kind}`, text: saved.text })),
        el('div', { class: 'actions' },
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
              meta('when'),
              meta('needs')))),
        body));
    }
    keepingFocus(() => {
      document.getElementById('app').replaceChildren(
        el('p', { class: 'lead', text: t('app.lead') }),
        el('ul', { class: 'tips' },
          el('li', { text: t('app.recordTip') }),
          el('li', { text: t('app.probelaufTip') })),
        list);
      // The body is in the document by now, so a step can focus its own elements.
      if (open) open.step.render(open.body, state.target);
    });
  }

  function rerender() {
    renderHeader();
    renderSteps();
  }

  // `target` is handed to the step's render function, e.g. the racer to show.
  function openStep(number, target = null) {
    state.open = number;
    state.target = target;
    renderSteps();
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
  }

  function showMessage(text, kind = 'info') {
    state.message = text ? { text, kind } : null;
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

  // A new Startliste. Returns whether the race was replaced.
  function replaceRace(race) {
    if (!confirmReplace()) return false;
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
      if (!confirmReplace()) {
        rerender();
        return;
      }
      session.replace(result.race, { saved: result.savedAt });
    }
    state.message = { text: t('open.done', { name: file.name }), kind: 'info' };
    rerender();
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
    rerender();
  }

  const app = { session, t, rerender, renderHeader, openStep, showMessage, askToSave, edit,
    confirmReplace, replaceRace, save, chooseFile, openFile, download };
  MSK.app = app;

  window.addEventListener('DOMContentLoaded', start);
})(window.MSK);
