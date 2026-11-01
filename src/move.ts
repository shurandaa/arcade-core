import { assertBoard, createBoard } from './board.js';
import type { Board, Direction, Position, SlideResult, TileMove } from './types.js';

const DIRECTIONS: readonly Direction[] = ['up', 'down', 'left', 'right'];

/**
 * Lists the board positions of one line, ordered from the edge tiles slide
 * toward. For `left`, line 0 is row 0 read left to right; for `down`, line 0
 * is column 0 read bottom to top.
 */
function linePositions(size: number, direction: Direction, line: number): Position[] {
	return Array.from({ length: size }, (_, step) => {
		switch (direction) {
			case 'left':
				return { row: line, col: step };
			case 'right':
				return { row: line, col: size - 1 - step };
			case 'up':
				return { row: step, col: line };
			case 'down':
				return { row: size - 1 - step, col: line };
		}
	});
}

function assertDirection(direction: Direction): void {
	if (!DIRECTIONS.includes(direction)) {
		throw new TypeError(`Direction must be one of ${DIRECTIONS.join(', ')}, received ${String(direction)}`);
	}
}

/**
 * Slides every tile toward `direction` and merges equal neighbours. Each tile
 * merges at most once per slide, so `[2, 2, 2, 2]` becomes `[4, 4, 0, 0]`.
 *
 * Returns the new board together with the points earned and the path of every
 * tile, which lets a UI animate tiles. The input board is never modified.
 */
export function slide(board: Board, direction: Direction): SlideResult {
	assertBoard(board);
	assertDirection(direction);

	const size = board.length;
	const next = createBoard(size) as number[][];
	const moves: TileMove[] = [];
	let score = 0;

	for (let line = 0; line < size; line++) {
		const positions = linePositions(size, direction, line);
		const tiles = positions
			.map((position) => ({ position, value: board[position.row][position.col] }))
			.filter((tile) => tile.value !== 0);

		let target = 0;
		for (let i = 0; i < tiles.length; i++) {
			const tile = tiles[i];
			const partner = tiles[i + 1];
			const to = positions[target];

			if (partner && partner.value === tile.value) {
				const merged = tile.value * 2;
				next[to.row][to.col] = merged;
				score += merged;
				moves.push({ from: tile.position, to, value: tile.value, merged: true });
				moves.push({ from: partner.position, to, value: partner.value, merged: true });
				i++;
			} else {
				next[to.row][to.col] = tile.value;
				moves.push({ from: tile.position, to, value: tile.value, merged: false });
			}
			target++;
		}
	}

	const changed = moves.some((m) => m.merged || m.from.row !== m.to.row || m.from.col !== m.to.col);
	return { board: next, score, changed, moves };
}

/** Returns the board after sliding and merging every tile toward `direction`. */
export function move(board: Board, direction: Direction): Board {
	return slide(board, direction).board;
}

/** True when sliding toward `direction` would change the board. */
export function canMove(board: Board, direction: Direction): boolean {
	return slide(board, direction).changed;
}

/** True when at least one direction would change the board. */
export function hasMoves(board: Board): boolean {
	return DIRECTIONS.some((direction) => canMove(board, direction));
}
