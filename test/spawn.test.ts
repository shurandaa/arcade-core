import { describe, expect, it } from 'vitest';
import { createBoard, emptyCells, spawn, spawnTile, type Board } from '../src/index.js';

/** Returns the given values in order, for deterministic tests. */
const sequence = (...values: number[]) => {
	let i = 0;
	return () => values[i++ % values.length];
};

describe('spawn', () => {
	it('adds exactly one 2 or 4 to an empty cell', () => {
		const board = spawn(createBoard());
		const tiles = board.flat().filter((v) => v !== 0);
		expect(tiles).toHaveLength(1);
		expect([2, 4]).toContain(tiles[0]);
	});

	it('uses the rng to choose the cell and the value', () => {
		// 0.99 picks the last of 16 empty cells; 0.05 is below the 10% chance of a 4.
		const result = spawnTile(createBoard(), sequence(0.99, 0.05));
		expect(result.position).toEqual({ row: 3, col: 3 });
		expect(result.value).toBe(4);
		expect(spawnTile(createBoard(), sequence(0, 0.5)).value).toBe(2);
	});

	it('only chooses among empty cells', () => {
		const board: Board = [
			[2, 2, 2, 2],
			[2, 2, 2, 2],
			[2, 2, 0, 2],
			[2, 2, 2, 2]
		];
		expect(spawnTile(board, sequence(0.7, 0.5)).position).toEqual({ row: 2, col: 2 });
	});

	it('returns an unchanged copy when the board is full', () => {
		const board: Board = Array.from({ length: 4 }, () => [2, 4, 2, 4]);
		const result = spawnTile(board);
		expect(result.position).toBeNull();
		expect(result.board).toEqual(board);
		expect(result.board).not.toBe(board);
	});

	it('does not modify the input board', () => {
		const board = createBoard();
		spawn(board);
		expect(emptyCells(board)).toHaveLength(16);
	});

	it('rejects an rng that returns values outside [0, 1)', () => {
		expect(() => spawn(createBoard(), () => 1)).toThrow(RangeError);
	});
});
