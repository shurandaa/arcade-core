export type { Board, Direction, Position, Rng, SlideResult, SpawnResult, TileMove } from './types.js';
export { DEFAULT_SIZE, boardsEqual, createBoard, emptyCells, maxTile } from './board.js';
export { canMove, hasMoves, move, slide } from './move.js';
export { FOUR_PROBABILITY, spawn, spawnTile } from './spawn.js';
export { createSeededRng, hashSeed, type SeededRng } from './random.js';
