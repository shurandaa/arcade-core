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
export {
	DEFAULT_LEVELS,
	HIGHEST_CARD,
	LOWEST_CARD,
	MAX_PLAYERS,
	MIN_PLAYERS,
	createGame,
	dealLevel,
	gameResult,
	isGameOver,
	isLevelComplete,
	playCard,
	removePlayer,
	startLevel,
	type MindState,
	type Play
} from './mind/rules.js';
export {
	parseClientMessage,
	type ClientMessage,
	type ErrorCode,
	type GameResult,
	type GameView,
	type PlayerView,
	type RoomStatus,
	type RoomView,
	type ServerMessage
} from './mind/protocol.js';
