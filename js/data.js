'use strict';
const PUZZLES = [...window.FJALEKRYQ_1, ...window.FJALEKRYQ_2, ...window.FJALEKRYQ_3];
const byId = Object.fromEntries(PUZZLES.map(puzzle => [puzzle.id, puzzle]));
function challengeCount(level = 4) {
  return level === 4 ? PUZZLES.length : PUZZLES.filter(puzzle => puzzle.level === level).length;
}
