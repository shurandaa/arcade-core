import type { Rng } from './types.js';

/** A deterministic random number generator whose position can be saved and resumed. */
export interface SeededRng extends Rng {
	/** The internal 32-bit state. Pass it back to `createSeededRng` to resume the sequence. */
	readonly state: number;
}

/**
 * Converts any string or number into a 32-bit unsigned integer seed.
 * Integers are used as-is (modulo 2^32); everything else is hashed with FNV-1a.
 */
export function hashSeed(seed: string | number): number {
	if (typeof seed === 'number' && Number.isInteger(seed)) {
		return seed >>> 0;
	}
	let hash = 0x811c9dc5;
	for (const char of String(seed)) {
		hash ^= char.codePointAt(0)!;
		hash = Math.imul(hash, 0x01000193);
	}
	return hash >>> 0;
}

/**
 * Creates a seeded random number generator (mulberry32). The same seed always
 * produces the same sequence, so the same seed and the same moves reproduce a
 * game exactly.
 *
 * To resume a saved sequence, pass the generator's `state` as the second
 * argument; the seed is then ignored.
 */
export function createSeededRng(seed: string | number, state: number = hashSeed(seed)): SeededRng {
	let current = state >>> 0;

	const rng = () => {
		current = (current + 0x6d2b79f5) >>> 0;
		let t = current;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};

	return Object.defineProperty(rng, 'state', { get: () => current, enumerable: true }) as SeededRng;
}
