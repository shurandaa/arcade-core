import { describe, expect, it } from 'vitest';
import {
	FLEET,
	canPlaceShip,
	createEmptyBoard,
	createRandomBoard,
	createSeededRng,
	fireShot,
	hideUnsunkShips,
	isGameComplete,
	isValidShot,
	placeShip,
	shipCells,
	updateBoard,
	type BattleshipBoard,
	type Ship
} from '../src/index.js';

const destroyer: Ship = { type: 'destroyer', length: 2, x: 0, y: 0, orientation: 'horizontal' };
const cruiser: Ship = { type: 'cruiser', length: 3, x: 9, y: 7, orientation: 'vertical' };
const smallFleet = (): BattleshipBoard => placeShip(placeShip(createEmptyBoard(), destroyer), cruiser);

describe('shipCells and canPlaceShip', () => {
	it('extends horizontal ships right and vertical ships down', () => {
		expect(shipCells(destroyer)).toEqual([
			{ x: 0, y: 0 },
			{ x: 1, y: 0 }
		]);
		expect(shipCells(cruiser)).toEqual([
			{ x: 9, y: 7 },
			{ x: 9, y: 8 },
			{ x: 9, y: 9 }
		]);
	});

	it('rejects ships that leave the board or overlap', () => {
		const board = smallFleet();
		expect(canPlaceShip(board, { ...destroyer, x: 9, y: 5 })).toBe(false);
		expect(canPlaceShip(board, { ...cruiser, x: 0, y: 8 })).toBe(false);
		expect(canPlaceShip(board, { ...destroyer, x: 1, y: 0, orientation: 'vertical' })).toBe(false);
		expect(canPlaceShip(board, { ...destroyer, x: 2, y: 0 })).toBe(true);
		expect(() => placeShip(board, destroyer)).toThrow(RangeError);
	});
});

describe('createRandomBoard', () => {
	it('places the whole fleet inside the board without overlaps', () => {
		for (let seed = 0; seed < 200; seed++) {
			const board = createRandomBoard(createSeededRng(seed));
			expect(board.size).toBe(10);
			expect(board.shots).toEqual([]);
			expect(board.ships.map(({ type, length }) => ({ type, length }))).toEqual(FLEET);

			const cells = board.ships.flatMap(shipCells);
			expect(cells).toHaveLength(17);
			expect(new Set(cells.map((c) => `${c.x},${c.y}`)).size).toBe(17);
			for (const cell of cells) {
				expect(cell.x).toBeGreaterThanOrEqual(0);
				expect(cell.y).toBeGreaterThanOrEqual(0);
				expect(cell.x).toBeLessThan(10);
				expect(cell.y).toBeLessThan(10);
			}
		}
	});

	it('is reproducible with the same random source', () => {
		expect(createRandomBoard(createSeededRng('fleet'))).toEqual(createRandomBoard(createSeededRng('fleet')));
		expect(createRandomBoard(createSeededRng('a'))).not.toEqual(createRandomBoard(createSeededRng('b')));
	});

	it('uses the random value to pick among the placements that fit', () => {
		const board = createRandomBoard(() => 0);
		// 0 always picks the first horizontal placement in reading order that still fits.
		expect(board.ships[0]).toMatchObject({ type: 'carrier', x: 0, y: 0, orientation: 'horizontal' });
		expect(board.ships[1]).toMatchObject({ type: 'battleship', x: 5, y: 0, orientation: 'horizontal' });
	});

	it('rejects a random source that returns values outside [0, 1)', () => {
		expect(() => createRandomBoard(() => 1)).toThrow(RangeError);
	});
});

describe('isValidShot', () => {
	it('accepts cells on the board that have not been fired at', () => {
		const board = smallFleet();
		expect(isValidShot(board, 0, 0)).toBe(true);
		expect(isValidShot(board, 9, 9)).toBe(true);
		expect(isValidShot(updateBoard(board, 0, 0), 0, 0)).toBe(false);
	});

	it('rejects cells off the board and non-integer coordinates', () => {
		const board = smallFleet();
		expect(isValidShot(board, -1, 0)).toBe(false);
		expect(isValidShot(board, 0, 10)).toBe(false);
		expect(isValidShot(board, 1.5, 2)).toBe(false);
		expect(isValidShot(board, Number.NaN, 2)).toBe(false);
	});
});

describe('updateBoard and fireShot', () => {
	it('records hits and misses without changing the input board', () => {
		const board = smallFleet();
		const afterHit = updateBoard(board, 1, 0);
		expect(afterHit.shots).toEqual([{ x: 1, y: 0, result: 'hit' }]);
		expect(updateBoard(afterHit, 5, 5).shots.at(-1)).toEqual({ x: 5, y: 5, result: 'miss' });
		expect(board.shots).toEqual([]);
	});

	it('reports the ship that a shot sinks', () => {
		const first = fireShot(smallFleet(), 0, 0);
		expect(first.sunk).toBeNull();
		const second = fireShot(first.board, 1, 0);
		expect(second.shot.result).toBe('hit');
		expect(second.sunk).toMatchObject({ type: 'destroyer' });
	});

	it('throws on repeated or off-board shots', () => {
		const board = updateBoard(smallFleet(), 3, 3);
		expect(() => updateBoard(board, 3, 3)).toThrow(/already/);
		expect(() => updateBoard(board, 10, 3)).toThrow(/off the board/);
	});
});

describe('isGameComplete', () => {
	const sinkAll = (board: BattleshipBoard) =>
		board.ships
			.flatMap(shipCells)
			.reduce((b, cell) => (isValidShot(b, cell.x, cell.y) ? updateBoard(b, cell.x, cell.y) : b), board);

	it('is false until every ship is sunk', () => {
		let board = smallFleet();
		expect(isGameComplete(board)).toBe(false);
		board = updateBoard(updateBoard(board, 0, 0), 1, 0);
		expect(isGameComplete(board)).toBe(false);
		expect(isGameComplete(sinkAll(board))).toBe(true);
	});

	it('is false for a board with no ships', () => {
		expect(isGameComplete(createEmptyBoard())).toBe(false);
	});

	it('works on a random board', () => {
		const board = createRandomBoard(createSeededRng(7));
		expect(isGameComplete(sinkAll(board))).toBe(true);
	});

	it('works on a board with hidden ships', () => {
		const board = updateBoard(updateBoard(smallFleet(), 0, 0), 1, 0);
		expect(isGameComplete(hideUnsunkShips(board))).toBe(false);
		expect(isGameComplete(hideUnsunkShips(sinkAll(board)))).toBe(true);
	});
});

describe('hideUnsunkShips', () => {
	it('keeps every shot but only the sunk ships', () => {
		const board = [
			[0, 0],
			[1, 0],
			[9, 7],
			[4, 4]
		].reduce((b, [x, y]) => updateBoard(b, x, y), smallFleet());
		const hidden = hideUnsunkShips(board);
		expect(hidden.shots).toEqual(board.shots);
		expect(hidden.ships).toEqual([destroyer]);
		expect(hidden.hiddenShips).toBe(1);
		expect(JSON.stringify(hidden)).not.toContain('cruiser');
	});
});
