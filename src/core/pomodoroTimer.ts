import type { Phase, TimerState } from '../shared/messages';
import type { Clock } from './clock';

export interface PomodoroConfig {
	focusMs: number;
	shortBreakMs: number;
	longBreakMs: number;
	/** A long break follows every this many focus phases. */
	longBreakInterval: number;
}

/** Everything needed to continue after a restart. */
export interface PomodoroSnapshot {
	/** null while stopped. */
	run: {
		phase: Phase;
		/** Moves forward by the length of every pause, so `now - startedAt` is the time spent in the phase. */
		startedAt: number;
		pausedAt: number | null;
	} | null;
	completedFocuses: number;
}

export type PomodoroEvent = 'focusCompleted' | 'breakCompleted';

/** Works only with timestamps, so it stays correct when the computer sleeps or VS Code is closed. */
export class PomodoroTimer {
	private run: PomodoroSnapshot['run'];
	private completedFocuses: number;

	constructor(
		private readonly clock: Clock,
		private config: PomodoroConfig,
		snapshot: PomodoroSnapshot = { run: null, completedFocuses: 0 },
	) {
		this.run = snapshot.run && { ...snapshot.run };
		this.completedFocuses = snapshot.completedFocuses;
	}

	get state(): TimerState {
		if (!this.run) {
			return { status: 'stopped', phase: 'focus', remainingMs: this.config.focusMs, durationMs: this.config.focusMs };
		}
		const { phase, pausedAt } = this.run;
		const durationMs = this.durationOf(phase);
		const remainingMs = Math.max(0, durationMs - this.elapsed(this.run));
		return { status: pausedAt === null ? phase : 'paused', phase, remainingMs, durationMs };
	}

	get snapshot(): PomodoroSnapshot {
		return { run: this.run && { ...this.run }, completedFocuses: this.completedFocuses };
	}

	/** Starts focusing, or continues when paused. */
	start(): void {
		if (!this.run) {
			this.run = { phase: 'focus', startedAt: this.clock(), pausedAt: null };
		} else if (this.run.pausedAt !== null) {
			this.run.startedAt += this.clock() - this.run.pausedAt;
			this.run.pausedAt = null;
		}
	}

	togglePause(): void {
		if (this.run && this.run.pausedAt === null) {
			this.run.pausedAt = this.clock();
		} else if (this.run) {
			this.start();
		}
	}

	reset(): void {
		this.run = null;
		this.completedFocuses = 0;
	}

	/** Goes straight to the next focus phase. Does nothing outside a break. */
	skipBreak(): void {
		if (this.run && this.run.phase !== 'focus') {
			this.run = null;
			this.start();
		}
	}

	/** Applies to the current phase as well. */
	setConfig(config: PomodoroConfig): void {
		this.config = config;
		if (this.run) {
			// When the new length is already over, the phase ends now, not at some moment in the past.
			const duration = this.durationOf(this.run.phase);
			const overdue = this.elapsed(this.run) - duration;
			if (overdue > 0) {
				this.run.startedAt += overdue;
			}
		}
	}

	/** Moves on when the current phase is over, and returns what happened since the last call. */
	advance(): PomodoroEvent[] {
		const events: PomodoroEvent[] = [];
		while (this.run && this.run.pausedAt === null) {
			const { phase, startedAt } = this.run;
			const duration = this.durationOf(phase);
			if (this.elapsed(this.run) < duration) {
				break;
			}
			if (phase === 'focus') {
				this.completedFocuses++;
				const isLong = this.completedFocuses % this.config.longBreakInterval === 0;
				this.run = { phase: isLong ? 'longBreak' : 'shortBreak', startedAt: startedAt + duration, pausedAt: null };
				events.push('focusCompleted');
			} else {
				this.run = null;
				events.push('breakCompleted');
			}
		}
		return events;
	}

	private elapsed({ startedAt, pausedAt }: NonNullable<PomodoroSnapshot['run']>): number {
		// The system clock may have been set back.
		return Math.max(0, (pausedAt ?? this.clock()) - startedAt);
	}

	private durationOf(phase: Phase): number {
		switch (phase) {
			case 'focus': return this.config.focusMs;
			case 'shortBreak': return this.config.shortBreakMs;
			case 'longBreak': return this.config.longBreakMs;
		}
	}
}
