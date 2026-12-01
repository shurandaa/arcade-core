import type { Rng } from './types.js';

/** Battleship boards are 10 × 10 unless you ask for another size. */
export const BATTLESHIP_SIZE = 10;

export type ShipType = 'carrier' | 'battleship' | 'cruiser' | 'submarine' | 'destroyer';

export type Orientation = 'horizontal' | 'vertical';

export interface ShipSpec {
	type: ShipType;
	length: number;
}

/** The five ships every player gets, largest first. */
export const FLEET: readonly ShipSpec[] = Object.freeze([
	{ type: 'carrier', length: 5 },
	{ type: 'battleship', length: 4 },
	{ type: 'cruiser', length: 3 },
	{ type: 'submarine', length: 3 },
	{ type: 'destroyer', length: 2 }
]);

/** A cell on a Battleship board. `x` is the column and `y` is the row, both starting at 0. */
export interface Coordinate {
	x: number;
	y: number;
}

/**
 * A ship anchored at its top-left cell (`x`, `y`). A horizontal ship extends
 * to the right, and a vertical ship extends downward.
 */
export interface Ship extends Coordinate {
	type: ShipType;
	length: number;
	orientation: Orientation;
}

export type ShotResult = 'hit' | 'miss';

export interface Shot extends Coordinate {
	result: ShotResult;
}

/**
 * One player's waters: their ships and every shot fired at them, in the order
 * the shots were fired.
 *
 * A board from `hideUnsunkShips` lists only the sunk ships. `hiddenShips`
 * counts the ships that were left out.
 */
export interface BattleshipBoard {
	size: number;
	ships: readonly Ship[];
	shots: readonly Shot[];
	hiddenShips?: number;
}

export interface FireResult {
	board: BattleshipBoard;
	shot: Shot;
	/** The ship this shot sank, or `null` if no ship sank. */
	sunk: Ship | null;
}

/** Creates a board with no ships and no shots. */
export function createEmptyBoard(size: number = BATTLESHIP_SIZE): BattleshipBoard {
	if (!Number.isInteger(size) || size < 1) {
		throw new RangeError(`Board size must be a positive integer, received ${size}`);
	}
	return { size, ships: [], shots: [] };
}

/** True when (`x`, `y`) is a whole-number cell inside the board. */
export function isInBounds(board: BattleshipBoard, x: number, y: number): boolean {
	return Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < board.size && y < board.size;
}

/** Lists the cells a ship covers, starting from its anchor. */
export function shipCells(ship: Ship): Coordinate[] {
	return Array.from({ length: ship.length }, (_, i) =>
		ship.orientation === 'horizontal' ? { x: ship.x + i, y: ship.y } : { x: ship.x, y: ship.y + i }
	);
}

/** Returns the ship covering (`x`, `y`), if there is one. */
export function shipAt(board: BattleshipBoard, x: number, y: number): Ship | undefined {
	return board.ships.find((ship) => shipCells(ship).some((cell) => cell.x === x && cell.y === y));
}

/** Returns the shot already fired at (`x`, `y`), if there is one. */
export function shotAt(board: BattleshipBoard, x: number, y: number): Shot | undefined {
	return board.shots.find((shot) => shot.x === x && shot.y === y);
}

/**
 * True when `ship` fits on the board: it is horizontal or vertical, has a
 * positive length, stays inside the board, and does not overlap another ship.
 */
export function canPlaceShip(board: BattleshipBoard, ship: Ship): boolean {
	if (ship.orientation !== 'horizontal' && ship.orientation !== 'vertical') return false;
	if (!Number.isInteger(ship.length) || ship.length < 1) return false;
	return shipCells(ship).every((cell) => isInBounds(board, cell.x, cell.y) && !shipAt(board, cell.x, cell.y));
}

/** Returns a new board with `ship` added. Throws a `RangeError` if the ship does not fit. */
export function placeShip(board: BattleshipBoard, ship: Ship): BattleshipBoard {
	if (!canPlaceShip(board, ship)) {
		throw new RangeError(`The ${ship.type} cannot be placed at (${ship.x}, ${ship.y})`);
	}
	return { ...board, ships: [...board.ships, { ...ship }] };
}

function draw(random: Rng): number {
	const value = random();
	if (typeof value !== 'number' || !(value >= 0 && value < 1)) {
		throw new RangeError(`random must return a number in [0, 1), received ${value}`);
	}
	return value;
}

/**
 * Returns a 10 × 10 board with the whole fleet placed at random. Ships are
 * horizontal or vertical, stay inside the board, and never overlap. No shots
 * have been fired yet.
 *
 * Each ship is chosen uniformly from every placement that still fits, so the
 * function always succeeds and calls `random` once per ship. Pass a seeded
 * generator to make the result reproducible.
 */
export function createRandomBoard(random: Rng = Math.random, fleet: readonly ShipSpec[] = FLEET): BattleshipBoard {
	let board = createEmptyBoard();
	for (const { type, length } of fleet) {
		const options: Ship[] = [];
		for (const orientation of ['horizontal', 'vertical'] as const) {
			for (let y = 0; y < board.size; y++) {
				for (let x = 0; x < board.size; x++) {
					const ship: Ship = { type, length, x, y, orientation };
					if (canPlaceShip(board, ship)) options.push(ship);
				}
			}
		}
		if (options.length === 0) {
			throw new RangeError(`No room left for the ${type}`);
		}
		board = placeShip(board, options[Math.floor(draw(random) * options.length)]);
	}
	return board;
}

/** True when (`x`, `y`) is on the board and has not been fired at yet. */
export function isValidShot(board: BattleshipBoard, x: number, y: number): boolean {
	return isInBounds(board, x, y) && !shotAt(board, x, y);
}

/** True when every cell of `ship` has been hit. */
export function isShipSunk(board: BattleshipBoard, ship: Ship): boolean {
	return shipCells(ship).every((cell) => shotAt(board, cell.x, cell.y));
}

/** Lists the ships that have been sunk. */
export function sunkShips(board: BattleshipBoard): Ship[] {
	return board.ships.filter((ship) => isShipSunk(board, ship));
}

/**
 * Fires at (`x`, `y`) and returns the new board, the recorded shot, and the
 * ship it sank, if any. Throws a `RangeError` when the shot is off the board
 * or repeats an earlier one. The input board is never modified.
 *
 * Only call this on a board with every ship on it, not on one from
 * `hideUnsunkShips`.
 */
export function fireShot(board: BattleshipBoard, x: number, y: number): FireResult {
	if (!isValidShot(board, x, y)) {
		throw new RangeError(
			isInBounds(board, x, y) ? `(${x}, ${y}) has already been fired at` : `(${x}, ${y}) is off the board`
		);
	}
	const ship = shipAt(board, x, y);
	const shot: Shot = { x, y, result: ship ? 'hit' : 'miss' };
	const next: BattleshipBoard = { ...board, shots: [...board.shots, shot] };
	const sunk = ship && isShipSunk(next, ship) ? ship : null;
	return { board: next, shot, sunk };
}

/** Returns a new board with the shot at (`x`, `y`) recorded as a hit or a miss. */
export function updateBoard(board: BattleshipBoard, x: number, y: number): BattleshipBoard {
	return fireShot(board, x, y).board;
}

/**
 * True when the fleet on this board has been destroyed: the board has at
 * least one ship, every ship is sunk, and no ships are hidden.
 *
 * This also works on a board from `hideUnsunkShips`, so a player can check
 * the opponent's board without seeing where the ships are.
 */
export function isGameComplete(board: BattleshipBoard): boolean {
	return (board.hiddenShips ?? 0) === 0 && board.ships.length > 0 && board.ships.every((ship) => isShipSunk(board, ship));
}

/**
 * Returns the board as the opponent may see it: every shot, but only the
 * ships that have been sunk. `hiddenShips` counts the ships left out.
 */
export function hideUnsunkShips(board: BattleshipBoard): BattleshipBoard {
	const visible = sunkShips(board);
	return {
		size: board.size,
		ships: visible.map((ship) => ({ ...ship })),
		shots: board.shots.map((shot) => ({ ...shot })),
		hiddenShips: board.ships.length - visible.length + (board.hiddenShips ?? 0)
	};
}
