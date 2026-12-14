// The Offene Punkte: the data checks of requirements.md, each naming the racers concerned.
// Computed from scratch from the race data on every call.
(function (MSK) {
  'use strict';

  // Spellings of one club name, as the Startliste check sees them.
  const spelling = (club) => MSK.anmeldungen.casefold(club).replace(/[^\p{L}\p{N}]/gu, '');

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
    const similarClubs = group(racers, (p) => spelling(p.club))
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
      ...racers.filter((p) => p.year === null).map(single('noYear')),
      ...similarClubs,
      ...duplicateNumber,
    ];
  }

  MSK.checks = { openItems };
})(window.MSK);
