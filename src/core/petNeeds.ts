import type { Needs, PetStateName } from '../shared/messages';
import type { Clock } from './clock';

const DRAIN_PER_MINUTE = 2;
const REFILL_PER_SECOND = 3;
/** Longer gaps mean that the computer was asleep, and so was the bird. */
const MAX_STEP_MS = 60_000;

const clamp = (value: number) => Math.min(100, Math.max(0, value));

/** The food and water levels. They are decoration: nothing bad happens at zero. */
export class PetNeeds {
	private updatedAt: number;
	private food: number;
	private water: number;

	constructor(private readonly clock: Clock, private minuteMs: number, initial: Needs = { food: 100, water: 100 }) {
		this.updatedAt = clock();
		this.food = clamp(initial.food);
		this.water = clamp(initial.water);
	}

	get levels(): Needs {
		return { food: Math.round(this.food), water: Math.round(this.water) };
	}

	setMinuteMs(minuteMs: number): void {
		this.minuteMs = minuteMs;
	}

	/** Accounts for the time since the last call, which the bird spent in `petState`. */
	advance(petState: PetStateName, focusing: boolean): void {
		const now = this.clock();
		const elapsed = Math.min(MAX_STEP_MS, Math.max(0, now - this.updatedAt));
		this.updatedAt = now;

		const drain = focusing && petState !== 'sleeping' ? (elapsed / this.minuteMs) * DRAIN_PER_MINUTE : 0;
		const refill = (elapsed / 1000) * REFILL_PER_SECOND;
		this.food = clamp(this.food + (petState === 'eating' ? refill : -drain));
		this.water = clamp(this.water + (petState === 'drinking' ? refill : -drain));
	}

	fill(box: keyof Needs): void {
		this[box] = 100;
	}
}
