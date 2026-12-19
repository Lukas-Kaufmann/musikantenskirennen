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

  // A best time this much faster than the second best is most likely a typing slip, e.g. "8,34"
  // for "48,34". In 2025 the best was 4 % faster than the second best.
  const FAST_BEST = 0.8;

  // The best time as an Offener Punkt when it is far ahead of the second best: as the best time
  // it sets the bonus per age point for everybody.
  function fastBest(racers) {
    const timed = racers.filter((p) => p.status === null && p.time > 0)
      .sort((a, b) => a.time - b.time);
    if (timed.length < 2 || timed[0].time >= FAST_BEST * timed[1].time) return [];
    const [best, second] = timed;
    return [{ kind: 'fastBest', ids: [best.id], params: { number: best.number, name: best.name,
      time: MSK.time.format(best.time), second: MSK.time.format(second.time) } }];
  }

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
      // Without the race date there is no cutoff year, so no racer gets age points.
      ...(MSK.race.cutoffYear(race) === null ? [{ kind: 'noDate', ids: [], params: {} }] : []),
      ...racers.filter((p) => p.time === null && p.status === null).map(single('noTime')),
      // As the best time, 0:00 would wipe out every age bonus; most likely a typo.
      ...racers.filter((p) => p.time === 0 && p.status === null).map(single('zeroTime')),
      ...fastBest(racers),
      ...racers.filter((p) => p.year === null).map(single('noYear')),
      ...similarClubs,
      ...duplicateNumber,
    ];
  }

  MSK.checks = { openItems };
})(window.MSK);
