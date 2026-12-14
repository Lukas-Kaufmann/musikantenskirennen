// Keeps the race data safe: the Renndatei (the race as a .json file, the record that moves
// between laptops) and the working copy in the browser that survives closing the page.
(function (MSK) {
  'use strict';

  const { FORMAT, VERSION, HEADER_FIELDS, STATUSES } = MSK.race;
  const { CATEGORIES, ROLES } = MSK.anmeldungen;
  const KEY = 'musikantenskirennen.arbeitskopie';
  const DATE = /^(\d{4})-\d{2}-\d{2}$/;
  const LOCAL_TIME = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})$/;

  const pad = (n) => String(n).padStart(2, '0');
  const day = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  // Local time without a zone: what the clock in the race office showed.
  const localTime = (d) => `${day(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}:`
    + pad(d.getSeconds());

  function readLocalTime(text) {
    const m = LOCAL_TIME.exec(text);
    if (!m) return null;
    const [year, month, date, hours, minutes, seconds] = m.slice(1).map(Number);
    return new Date(year, month - 1, date, hours, minutes, seconds);
  }

  const isObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);
  const isText = (v) => typeof v === 'string';

  function validRacer(p) {
    return isObject(p) && isText(p.id) && p.id !== '' && Number.isInteger(p.number)
      && p.number >= 1 && p.number <= MSK.race.MAX_NUMBER
      && isText(p.name) && isText(p.club) && (p.year === null || Number.isInteger(p.year))
      && CATEGORIES.includes(p.category)
      && Array.isArray(p.roles) && p.roles.every((role) => ROLES.includes(role))
      && (p.time === null || (Number.isInteger(p.time) && p.time >= 0))
      && (p.status === null || STATUSES.includes(p.status));
  }

  // Only the known fields, in a fixed order, so the file reads the same every time.
  const racerData = (p) => ({ id: p.id, number: p.number, name: p.name, club: p.club,
    year: p.year, category: p.category, roles: ROLES.filter((role) => p.roles.includes(role)),
    time: p.time, status: p.status });

  // Race data from a Renndatei or the working copy: `{ race }` or `{ error }`.
  function check(data) {
    if (!isObject(data) || data.format !== FORMAT || !Number.isInteger(data.version)
      || data.version < 1) {
      return { error: 'notRenndatei' };
    }
    if (data.version > VERSION) return { error: 'newerVersion' };
    if (!isObject(data.header) || !Array.isArray(data.racers)
      || !data.racers.every(validRacer)
      || new Set(data.racers.map((p) => p.id)).size !== data.racers.length) {
      return { error: 'notRenndatei' };
    }
    const header = {};
    for (const key of HEADER_FIELDS) {
      header[key] = isText(data.header[key]) ? data.header[key] : '';
    }
    return { race: { format: FORMAT, version: VERSION, probelauf: data.probelauf === true,
      header, racers: data.racers.map(racerData) } };
  }

  function serialize(race, savedAt) {
    const header = {};
    for (const key of HEADER_FIELDS) header[key] = race.header[key];
    return JSON.stringify({ format: FORMAT, version: VERSION, savedAt: localTime(savedAt),
      probelauf: race.probelauf === true, header, racers: race.racers.map(racerData) },
    null, 2) + '\n';
  }

  // `{ race, savedAt }`, savedAt being null when the file has none; or `{ error }`.
  function parse(text) {
    let data;
    try {
      // A byte order mark from an editor would make the file unreadable.
      data = JSON.parse(String(text).replace(/^﻿/, ''));
    } catch {
      return { error: 'notJson' };
    }
    const result = check(data);
    if (result.error) return result;
    return { race: result.race,
      savedAt: isText(data.savedAt) ? readLocalTime(data.savedAt) : null };
  }

  function fileName(race, savedAt) {
    const stamp = `${day(savedAt)}-${pad(savedAt.getHours())}${pad(savedAt.getMinutes())}`;
    if (race.probelauf) return `Musikantenskirennen-Probelauf-${stamp}.json`;
    const m = DATE.exec(race.header.date);
    return `Musikantenskirennen-${m ? m[1] : savedAt.getFullYear()}-Renndatei-${stamp}.json`;
  }

  // The race the page works on, its save state and its working copy in `storage`
  // (localStorage, or a stand-in). `storageError` tells the page when the working copy could not
  // be read ('unreadable') or written ('writeFailed'); the race in the page is kept either way.
  function createSession({ storage, now = () => new Date() }) {
    // The real race's state while a Probelauf runs.
    let real = null;

    const session = {
      race: null,
      probelauf: false,
      lastSaved: null,
      changed: false,
      // The file saved to in place; it belongs to this race only.
      fileHandle: null,
      storageError: null,
      // Set when another window of the page wrote the working copy after this one loaded it.
      stale: false,
      now,
      restore,
      needsConfirmation,
      replace,
      edit,
      markSaved,
      startProbelauf,
      endProbelauf,
    };

    function write() {
      // A stale session's race is older than the working copy; writing it would erase what the
      // other window stored.
      if (session.probelauf || session.stale) return;
      try {
        storage.setItem(KEY, JSON.stringify({ race: session.race,
          lastSaved: session.lastSaved ? session.lastSaved.toISOString() : null,
          changed: session.changed }));
        session.storageError = null;
      } catch {
        session.storageError = 'writeFailed';
      }
    }

    // At page start; returns whether there was a working copy to continue from.
    function restore() {
      let entry = null;
      try {
        const text = storage.getItem(KEY);
        if (text === null) return false;
        entry = JSON.parse(text);
      } catch {
        entry = null;
      }
      const result = isObject(entry) ? check(entry.race) : { error: 'notRenndatei' };
      if (result.error) {
        session.storageError = 'unreadable';
        return false;
      }
      const lastSaved = isText(entry.lastSaved) ? new Date(entry.lastSaved) : null;
      session.race = result.race;
      session.lastSaved = lastSaved && !Number.isNaN(lastSaved.getTime()) ? lastSaved : null;
      session.changed = entry.changed === true;
      return true;
    }

    // Whether replacing the race would lose changes not in any Renndatei.
    function needsConfirmation() {
      return !session.probelauf && session.race !== null && session.changed;
    }

    // A new Startliste: no options. An opened Renndatei: `saved` is the file's savedAt
    // (null when the file has none).
    function replace(race, { saved } = {}) {
      session.race = race;
      session.fileHandle = null;
      session.lastSaved = saved === undefined ? null : saved;
      session.changed = saved === undefined;
      write();
    }

    // Returns what `change` returns. A change that throws marks nothing.
    function edit(change) {
      const result = change(session.race);
      session.changed = true;
      write();
      return result;
    }

    function markSaved(at) {
      session.lastSaved = at;
      session.changed = false;
      write();
    }

    function startProbelauf(race) {
      if (!session.probelauf) {
        real = { race: session.race, lastSaved: session.lastSaved, changed: session.changed };
        session.probelauf = true;
      }
      replace(race, { saved: null });
    }

    // Kept in memory rather than read back from storage, so a working copy the browser
    // refused to store is not lost to a Probelauf.
    function endProbelauf() {
      if (!session.probelauf) return;
      Object.assign(session, real, { probelauf: false, fileHandle: null });
      real = null;
    }

    return session;
  }

  // Saves the race as a Renndatei and marks it saved. `env.showSaveFilePicker` is the browser's
  // (bound to window), where it exists; otherwise `env.download(name, text)` hands the file to
  // the browser. Returns `{ name, method }`, or `{ cancelled: true }` when the admin closed the
  // file dialog.
  async function saveToFile(session, env) {
    const at = session.now();
    const text = serialize(session.race, at);
    const name = fileName(session.race, at);
    if (!env.showSaveFilePicker) {
      env.download(name, text);
      session.markSaved(at);
      return { name, method: 'download' };
    }
    let handle = session.fileHandle;
    if (!handle) {
      try {
        handle = await env.showSaveFilePicker({ suggestedName: name,
          types: [{ description: 'Renndatei', accept: { 'application/json': ['.json'] } }] });
      } catch (e) {
        if (e && e.name === 'AbortError') return { cancelled: true };
        throw e;
      }
    }
    try {
      const writable = await handle.createWritable();
      await writable.write(text);
      await writable.close();
    } catch (e) {
      // Ask for a file again next time rather than failing on this one for good.
      session.fileHandle = null;
      throw e;
    }
    session.fileHandle = handle;
    session.markSaved(at);
    return { name: handle.name, method: 'inplace' };
  }

  // Asks the browser not to clear the working copy when disk space runs low. Resolves to
  // whether it agreed.
  async function requestPersistence(navigator) {
    try {
      if (navigator?.storage?.persist) return (await navigator.storage.persist()) === true;
    } catch {
      // Without it the working copy still works; the Renndatei stays the record.
    }
    return false;
  }

  MSK.storage = { serialize, parse, fileName, createSession, saveToFile, requestPersistence,
    KEY };
})(window.MSK);
