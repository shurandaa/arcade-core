# Changelog

All notable changes to this package are documented here. This project follows [Semantic Versioning](https://semver.org/).

## [1.3.0] - 2026-12-07

### Added

- The Mind rules, as pure functions:
  - `dealLevel(level, playerCount, random?)` deals `level` different cards from 1 to 100 to each player, each hand sorted.
  - `playCard(state, playerId)` plays that player's lowest card. Lower cards still in any hand are discarded and the team loses one life. Returns `null` when the player has no cards.
  - `isLevelComplete(state)` and `isGameOver(state)`, plus `gameResult(state)` (`'won'`, `'lost'` or `null`).
  - `createGame`, `startLevel` and `removePlayer` helpers, and the `MIN_PLAYERS`, `MAX_PLAYERS`, `DEFAULT_LEVELS`, `LOWEST_CARD` and `HIGHEST_CARD` constants.
- The WebSocket protocol for The Mind as TypeScript types: `ClientMessage` and `ServerMessage` are unions told apart by their `type` field, with `RoomView`, `PlayerView`, `GameView`, `RoomStatus`, `GameResult` and `ErrorCode`.
- `parseClientMessage(raw)` checks a raw socket message and returns a `ClientMessage`, or `null` if it doesn't match the protocol.

Nothing existing changed, so 1.2.x users can upgrade without code changes.

## [1.2.0] - 2026-11-30

### Added

- Battleship logic. The four main functions are:
  - `isValidShot(board, x, y)` returns `true` when a cell is on the board and has not been fired at.
  - `updateBoard(board, x, y)` returns a new board that records the shot as a hit or a miss.
  - `createRandomBoard(random?)` places the five-ship fleet at random, with no overlaps and no ship off the board.
  - `isGameComplete(board)` returns `true` once every ship is sunk.
- `fireShot` works like `updateBoard`, but also returns the shot and the ship it sank.
- `hideUnsunkShips` returns the opponent's view of a board: every shot, but only the sunk ships.
- Helpers: `createEmptyBoard`, `placeShip`, `canPlaceShip`, `shipCells`, `shipAt`, `shotAt`, `isShipSunk`, `sunkShips`, `isInBounds`, `FLEET`, and `BATTLESHIP_SIZE`.
- Types: `BattleshipBoard`, `Ship`, `ShipSpec`, `ShipType`, `Shot`, `ShotResult`, `Coordinate`, `Orientation`, and `FireResult`.

## [1.1.0] - 2026-11-01

### Added

- `createSeededRng(seed, state?)` is a deterministic random number generator for `spawn`. The same seed and the same moves now reproduce a game. You can save the generator's `state` and pass it back later to resume a game.
- `hashSeed(seed)` turns any string or number into a 32-bit seed.
- `SeededRng` type.

## [1.0.0] - 2026-11-01

### Added

- `move(board, direction)` slides and merges tiles. Each tile merges at most once per move.
- `spawn(board, rng?)` adds a 2 (90%) or a 4 (10%) to a random empty cell.
- `canMove(board, direction)` and `hasMoves(board)` detect invalid moves and the end of the game.
- `slide` and `spawnTile` return the same results as `move` and `spawn`, plus details for scoring and animation.
- `createBoard`, `emptyCells`, `maxTile`, and `boardsEqual` helpers.
- TypeScript type declarations.
