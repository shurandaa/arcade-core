# @shurandaa/arcade-core

Game logic for [2048](https://en.wikipedia.org/wiki/2048_(video_game)), with no framework, DOM, or browser dependency. It works in Node, in the browser, and in any bundler.

All functions are side-effect free. They never modify the board you pass in. Each call returns a new board.

## Install

```sh
npm install @shurandaa/arcade-core
```

## Quick start

```js
import { createBoard, spawn, move, canMove, hasMoves } from '@shurandaa/arcade-core';

let board = spawn(spawn(createBoard())); // 4 × 4 board with two starting tiles

if (canMove(board, 'left')) {
  board = spawn(move(board, 'left'));
}

if (!hasMoves(board)) {
  console.log('Game over');
}
```

## The board

A board is a square array of rows, indexed as `board[row][column]`. `0` marks an empty cell.

```js
const board = [
  [2, 0, 0, 2],
  [0, 4, 0, 0],
  [0, 0, 0, 0],
  [0, 0, 0, 8]
];
```

A direction is one of `'up'`, `'down'`, `'left'`, or `'right'`. Malformed boards and unknown directions throw a `TypeError`.

## API

### `move(board, direction) → Board`

Slides every tile as far as it can toward `direction` and merges equal neighbours. Each tile merges at most once per move, and merges closest to the destination edge happen first.

```js
move([[2, 2, 2, 2], /* … */], 'left'); // first row → [4, 4, 0, 0], not [8, 0, 0, 0]
move([[4, 4, 8, 0], /* … */], 'left'); // first row → [8, 8, 0, 0], not [16, 0, 0, 0]
```

### `spawn(board, rng = Math.random) → Board`

Places a new tile in a random empty cell and returns the new board. The tile is a `2` 90% of the time and a `4` 10% of the time. If the board is full, it returns an unchanged copy.

`rng` is any function that returns a number in `[0, 1)`, just like `Math.random`. Pass a seeded generator to make games reproducible.

### `canMove(board, direction) → boolean`

Returns `true` when moving toward `direction` would change the board. Use it to ignore moves that do nothing. In those cases, no tile should spawn.

### `hasMoves(board) → boolean`

Returns `true` when at least one direction can change the board. When it returns `false`, the game is over. A full board can still have moves if two neighbouring tiles are equal.

### Extra helpers

| Export | Description |
| --- | --- |
| `slide(board, direction)` | Like `move`, but returns `{ board, score, changed, moves }`. `score` is the sum of the merged tiles: two `2`s merging into a `4` scores 4. `moves` lists each tile's `from` and `to` positions, so a UI can animate them. |
| `spawnTile(board, rng?)` | Like `spawn`, but returns `{ board, position, value }` so you know where the new tile appeared. |
| `createBoard(size = 4)` | Creates an empty square board. |
| `emptyCells(board)` | Returns `{ row, col }` positions of empty cells in reading order. |
| `maxTile(board)` | Returns the largest tile value. Use it to check for a win, for example with `maxTile(board) >= 2048`. |
| `boardsEqual(a, b)` | Compares two boards cell by cell. |
| `createSeededRng(seed, state?)` | Creates a deterministic `rng` for `spawn`. Its `.state` can be saved and passed back to resume the sequence. *(since 1.1.0)* |
| `hashSeed(seed)` | Converts a string or number into a 32-bit seed. *(since 1.1.0)* |

TypeScript types (`Board`, `Direction`, `Rng`, `SeededRng`, `Position`, `TileMove`, `SlideResult`, `SpawnResult`) are included.

### Reproducible games

```js
import { createBoard, createSeededRng, move, spawn } from '@shurandaa/arcade-core';

const rng = createSeededRng('daily-challenge');
let board = spawn(spawn(createBoard(), rng), rng);
board = spawn(move(board, 'left'), rng);
// The same seed and the same moves produce the same board every time.

localStorage.setItem('rng', String(rng.state));
const resumed = createSeededRng('daily-challenge', Number(localStorage.getItem('rng')));
```

### Example game loop with scoring

```js
import { slide, spawn, hasMoves } from '@shurandaa/arcade-core';

function play(state, direction) {
  const result = slide(state.board, direction);
  if (!result.changed) return state; // invalid move: no spawn, no score

  const board = spawn(result.board);
  return { board, score: state.score + result.score, over: !hasMoves(board) };
}
```

## Development

```sh
npm install
npm test          # vitest
npm run build     # compiles src/ to dist/
```

See [CHANGELOG.md](./CHANGELOG.md) for release history.

## License

MIT
