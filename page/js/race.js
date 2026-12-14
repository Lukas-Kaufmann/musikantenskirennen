// The race data: the inputs of one race (header, racers, times, statuses, roles) and every edit
// the screens make to them. Results are never stored; they are computed from this each time.
(function (MSK) {
  'use strict';

  const { CATEGORIES, ROLES } = MSK.anmeldungen;
  const FORMAT = 'Musikantenskirennen-Renndatei';
  const VERSION = 1;
  const HEADER_FIELDS = ['name', 'date', 'place', 'start', 'judges'];
  const RACER_FIELDS = ['number', 'name', 'club', 'year', 'category', 'roles'];
  const STATUSES = ['NAS', 'NIZ', 'DIS'];
  // Age points count from the year racers turn this old in the race year (rules.md).
  const AGE = 30;

  function header(fields) {
    const result = {};
    for (const key of HEADER_FIELDS) {
      result[key] = typeof fields?.[key] === 'string' ? fields[key] : '';
    }
    return result;
  }

  const ordered = (roles) => ROLES.filter((role) => roles.includes(role));

  // `startliste`: the result of MSK.anmeldungen.read.
  function create(fields, startliste) {
    return {
      format: FORMAT,
      version: VERSION,
      probelauf: false,
      header: header(fields),
      racers: startliste.racers.map((p, i) => ({ id: `r${i + 1}`, number: p.number,
        name: p.name, club: p.club, year: p.year, category: p.category,
        roles: ordered(p.roles), time: null, status: null })),
    };
  }

  function cutoffYear(race) {
    const m = /^(\d{4})-\d{2}-\d{2}$/.exec(race.header.date);
    return m ? Number(m[1]) - AGE : null;
  }

  // A late entry's number: the lowest free one between the category's first start number and
  // the next category's, else one past the highest start number in the race.
  function proposeNumber(race, category) {
    const numbersOf = (c) => race.racers.filter((p) => p.category === c).map((p) => p.number);
    const used = race.racers.map((p) => p.number);
    const after = Math.max(0, ...used) + 1;
    const own = numbersOf(category);
    const next = CATEGORIES.slice(CATEGORIES.indexOf(category) + 1)
      .map(numbersOf)
      .find((numbers) => numbers.length);
    if (!own.length || !next) return after;
    const taken = new Set(used);
    for (let n = Math.min(...own); n < Math.min(...next); n++) {
      if (!taken.has(n)) return n;
    }
    return after;
  }

  function racer(race, id) {
    const p = race.racers.find((r) => r.id === id);
    if (!p) throw new Error(`Unknown racer ${id}`);
    return p;
  }

  function setTime(race, id, hundredths) {
    if (hundredths !== null && !(Number.isInteger(hundredths) && hundredths >= 0)) {
      throw new Error(`Not a time in hundredths: ${hundredths}`);
    }
    racer(race, id).time = hundredths;
  }

  // The time stays, so clearing a status by mistake loses nothing.
  function setStatus(race, id, status) {
    if (status !== null && !STATUSES.includes(status)) {
      throw new Error(`Unknown status: ${status}`);
    }
    racer(race, id).status = status;
  }

  function assign(p, fields) {
    for (const key of RACER_FIELDS) {
      if (fields[key] === undefined) continue;
      p[key] = key === 'roles' ? ordered(fields[key]) : fields[key];
    }
  }

  // Returns the new racer's id. Without a start number the proposed one is taken.
  function addRacer(race, fields) {
    const ids = new Set(race.racers.map((p) => p.id));
    let n = race.racers.length + 1;
    while (ids.has(`r${n}`)) n++;
    const p = { id: `r${n}`, number: null, name: '', club: '', year: null, category: null,
      roles: [], time: null, status: null };
    assign(p, fields);
    if (p.number === null) p.number = proposeNumber(race, p.category);
    race.racers.push(p);
    return p.id;
  }

  function updateRacer(race, id, fields) {
    assign(racer(race, id), fields);
  }

  function removeRacer(race, id) {
    race.racers.splice(race.racers.indexOf(racer(race, id)), 1);
  }

  function updateHeader(race, fields) {
    race.header = header({ ...race.header, ...fields });
  }

  MSK.race = { create, cutoffYear, proposeNumber, racer, setTime, setStatus, addRacer,
    updateRacer, removeRacer, updateHeader, FORMAT, VERSION, HEADER_FIELDS, STATUSES };
})(window.MSK);
