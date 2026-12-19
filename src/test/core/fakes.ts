import type { KeyValueStore } from '../../core/storage';

export const SECOND = 1000;
export const MINUTE = 60 * SECOND;

/** A clock that only moves when told to. */
export class FakeClock {
	time = Date.UTC(2026, 0, 5, 9);
	readonly now = () => this.time;

	advance(ms: number): void {
		this.time += ms;
	}
}

export class FakeStore implements KeyValueStore {
	readonly data = new Map<string, unknown>();
	readonly writes: string[] = [];

	get(key: string): unknown {
		return this.data.get(key);
	}

	async update(key: string, value: unknown): Promise<void> {
		this.writes.push(key);
		// Like the real one, keeps only what survives JSON.
		this.data.set(key, JSON.parse(JSON.stringify(value)));
	}
}
