// Fitting songs added since a playlist was last sorted into the order it has,
// without redoing the rest.

// Spotify adds new songs to the end of a playlist, and a reorder keeps every
// song's date added. So the new songs are the run at the end where each song
// was added after every song before it. Returns null when the whole playlist
// is still in the order it was added, because then nothing was sorted yet.
export function newSongs(order) {
  const newestBefore = [];
  let newest = -Infinity;
  for (const track of order) {
    newestBefore.push(newest);
    newest = Math.max(newest, track.added);
  }
  let start = order.length;
  while (start > 0 && order[start - 1].added > newestBefore[start - 1]) start--;
  return start === 0 ? null : order.slice(start);
}

// For sorts with a fixed ranking (BPM, key, colour...): each new song goes just
// before the first song the full sort ranks after it.
export function fitBySort(order, fresh, sorted) {
  const rank = new Map(sorted.map((track, i) => [track, i]));
  const result = order.filter((track) => !fresh.has(track));
  for (const song of sorted.filter((track) => fresh.has(track))) {
    const at = result.findIndex((track) => rank.get(track) > rank.get(song));
    result.splice(at === -1 ? result.length : at, 0, song);
  }
  return result;
}

const UNKNOWN_JOIN = 2; // a join with a song that has no data counts as a clash

// For sorts that walk from song to song (best transitions, aux, colour journey):
// each new song goes in the gap between two songs where it adds the least
// roughness. The first and last songs stay put, so the opener and closer don't
// change. New songs the join can't judge go last, as in the full sorts.
export function fitByJoins(order, fresh, { usable, cost }) {
  const result = order.filter((track) => !fresh.has(track));
  const join = (a, b) => (usable(a) && usable(b) ? cost(a, b) : UNKNOWN_JOIN);
  const unjudged = [];
  for (const song of order.filter((track) => fresh.has(track))) {
    if (!usable(song) || result.length < 2) {
      unjudged.push(song);
      continue;
    }
    let best = 1;
    let bestExtra = Infinity;
    for (let i = 1; i < result.length; i++) {
      const extra = join(result[i - 1], song) + join(song, result[i]) - join(result[i - 1], result[i]);
      if (extra < bestExtra - 1e-9) {
        bestExtra = extra;
        best = i;
      }
    }
    result.splice(best, 0, song);
  }
  return [...result, ...unjudged];
}
