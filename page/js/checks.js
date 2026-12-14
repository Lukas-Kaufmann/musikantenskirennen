// The Offene Punkte: the data checks of requirements.md, each naming the racers concerned.
// Computed from scratch from the race data on every call.
(function (MSK) {
  'use strict';

  function group(items, keyOf) {
    const groups = new Map();
    for (const item of items) {
      const key = keyOf(item);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(item);
    }
    return [...groups.values()];
  }

  const single = (kind) => (p) => ({ kind, ids: [p.id],
    params: { number: p.number, name: p.name } });

  function openItems(race) {
    const racers = [...race.racers].sort((a, b) => a.number - b.number);
    const similarClubs = group(racers, (p) => MSK.anmeldungen.clubKey(p.club))
      .map((same) => ({ same, names: [...new Set(same.map((p) => p.club.trim()))].sort() }))
      .filter(({ names }) => names.length > 1)
      .map(({ same, names }) => ({ kind: 'similarClubs', ids: same.map((p) => p.id),
        params: { names } }));
    const duplicateNumber = group(racers, (p) => p.number)
      .filter((same) => same.length > 1)
      .map((same) => ({ kind: 'duplicateNumber', ids: same.map((p) => p.id),
        params: { number: same[0].number } }));
    return [
      ...racers.filter((p) => p.time === null && p.status === null).map(single('noTime')),
      // As the best time, 0:00 would wipe out every age bonus; most likely a typo.
      ...racers.filter((p) => p.time === 0 && p.status === null).map(single('zeroTime')),
      ...racers.filter((p) => p.year === null).map(single('noYear')),
      ...similarClubs,
      ...duplicateNumber,
    ];
  }

  MSK.checks = { openItems };
})(window.MSK);
