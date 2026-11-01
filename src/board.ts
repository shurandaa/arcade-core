import type { Board, Position } from './types.js';

export const DEFAULT_SIZE = 4;

/** Creates an empty `size` × `size` board. */
export function createBoard(size: number = DEFAULT_SIZE): Board {
	if (!Number.isInteger(size) || size < 1) {
		throw new RangeError(`Board size must be a positive integer, received ${size}`);
	}
	return Array.from({ length: size }, () => Array<number>(size).fill(0));
}

/** Lists every empty cell in reading order (left to right, top to bottom). */
export function emptyCells(board: Board): Position[] {
	const cells: Position[] = [];
	board.forEach((row, rowIndex) => {
		row.forEach((value, colIndex) => {
			if (value === 0) cells.push({ row: rowIndex, col: colIndex });
		});
	});
	return cells;
}

/** Returns the largest tile on the board, or 0 for an empty board. */
export function maxTile(board: Board): number {
	return Math.max(0, ...board.flat());
}

export function boardsEqual(a: Board, b: Board): boolean {
	return a.length === b.length && a.every((row, r) => row.length === b[r].length && row.every((value, c) => value === b[r][c]));
}

export function assertBoard(board: Board): void {
	if (!Array.isArray(board) || board.length === 0) {
		throw new TypeError('Board must be a non-empty array of rows');
	}
	for (const row of board) {
		if (!Array.isArray(row) || row.length !== board.length) {
			throw new TypeError('Board must be square');
		}
		for (const value of row) {
			if (!Number.isInteger(value) || value < 0) {
				throw new TypeError(`Board cells must be non-negative integers, received ${value}`);
			}
		}
	}
}
