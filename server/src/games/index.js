// games/index.js — registry of playable games. GameManager looks games up here.
// This repo ships one U.S. History Unit 3 game: Ratify It! Federalist vs.
// Anti-Federalist Showdown.

import usRatifyIt from './usRatifyIt.js';

export const GAMES = {
  [usRatifyIt.id]: usRatifyIt,
};

export function getGame(id) {
  return GAMES[id] || null;
}
