import { describe, expect, it } from 'vitest';
import { createBoard, createSeededRng, hashSeed, move, spawn, type Board, type Rng } from '../src/index.js';

const take = (rng: Rng, count: number) => Array.from({ length: count }, () => rng());

describe('hashSeed', () => {
	it('keeps integers and hashes strings deterministically', () => {
		expect(hashSeed(42)).toBe(42);
		expect(hashSeed(-1)).toBe(0xffffffff);
		expect(hashSeed('arcade')).toBe(hashSeed('arcade'));
		expect(hashSeed('arcade')).not.toBe(hashSeed('Arcade'));
	});
});

describe('createSeededRng', () => {
	it('returns numbers in [0, 1)', () => {
		for (const value of take(createSeededRng('range'), 1000)) {
			expect(value).toBeGreaterThanOrEqual(0);
			expect(value).toBeLessThan(1);
		}
	});

	it('repeats the same sequence for the same seed', () => {
		expect(take(createSeededRng('daily'), 20)).toEqual(take(createSeededRng('daily'), 20));
		expect(take(createSeededRng('daily'), 20)).not.toEqual(take(createSeededRng('weekly'), 20));
	});

	it('resumes from a saved state', () => {
		const original = createSeededRng(7);
		take(original, 5);
		const resumed = createSeededRng(7, original.state);
		expect(take(resumed, 10)).toEqual(take(original, 10));
	});

	it('reproduces a whole game when combined with spawn', () => {
		const play = () => {
			const rng = createSeededRng('replay');
			let board: Board = spawn(spawn(createBoard(), rng), rng);
			for (const direction of ['left', 'up', 'right', 'down', 'left'] as const) {
				board = spawn(move(board, direction), rng);
			}
			return board;
		};
		expect(play()).toEqual(play());
	});
});
