export type { Board, Direction, Position, Rng, SlideResult, SpawnResult, TileMove } from './types.js';
export { DEFAULT_SIZE, boardsEqual, createBoard, emptyCells, maxTile } from './board.js';
export { canMove, hasMoves, move, slide } from './move.js';
export { FOUR_PROBABILITY, spawn, spawnTile } from './spawn.js';
export { createSeededRng, hashSeed, type SeededRng } from './random.js';
export {
	BATTLESHIP_SIZE,
	FLEET,
	canPlaceShip,
	createEmptyBoard,
	createRandomBoard,
	fireShot,
	hideUnsunkShips,
	isGameComplete,
	isInBounds,
	isShipSunk,
	isValidShot,
	placeShip,
	shipAt,
	shipCells,
	shotAt,
	sunkShips,
	updateBoard,
	type BattleshipBoard,
	type Coordinate,
	type FireResult,
	type Orientation,
	type Ship,
	type ShipSpec,
	type ShipType,
	type Shot,
	type ShotResult
} from './battleship.js';
