# Changelog

All notable changes to this package are documented here. This project follows [Semantic Versioning](https://semver.org/).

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
