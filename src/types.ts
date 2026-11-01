/**
 * A square grid of tile values, indexed as `board[row][column]`.
 * `0` marks an empty cell; any other number is a tile value (2, 4, 8, ...).
 */
export type Board = readonly (readonly number[])[];

export type Direction = 'up' | 'down' | 'left' | 'right';

/** A random number source returning a float in the range [0, 1), like `Math.random`. */
export type Rng = () => number;

export interface Position {
	row: number;
	col: number;
}

/** Where one tile from the input board ended up after a slide. */
export interface TileMove {
	from: Position;
	to: Position;
	/** Value of the tile before the move. */
	value: number;
	/** True when this tile combined with another tile at `to`. */
	merged: boolean;
}

export interface SlideResult {
	board: Board;
	/** Points earned: the sum of every tile created by a merge. */
	score: number;
	/** False when the direction leaves the board unchanged. */
	changed: boolean;
	moves: TileMove[];
}

export interface SpawnResult {
	board: Board;
	/** The cell that received the new tile, or `null` when the board was full. */
	position: Position | null;
	value: number | null;
}
