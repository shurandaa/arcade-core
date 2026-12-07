import type { Rng } from '../types.js';

// The Mind: a cooperative card game. Cards run from 1 to 100. On level N each
// player gets N cards, and the team has to play every card onto one pile in
// ascending order without talking.

export const LOWEST_CARD = 1;
export const HIGHEST_CARD = 100;
export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 4;
/** Short enough for a five-minute demo. */
export const DEFAULT_LEVELS = 4;

export interface MindState {
	/** The level being played, starting at 1. */
	level: number;
	totalLevels: number;
	lives: number;
	/** Each player's cards, lowest first, keyed by player id. */
	hands: Record<string, number[]>;
	/** Every card played this level, in order. */
	pile: number[];
}

export interface Play {
	playerId: string;
	card: number;
	/** Cards that were still in someone's hand and lower than `card`. Non-empty means a life was lost. */
	discarded: { playerId: string; card: number }[];
}

/**
 * Deals one level: `level` cards to each of `playerCount` players, all
 * different, each hand sorted lowest first.
 */
export function dealLevel(level: number, playerCount: number, random: Rng = Math.random): number[][] {
	const deck: number[] = [];
	for (let card = LOWEST_CARD; card <= HIGHEST_CARD; card++) deck.push(card);

	// Fisher–Yates shuffle, but only as far as we need cards.
	const needed = level * playerCount;
	for (let i = 0; i < needed; i++) {
		const j = i + Math.floor(random() * (deck.length - i));
		[deck[i], deck[j]] = [deck[j], deck[i]];
	}

	const hands: number[][] = [];
	for (let p = 0; p < playerCount; p++) {
		hands.push(deck.slice(p * level, (p + 1) * level).sort((a, b) => a - b));
	}
	return hands;
}

/** Starts a new game at level 1. The team gets one life per player. */
export function createGame(playerIds: string[], random: Rng = Math.random, totalLevels = DEFAULT_LEVELS): MindState {
	const state: MindState = { level: 0, totalLevels, lives: playerIds.length, hands: {}, pile: [] };
	for (const id of playerIds) state.hands[id] = [];
	return startLevel(state, 1, random);
}

/** Deals `level` to the players already in `state`, keeping the lives. */
export function startLevel(state: MindState, level: number, random: Rng = Math.random): MindState {
	const ids = Object.keys(state.hands);
	const dealt = dealLevel(level, ids.length, random);
	const hands: Record<string, number[]> = {};
	ids.forEach((id, i) => (hands[id] = dealt[i]));
	return { ...state, level, hands, pile: [] };
}

/**
 * `playerId` plays their lowest card. Any lower card still in anyone's hand
 * means the team was out of order: those cards are discarded and the team
 * loses one life (one per play, however many cards were discarded).
 *
 * Returns `null` if the player has no cards.
 */
export function playCard(state: MindState, playerId: string): { state: MindState; play: Play } | null {
	const hand = state.hands[playerId];
	if (!hand || hand.length === 0) return null;

	const card = hand[0];
	const discarded: Play['discarded'] = [];
	const hands: Record<string, number[]> = {};

	for (const [id, cards] of Object.entries(state.hands)) {
		const rest = id === playerId ? cards.slice(1) : cards;
		for (const c of rest) {
			if (c < card) discarded.push({ playerId: id, card: c });
		}
		hands[id] = rest.filter((c) => c > card);
	}

	return {
		state: {
			...state,
			hands,
			pile: [...state.pile, card],
			lives: discarded.length > 0 ? state.lives - 1 : state.lives
		},
		play: { playerId, card, discarded }
	};
}

/** Takes a player out of the game. Their cards leave with them. */
export function removePlayer(state: MindState, playerId: string): MindState {
	const hands = { ...state.hands };
	delete hands[playerId];
	return { ...state, hands };
}

/** True once every card of this level has left every hand. */
export function isLevelComplete(state: MindState): boolean {
	return Object.values(state.hands).every((hand) => hand.length === 0);
}

/** `won` after the last level is cleared, `lost` when the lives run out, otherwise `null`. */
export function gameResult(state: MindState): 'won' | 'lost' | null {
	if (state.lives <= 0) return 'lost';
	if (state.level >= state.totalLevels && isLevelComplete(state)) return 'won';
	return null;
}

export function isGameOver(state: MindState): boolean {
	return gameResult(state) !== null;
}
