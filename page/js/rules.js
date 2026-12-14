// The Ergebnisse as rules.md defines them, computed from scratch from the race data on every
// call, so a correction always takes full effect.
(function (MSK) {
  'use strict';

  const { CATEGORIES, ROLES } = MSK.anmeldungen;
  const TEAM_SIZE = 5;
  const SHARE_PER_POINT = 0.005;
  // Exact totals are multiples of 1/200 hundredth, so this only absorbs floating-point error.
  const TOLERANCE = 1e-6;

  // Half up to whole hundredths, as the old tool's mm:ss.00 display did.
  function round(hundredths) {
    return Math.floor(hundredths + 0.5 + TOLERANCE);
  }

  // Older racers first; without a Jahrgang, last.
  const age = (p) => p.year ?? Infinity;

  function sorted(list, key) {
    return [...list].sort((a, b) => key(a) - key(b) || age(a) - age(b) || a.number - b.number);
  }

  // Equal keys share a rank, and the next rank is skipped: 1, 1, 3.
  function ranking(entries, key) {
    let rank = 0;
    return sorted(entries, key).map((e, i, all) => {
      if (i === 0 || key(e) !== key(all[i - 1])) rank = i + 1;
      return { rank, ...e };
    });
  }

  const byNumber = (a, b) => a.number - b.number;

  function teamsOf(racers, entries) {
    const members = new Map();
    // Every club is a team, even one whose racers all have NAS, NIZ or DIS.
    for (const p of racers) members.set(p.club.trim(), []);
    for (const e of entries) members.get(e.club.trim()).push(e);
    const teams = [...members].map(([club, list]) => {
      const rows = sorted(list, (e) => e.totalExact).slice(0, TEAM_SIZE)
        .map((e) => ({ rank: null, ...e }));
      const total = rows.length === TEAM_SIZE
        ? round(rows.reduce((sum, e) => sum + e.totalExact, 0)) : null;
      return { club, rank: null, total, rows };
    });
    teams.sort((a, b) => (a.total === null) - (b.total === null) || a.total - b.total
      || a.club.localeCompare(b.club, 'de'));
    teams.forEach((t, i) => {
      if (t.total === null) return;
      t.rank = i > 0 && t.total === teams[i - 1].total ? teams[i - 1].rank : i + 1;
    });
    return teams;
  }

  function evaluate(race) {
    const cutoff = MSK.race.cutoffYear(race);
    const ranked = race.racers.filter((p) => p.status === null && p.time !== null);
    const fastest = sorted(ranked, (p) => p.time)[0];
    const perPoint = fastest ? fastest.time * SHARE_PER_POINT : null;

    const entries = ranked.map((p) => {
      const points = cutoff === null || p.year === null ? 0 : Math.max(0, cutoff - p.year);
      const bonusExact = points * perPoint;
      const totalExact = p.time - bonusExact;
      return { id: p.id, number: p.number, name: p.name, club: p.club, year: p.year,
        category: p.category, roles: [...p.roles], time: p.time, points,
        bonus: round(bonusExact), total: round(totalExact), bonusExact, totalExact };
    });
    const byTotal = (e) => e.total;

    return {
      cutoff,
      best: fastest ? { time: fastest.time, id: fastest.id, number: fastest.number } : null,
      perPoint,
      categories: CATEGORIES.map((category) => ({ category,
        rows: ranking(entries.filter((e) => e.category === category), byTotal) })),
      roles: ROLES.map((role) => ({ role,
        rows: ranking(entries.filter((e) => e.roles.includes(role)), byTotal) })),
      out: race.racers.filter((p) => p.status !== null).sort(byNumber)
        .map((p) => ({ id: p.id, number: p.number, name: p.name, club: p.club, year: p.year,
          category: p.category, status: p.status })),
      runList: ranking(entries, (e) => e.time),
      teams: teamsOf(race.racers, entries),
      open: race.racers.filter((p) => p.status === null && p.time === null).sort(byNumber)
        .map((p) => p.id),
    };
  }

  MSK.rules = { evaluate, round };
})(window.MSK);
