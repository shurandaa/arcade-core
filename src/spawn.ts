import { assertBoard, emptyCells } from './board.js';
import type { Board, Rng, SpawnResult } from './types.js';

/** Chance that a spawned tile is a 4 instead of a 2. */
export const FOUR_PROBABILITY = 0.1;

function draw(rng: Rng): number {
	const value = rng();
	if (typeof value !== 'number' || !(value >= 0 && value < 1)) {
		throw new RangeError(`rng must return a number in [0, 1), received ${value}`);
	}
	return value;
}

/**
 * Places a 2 (90%) or a 4 (10%) in a random empty cell and reports where it
 * went. A full board is returned as an unchanged copy with `position: null`.
 *
 * The function reads randomness only from `rng`; pass a seeded generator to
 * make games reproducible. The input board is never modified.
 */
export function spawnTile(board: Board, rng: Rng = Math.random): SpawnResult {
	assertBoard(board);
	const copy = board.map((row) => [...row]);
	const empty = emptyCells(board);
	if (empty.length === 0) {
		return { board: copy, position: null, value: null };
	}

	const position = empty[Math.floor(draw(rng) * empty.length)];
	const value = draw(rng) < FOUR_PROBABILITY ? 4 : 2;
	copy[position.row][position.col] = value;
	return { board: copy, position, value };
}

/** Returns a new board with a 2 or 4 added to a random empty cell. */
export function spawn(board: Board, rng: Rng = Math.random): Board {
	return spawnTile(board, rng).board;
}
