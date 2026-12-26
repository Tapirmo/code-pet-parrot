import type { Needs, PetState, PetStateName } from '../shared/messages';
import type { Clock } from './clock';

/** How long the bird stays in a state, in milliseconds. The others last until something changes. */
const DURATION_MS = { happy: 2500, flying: 9000, eating: 10_000, drinking: 10_000, preening: 8000, reminding: 12_000 };
type TimedState = keyof typeof DURATION_MS;

/** Minutes between two everyday behaviours. */
const MIN_GAP_MINUTES = 2;
const MAX_GAP_MINUTES = 5;
const PREEN_CHANCE_IN_FOCUS = 0.2;

export interface PetContext {
	focusing: boolean;
	ownerIdle: boolean;
	needs: Needs;
}

/**
 * Decides what the bird is doing. Celebrations interrupt everyday behaviour, but not the other way round.
 * How a state looks is up to the webview.
 */
export class PetStateMachine {
	private current: PetState = { name: 'idle', id: 0 };
	/** null for states without a fixed length. */
	private endsAt: number | null = null;
	private flightPending = false;
	private nextBehaviorAt: number;
	private focusing = false;

	constructor(
		private readonly clock: Clock,
		private minuteMs: number,
		private readonly random: () => number = Math.random,
	) {
		this.nextBehaviorAt = this.pickNextBehaviorAt();
	}

	get state(): PetState {
		return this.current;
	}

	/** When `update` has to be called next, or null when the bird stays as it is. */
	get nextChangeAt(): number | null {
		return this.endsAt ?? (this.current.name === 'sleeping' ? null : this.nextBehaviorAt);
	}

	setMinuteMs(minuteMs: number): void {
		this.minuteMs = minuteMs;
		this.nextBehaviorAt = this.pickNextBehaviorAt();
	}

	/** A focus phase is complete: be happy, then fly around. */
	celebrate(): void {
		this.enter('happy');
		this.flightPending = true;
	}

	/** Gets the owner's attention. More important than anything else. */
	remind(): void {
		this.flightPending = false;
		this.enter('reminding');
	}

	/** A short moment of joy. A celebration that is already going on is left alone. */
	cheer(): void {
		if (this.current.name !== 'flying' && !this.flightPending) {
			this.enter('happy');
		}
	}

	update({ focusing, ownerIdle, needs }: PetContext): void {
		const now = this.clock();
		if (focusing !== this.focusing) {
			this.focusing = focusing;
			this.nextBehaviorAt = this.pickNextBehaviorAt();
		}

		if (this.endsAt !== null) {
			if (now < this.endsAt) {
				return;
			}
			if (this.flightPending) {
				this.flightPending = false;
				this.enter('flying');
				return;
			}
			this.becomeIdle();
		}

		if (ownerIdle) {
			if (this.current.name !== 'sleeping') {
				this.setState('sleeping', null);
			}
			return;
		}
		if (this.current.name === 'sleeping') {
			this.becomeIdle();
		}
		if (now >= this.nextBehaviorAt) {
			this.enter(this.chooseBehavior(needs));
		}
	}

	private chooseBehavior({ food, water }: Needs): TimedState {
		if (!this.focusing || this.random() < PREEN_CHANCE_IN_FOCUS) {
			return 'preening';
		}
		// The emptier box is more attractive; the constant keeps both possible.
		const hunger = 110 - food;
		const thirst = 110 - water;
		return this.random() * (hunger + thirst) < hunger ? 'eating' : 'drinking';
	}

	private becomeIdle(): void {
		this.setState('idle', null);
		this.nextBehaviorAt = this.pickNextBehaviorAt();
	}

	private enter(name: TimedState): void {
		this.setState(name, this.clock() + DURATION_MS[name]);
	}

	private setState(name: PetStateName, endsAt: number | null): void {
		this.current = { name, id: this.current.id + 1 };
		this.endsAt = endsAt;
	}

	private pickNextBehaviorAt(): number {
		const minutes = MIN_GAP_MINUTES + this.random() * (MAX_GAP_MINUTES - MIN_GAP_MINUTES);
		return this.clock() + minutes * this.minuteMs;
	}
}
