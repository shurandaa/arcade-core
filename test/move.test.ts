import { describe, expect, it } from 'vitest';
import { canMove, hasMoves, move, slide, type Board, type Direction } from '../src/index.js';

const row = (values: number[]): Board => [values, [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];

describe('move', () => {
	it.each([
		[[0, 2, 0, 2], [4, 0, 0, 0]],
		[[2, 2, 2, 2], [4, 4, 0, 0]],
		[[4, 4, 8, 0], [8, 8, 0, 0]],
		[[2, 2, 4, 4], [4, 8, 0, 0]],
		[[2, 4, 2, 4], [2, 4, 2, 4]],
		[[8, 0, 0, 8], [16, 0, 0, 0]],
		[[2, 2, 2, 0], [4, 2, 0, 0]]
	])('slides %j left to %j', (input, expected) => {
		expect(move(row(input), 'left')[0]).toEqual(expected);
	});

	it('merges the tiles nearest the destination edge first', () => {
		expect(move(row([2, 2, 2, 0]), 'right')[0]).toEqual([0, 0, 2, 4]);
	});

	it('moves columns up and down', () => {
		const board: Board = [
			[2, 0, 0, 0],
			[2, 0, 0, 0],
			[4, 0, 0, 0],
			[4, 0, 0, 0]
		];
		expect(move(board, 'up').map((r) => r[0])).toEqual([4, 8, 0, 0]);
		expect(move(board, 'down').map((r) => r[0])).toEqual([0, 0, 4, 8]);
	});

	it('does not modify the input board', () => {
		const board = [
			[2, 2, 0, 0],
			[0, 0, 0, 0],
			[0, 0, 0, 0],
			[0, 0, 0, 4]
		];
		const snapshot = board.map((r) => [...r]);
		move(board, 'left');
		move(board, 'down');
		expect(board).toEqual(snapshot);
	});

	it('rejects unknown directions and malformed boards', () => {
		expect(() => move(row([2, 0, 0, 0]), 'diagonal' as Direction)).toThrow(TypeError);
		expect(() => move([[2, 0], [0]], 'left')).toThrow(TypeError);
	});
});

describe('slide', () => {
	it('scores the value of each merged tile', () => {
		expect(slide(row([2, 2, 2, 2]), 'left').score).toBe(8);
		expect(slide(row([4, 4, 8, 0]), 'left').score).toBe(8);
		expect(slide(row([2, 4, 8, 16]), 'left').score).toBe(0);
	});

	it('reports where each tile travelled', () => {
		const { moves } = slide(row([0, 2, 0, 2]), 'left');
		expect(moves).toEqual([
			{ from: { row: 0, col: 1 }, to: { row: 0, col: 0 }, value: 2, merged: true },
			{ from: { row: 0, col: 3 }, to: { row: 0, col: 0 }, value: 2, merged: true }
		]);
	});
});

describe('canMove', () => {
	it('is false when a direction leaves the board unchanged', () => {
		expect(canMove(row([2, 4, 0, 0]), 'left')).toBe(false);
		expect(canMove(row([2, 4, 0, 0]), 'right')).toBe(true);
		expect(canMove(row([2, 4, 0, 0]), 'up')).toBe(false);
		expect(canMove(row([2, 4, 0, 0]), 'down')).toBe(true);
	});

	it('is true when a stationary line can merge', () => {
		expect(canMove(row([2, 2, 4, 8]), 'left')).toBe(true);
	});
});

describe('hasMoves', () => {
	it('is true for a full board with an equal neighbour', () => {
		expect(
			hasMoves([
				[2, 4, 2, 4],
				[4, 2, 4, 2],
				[2, 4, 2, 4],
				[4, 2, 4, 4]
			])
		).toBe(true);
	});

	it('is false for a full board with no equal neighbours', () => {
		expect(
			hasMoves([
				[2, 4, 2, 4],
				[4, 2, 4, 2],
				[2, 4, 2, 4],
				[4, 2, 4, 2]
			])
		).toBe(false);
	});

	it('is false for an empty board', () => {
		expect(hasMoves(row([0, 0, 0, 0]))).toBe(false);
	});
});
