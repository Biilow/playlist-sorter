import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fitByJoins, fitBySort, newSongs } from '../js/fresh.js';
import { fitNewSongs } from '../js/sort.js';

const song = (title, added, fields = {}) => ({ uri: `spotify:track:${title}`, title, added, position: 0, ...fields });
const titles = (tracks) => tracks.map((t) => t.title);

test('new songs are the run at the end added after everything before them', () => {
  const order = [song('c', 30), song('a', 10), song('b', 20), song('x', 40), song('y', 50)];
  assert.deepEqual(titles(newSongs(order)), ['x', 'y']);
});

test('a playlist saved in one go still finds songs added later', () => {
  const order = [song('a', 5), song('b', 5), song('c', 5), song('x', 9)];
  assert.deepEqual(titles(newSongs(order)), ['x']);
});

test('a sorted playlist with nothing added has no new songs', () => {
  assert.deepEqual(newSongs([song('b', 20), song('a', 10), song('c', 15)]), []);
});

test('a playlist still in the order songs were added has nothing sorted to fit into', () => {
  assert.equal(newSongs([song('a', 1), song('b', 2), song('c', 3)]), null);
  assert.equal(newSongs([]), null);
});

test('songs with no date added count as the oldest', () => {
  assert.deepEqual(titles(newSongs([song('b', 0), song('a', 0), song('x', 7)])), ['x']);
});

test('fitting by a ranked sort keeps old songs in their order and matches the full sort', () => {
  const bpm = (title, beats, added) => song(title, added, { audio: { bpm: beats, key: 0, mode: 1, energy: 0.5, valence: 0.5 } });
  const order = [bpm('80', 80, 1), bpm('100', 100, 2), bpm('140', 140, 3), bpm('120new', 120, 9), bpm('90new', 90, 10)];
  const fresh = new Set(order.slice(3));
  assert.deepEqual(titles(fitNewSongs('bpm', order, fresh)), ['80', '90new', '100', '120new', '140']);
});

test('fitting by a ranked sort never moves the old songs, even out of that order', () => {
  const sorted = [song('a', 0), song('n', 0), song('b', 0), song('c', 0)];
  const order = [sorted[3], sorted[0], sorted[2], sorted[1]];
  const result = fitBySort(order, new Set([sorted[1]]), sorted);
  assert.deepEqual(titles(result.filter((t) => t.title !== 'n')), ['c', 'a', 'b']);
});

test('fitting by joins puts a new song in the gap where it fits best, never at either end', () => {
  const near = (a, b) => Math.abs(a.level - b.level);
  const at = (title, level) => song(title, 0, { level });
  const order = [at('10', 10), at('20', 20), at('40', 40), at('50', 50), at('25new', 25), at('5new', 5)];
  const result = fitByJoins(order, new Set(order.slice(4)), { usable: () => true, cost: near });
  assert.deepEqual(titles(result), ['10', '5new', '20', '25new', '40', '50']);
});

test('new songs a join cannot judge go last', () => {
  const order = [song('a', 0, { ok: true, level: 1 }), song('b', 0, { ok: true, level: 2 }), song('none', 0, { ok: false })];
  const result = fitByJoins(order, new Set([order[2]]), { usable: (t) => t.ok, cost: (a, b) => Math.abs(a.level - b.level) });
  assert.deepEqual(titles(result), ['a', 'b', 'none']);
});

test('aux keeps a new song away from the same artist when another gap is as smooth', () => {
  const audio = { bpm: 120, key: 0, mode: 1, energy: 0.5, valence: 0.5 };
  const order = ['A', 'B', 'C'].map((artist, i) => song(`s${i}`, i, { artist, audio }));
  const newcomer = song('new', 9, { artist: 'A', audio });
  const result = fitNewSongs('aux', [...order, newcomer], new Set([newcomer]));
  assert.deepEqual(titles(result), ['s0', 's1', 'new', 's2']);
});
