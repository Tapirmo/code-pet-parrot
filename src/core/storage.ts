import type { Needs, Phase } from '../shared/messages';
import type { PomodoroSnapshot } from './pomodoroTimer';

/** The part of vscode.Memento that is needed here. */
export interface KeyValueStore {
	get(key: string): unknown;
	update(key: string, value: unknown): PromiseLike<void>;
}

const POMODORO_KEY = 'pomodoro';
const NEEDS_KEY = 'needs';
const PHASES: readonly Phase[] = ['focus', 'shortBreak', 'longBreak'];

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);

/** Saved data may come from another version of the extension, so anything unexpected counts as missing. */
export class PetStorage {
	constructor(private readonly store: KeyValueStore) {}

	loadPomodoro(): PomodoroSnapshot | undefined {
		const saved = this.store.get(POMODORO_KEY);
		if (!isRecord(saved) || !isNumber(saved.completedFocuses)) {
			return undefined;
		}
		const { run, completedFocuses } = saved;
		if (run === null) {
			return { run, completedFocuses };
		}
		if (!isRecord(run)) {
			return undefined;
		}
		const { startedAt, pausedAt } = run;
		const phase = PHASES.find((name) => name === run.phase);
		if (!phase || !isNumber(startedAt) || !(pausedAt === null || isNumber(pausedAt))) {
			return undefined;
		}
		return { run: { phase, startedAt, pausedAt }, completedFocuses };
	}

	savePomodoro(snapshot: PomodoroSnapshot): void {
		void this.store.update(POMODORO_KEY, snapshot);
	}

	loadNeeds(): Needs | undefined {
		const saved = this.store.get(NEEDS_KEY);
		return isRecord(saved) && isNumber(saved.food) && isNumber(saved.water)
			? { food: saved.food, water: saved.water }
			: undefined;
	}

	saveNeeds(needs: Needs): void {
		void this.store.update(NEEDS_KEY, needs);
	}
}
