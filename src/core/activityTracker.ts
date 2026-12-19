import type { Clock } from './clock';

/** Knows whether the owner is around. */
export class ActivityTracker {
	private lastActivityAt: number;

	constructor(private readonly clock: Clock, private thresholdMs: number) {
		this.lastActivityAt = clock();
	}

	record(): void {
		this.lastActivityAt = this.clock();
	}

	setThreshold(thresholdMs: number): void {
		this.thresholdMs = thresholdMs;
	}

	get isIdle(): boolean {
		return this.clock() >= this.idleAt;
	}

	/** When the owner counts as idle, unless something happens before. */
	get idleAt(): number {
		return this.lastActivityAt + this.thresholdMs;
	}
}
