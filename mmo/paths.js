/* Path logic for Massive Mass Outbreaks in Pokémon Legends: Arceus.
 *
 * Four Pokémon are always out at the start, so a wave of N has N - 4 left to respawn.
 * Clearing k at once (1-4) makes the game roll k slots together. If fewer than k are
 * left, the empty "ghost" slots are rolled first and the real Pokémon come last.
 * After each roll the seed moves on by an amount that depends on k.
 *
 * So a Pokémon is identified by (the clears made before it, its slot in the roll).
 * Two rows that reach the same pair show you the very same Pokémon.
 */
(function (root) {
  'use strict';
  const FIELD = 4;

  function buildRows(size) {
    const rows = [];
    (function walk(steps, left, seen) {
      for (let k = 1; k <= FIELD; k++) {
        const real = Math.min(k, left);
        const prefix = steps.join('-');
        const now = seen.slice();
        for (let slot = k - real + 1; slot <= k; slot++) now.push(prefix + '|' + slot);
        const next = steps.concat(k);
        if (left - real > 0) { walk(next, left - real, now); continue; }
        rows.push({
          id: next.join('-'),
          steps: next,
          tail: FIELD - k + real,          // still standing once nothing more can spawn
          seen: now,                       // every respawned Pokémon this row shows
          repeat: isRepeat(k, left)
        });
      }
    })([], size - FIELD, []);
    return rows;
  }

  /* A last clear of 3 with two or three left only shows slots that sibling rows
   * already show (clear 1, clear 2 and clear 4 cover them between them). */
  function isRepeat(k, left) { return k === 3 && (left === 2 || left === 3); }

  /* keepRepeats: a later wave follows, and repeats still re-roll that wave. */
  function listRows(size, keepRepeats) {
    const rows = buildRows(size);
    return keepRepeats ? rows : rows.filter(r => !r.repeat);
  }

  const api = { FIELD, buildRows, listRows };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MMO = api;
})(typeof self !== 'undefined' ? self : this);
