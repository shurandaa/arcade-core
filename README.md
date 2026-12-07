# @shurandaa/arcade-core

Game logic for [2048](https://en.wikipedia.org/wiki/2048_(video_game)) and [Battleship](https://en.wikipedia.org/wiki/Battleship_(game)), with no framework, DOM, or browser dependency. It works in Node, in the browser, and in any bundler.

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

TypeScript types (`Board`, `Direction`, `Rng`, `SeededRng`, `Position`, `TileMove`, `SlideResult`, `SpawnResult`, and the Battleship types below) are included.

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

## Battleship *(since 1.2.0)*

A Battleship board holds one player's ships and every shot fired at them. `x` is the column and `y` is the row, both from `0` to `9`.

```js
const board = {
  size: 10,
  ships: [{ type: 'destroyer', length: 2, x: 3, y: 4, orientation: 'horizontal' }], // covers (3,4) and (4,4)
  shots: [{ x: 3, y: 4, result: 'hit' }]
};
```

```js
import { createRandomBoard, isValidShot, fireShot, isGameComplete, hideUnsunkShips } from '@shurandaa/arcade-core';

let board = createRandomBoard();          // carrier 5, battleship 4, cruiser 3, submarine 3, destroyer 2

if (isValidShot(board, 4, 7)) {
  const { board: next, shot, sunk } = fireShot(board, 4, 7);
  board = next;                            // shot.result is 'hit' or 'miss'; sunk is the ship it sank, or null
}

isGameComplete(board);                     // true once every ship is sunk
const forOpponent = hideUnsunkShips(board); // send this to the other player: shots plus sunk ships only
```

| Export | Description |
| --- | --- |
| `isValidShot(board, x, y)` | `true` when the cell is on the board and has not been fired at. |
| `updateBoard(board, x, y)` | Returns a new board that records the shot as a hit or a miss. Throws a `RangeError` for an invalid shot. |
| `createRandomBoard(random = Math.random)` | Returns a 10 × 10 board with the whole fleet placed horizontally or vertically, inside the board, and without overlaps. It calls `random` once per ship, so a seeded `rng` makes the board reproducible. |
| `isGameComplete(board)` | `true` when the board has ships, every ship is sunk, and none are hidden. It also works on a board from `hideUnsunkShips`. |
| `fireShot(board, x, y)` | Like `updateBoard`, but returns `{ board, shot, sunk }`. |
| `hideUnsunkShips(board)` | Keeps every shot and only the sunk ships. `hiddenShips` counts the ships it left out. |
| `createEmptyBoard(size = 10)`, `placeShip(board, ship)`, `canPlaceShip(board, ship)` | Build a board ship by ship. `placeShip` throws if the ship leaves the board or overlaps another ship. |
| `shipCells(ship)`, `shipAt`, `shotAt`, `isShipSunk`, `sunkShips`, `isInBounds` | Small lookups for rendering and rules. |
| `FLEET`, `BATTLESHIP_SIZE` | The five ships and the board size. |

## The Mind *(since 1.3.0)*

A cooperative card game for 2 to 4 players. On level N everyone gets N secret cards from 1 to 100, and the team plays every card onto one pile in rising order, without turns or talking.

```js
import { createGame, playCard, isLevelComplete, gameResult, startLevel } from '@shurandaa/arcade-core';

let state = createGame(['ana', 'ben', 'cy']);  // level 1, one card each, 3 lives
const result = playCard(state, 'ben');          // ben plays his lowest card
if (result) {
  state = result.state;
  result.play.discarded;                        // lower cards that were still held; non-empty means a life was lost
}
if (gameResult(state) === null && isLevelComplete(state)) state = startLevel(state, state.level + 1);
```

| Export | Description |
| --- | --- |
| `dealLevel(level, playerCount, random = Math.random)` | Returns one sorted hand of `level` cards per player. No card is dealt twice. |
| `playCard(state, playerId)` | Returns `{ state, play }`, or `null` if the player has no cards. Costs one life per play, however many cards were discarded. |
| `isLevelComplete(state)` | `true` when every hand is empty. |
| `isGameOver(state)` / `gameResult(state)` | Over when the lives run out (`'lost'`) or the last level is cleared (`'won'`). |
| `createGame(playerIds, random?, totalLevels = 4)`, `startLevel`, `removePlayer` | Start a game, deal the next level, and take out a player who left. |

### WebSocket protocol

Every message is `{ type, payload }`. The API and the SvelteKit app both import these types, so if one side changes a message the other stops compiling.

| Direction | `type` | `payload` |
| --- | --- | --- |
| client → server | `join` | `{ roomId, ticket }`, which must be the first message |
| client → server | `start` | `{}` |
| client → server | `play` | `{ card }`, the lowest card the player sees in their hand |
| server → client | `room` | `RoomView`: the whole room as this player may see it (their own hand, everyone else's card count) |
| server → client | `error` | `{ code, message }` |

`parseClientMessage(raw)` turns a raw string into a `ClientMessage` or `null`, because TypeScript types don't exist at runtime.

## Development

```sh
npm install
npm test          # vitest
npm run build     # compiles src/ to dist/
```

See [CHANGELOG.md](./CHANGELOG.md) for release history.

## License

MIT
