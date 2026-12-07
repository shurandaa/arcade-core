import type { Play } from './rules.js';

// Every WebSocket message, in both directions, is `{ type, payload }`.
// The API and the SvelteKit app both import these types, so if one side
// changes a message the other side stops compiling.

// ---- Client → server ----

export type ClientMessage =
	/** Must be the first message on a new socket. */
	| { type: 'join'; payload: { roomId: string; ticket: string } }
	| { type: 'start'; payload: Record<string, never> }
	/** `card` is the lowest card the player sees in their hand. The server rejects it if that's no longer true. */
	| { type: 'play'; payload: { card: number } };

// ---- Server → client ----

export type RoomStatus = 'lobby' | 'playing' | 'levelCleared' | 'finished';

export type GameResult = 'won' | 'lost' | 'abandoned';

export interface PlayerView {
	id: string;
	displayName: string;
	connected: boolean;
	/** How many cards they hold. Never the cards themselves. */
	cardCount: number;
	/** While they're disconnected mid-game: when (ms since epoch) they'll be dropped from the game. */
	dropAt: number | null;
}

export interface GameView {
	level: number;
	totalLevels: number;
	lives: number;
	pile: number[];
	lastPlay: Play | null;
	result: GameResult | null;
}

/** One player's view of a room. Each player gets their own copy. */
export interface RoomView {
	id: string;
	status: RoomStatus;
	/** Your player id. */
	you: string;
	players: PlayerView[];
	/** Only your own cards. */
	hand: number[];
	/** `null` until the game starts. */
	game: GameView | null;
}

export type ErrorCode = 'bad-message' | 'bad-ticket' | 'not-joined' | 'not-in-room' | 'cannot-join' | 'cannot-start' | 'cannot-play';

export type ServerMessage =
	/** Sent after every change. It replaces whatever the client had. */
	| { type: 'room'; payload: RoomView }
	| { type: 'error'; payload: { code: ErrorCode; message: string } };

// ---- Checking what arrives ----

// TypeScript types disappear at runtime, so a message from the network still
// has to be checked by hand before we can trust it is a ClientMessage.

function isObject(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Parses a raw socket message. Returns `null` for anything that isn't a valid ClientMessage. */
export function parseClientMessage(raw: string): ClientMessage | null {
	let data: unknown;
	try {
		data = JSON.parse(raw);
	} catch {
		return null;
	}
	if (!isObject(data) || !isObject(data.payload)) return null;
	const { type, payload } = data;

	switch (type) {
		case 'join':
			if (typeof payload.roomId !== 'string' || typeof payload.ticket !== 'string') return null;
			return { type, payload: { roomId: payload.roomId, ticket: payload.ticket } };
		case 'start':
			return { type, payload: {} };
		case 'play':
			if (typeof payload.card !== 'number' || !Number.isInteger(payload.card)) return null;
			return { type, payload: { card: payload.card } };
		default:
			return null;
	}
}
