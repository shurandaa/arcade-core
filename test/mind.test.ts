import { describe, expect, it } from 'vitest';
import {
	createGame,
	createSeededRng,
	dealLevel,
	gameResult,
	isGameOver,
	isLevelComplete,
	parseClientMessage,
	playCard,
	removePlayer,
	type MindState
} from '../src/index.js';

const state = (hands: Record<string, number[]>, extra: Partial<MindState> = {}): MindState => ({
	level: 1,
	totalLevels: 4,
	lives: 3,
	pile: [],
	hands,
	...extra
});

describe('dealLevel', () => {
	it('gives each player `level` different cards, sorted', () => {
		const hands = dealLevel(3, 4, createSeededRng(1));
		expect(hands).toHaveLength(4);
		for (const hand of hands) {
			expect(hand).toHaveLength(3);
			expect([...hand].sort((a, b) => a - b)).toEqual(hand);
		}
		const all = hands.flat();
		expect(new Set(all).size).toBe(12);
		expect(all.every((c) => c >= 1 && c <= 100)).toBe(true);
	});

	it('deals the same cards for the same seed', () => {
		expect(dealLevel(2, 3, createSeededRng('x'))).toEqual(dealLevel(2, 3, createSeededRng('x')));
	});
});

describe('createGame', () => {
	it('starts at level 1 with one life per player', () => {
		const game = createGame(['a', 'b', 'c'], createSeededRng(7));
		expect(game.level).toBe(1);
		expect(game.lives).toBe(3);
		expect(Object.values(game.hands).map((h) => h.length)).toEqual([1, 1, 1]);
	});
});

describe('playCard', () => {
	it('plays the lowest card onto the pile', () => {
		const result = playCard(state({ a: [10, 50], b: [30] }), 'a')!;
		expect(result.play).toEqual({ playerId: 'a', card: 10, discarded: [] });
		expect(result.state.pile).toEqual([10]);
		expect(result.state.hands).toEqual({ a: [50], b: [30] });
		expect(result.state.lives).toBe(3);
	});

	it('discards every lower card and costs exactly one life', () => {
		const result = playCard(state({ a: [40], b: [5, 30, 60], c: [20] }), 'a')!;
		expect(result.play.discarded).toEqual([
			{ playerId: 'b', card: 5 },
			{ playerId: 'b', card: 30 },
			{ playerId: 'c', card: 20 }
		]);
		expect(result.state.hands).toEqual({ a: [], b: [60], c: [] });
		expect(result.state.lives).toBe(2);
	});

	it('returns null when the player has no cards', () => {
		expect(playCard(state({ a: [], b: [3] }), 'a')).toBeNull();
		expect(playCard(state({ a: [1] }), 'nobody')).toBeNull();
	});

	it('does not change the state it was given', () => {
		const before = state({ a: [10], b: [5] });
		playCard(before, 'a');
		expect(before).toEqual(state({ a: [10], b: [5] }));
	});
});

describe('end of level and game', () => {
	it('detects a cleared level, a win and a loss', () => {
		expect(isLevelComplete(state({ a: [], b: [] }))).toBe(true);
		expect(isLevelComplete(state({ a: [], b: [9] }))).toBe(false);
		expect(gameResult(state({ a: [] }, { level: 4 }))).toBe('won');
		expect(gameResult(state({ a: [] }, { level: 2 }))).toBeNull();
		expect(gameResult(state({ a: [9] }, { lives: 0 }))).toBe('lost');
		expect(isGameOver(state({ a: [9] }))).toBe(false);
	});

	it('removePlayer takes their cards out of the level', () => {
		const next = removePlayer(state({ a: [], b: [42] }), 'b');
		expect(next.hands).toEqual({ a: [] });
		expect(isLevelComplete(next)).toBe(true);
	});
});

describe('parseClientMessage', () => {
	it('accepts the three message types', () => {
		expect(parseClientMessage('{"type":"join","payload":{"roomId":"ab12","ticket":"t"}}')).toEqual({
			type: 'join',
			payload: { roomId: 'ab12', ticket: 't' }
		});
		expect(parseClientMessage('{"type":"start","payload":{}}')).toEqual({ type: 'start', payload: {} });
		expect(parseClientMessage('{"type":"play","payload":{"card":7}}')).toEqual({ type: 'play', payload: { card: 7 } });
	});

	it('rejects anything else', () => {
		for (const raw of [
			'not json',
			'[]',
			'{"type":"play"}',
			'{"type":"play","payload":{"card":"7"}}',
			'{"type":"play","payload":{"card":7.5}}',
			'{"type":"win","payload":{}}',
			'{"type":"join","payload":{"roomId":1,"ticket":"t"}}'
		]) {
			expect(parseClientMessage(raw)).toBeNull();
		}
	});
});
