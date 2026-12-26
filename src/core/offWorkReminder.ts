import type { Clock } from './clock';

/** When nobody has reacted for this long, or the computer slept through it, the reminder is no longer useful. */
const EXPIRES_AFTER_MS = 4 * 60 * 60_000;

/** Is due every day at a fixed local time, until it is dismissed or snoozed. */
export class OffWorkReminder {
	private dueAt: number | null;

	/** `time` is HH:mm, or null when the reminder is off. */
	constructor(private readonly clock: Clock, private time: string | null) {
		this.dueAt = this.nextOccurrence();
	}

	get isDue(): boolean {
		return this.dueAt !== null && this.clock() >= this.dueAt && !this.isExpired(this.dueAt);
	}

	/** When `isDue` changes by itself, or null when it never does. */
	get nextChangeAt(): number | null {
		if (this.dueAt === null) {
			return null;
		}
		return this.clock() < this.dueAt ? this.dueAt : this.dueAt + EXPIRES_AFTER_MS;
	}

	/** Moves on to the next day when nobody has reacted. */
	advance(): void {
		if (this.dueAt !== null && this.isExpired(this.dueAt)) {
			this.dismiss();
		}
	}

	setTime(time: string | null): void {
		// Other settings change as well, and they must not dismiss a reminder.
		if (time !== this.time) {
			this.time = time;
			this.dismiss();
		}
	}

	/** Until the same time tomorrow. */
	dismiss(): void {
		this.dueAt = this.nextOccurrence();
	}

	snooze(ms: number): void {
		if (this.isDue) {
			this.dueAt = this.clock() + ms;
		}
	}

	private isExpired(dueAt: number): boolean {
		return this.clock() >= dueAt + EXPIRES_AFTER_MS;
	}

	private nextOccurrence(): number | null {
		if (this.time === null) {
			return null;
		}
		const [hours, minutes] = this.time.split(':').map(Number);
		const date = new Date(this.clock());
		date.setHours(hours, minutes, 0, 0);
		if (date.getTime() <= this.clock()) {
			date.setDate(date.getDate() + 1);
		}
		return date.getTime();
	}
}
