import type { AppState, Needs, OffWorkAction, PomodoroSettings, Speech, TimerAction } from '../shared/messages';
import { ActivityTracker } from './activityTracker';
import type { Clock } from './clock';
import { OffWorkReminder } from './offWorkReminder';
import { PetNeeds } from './petNeeds';
import { PetStateMachine } from './petStateMachine';
import { type PomodoroConfig, type PomodoroEvent, PomodoroTimer } from './pomodoroTimer';
import { SPEECH } from './speechTexts';
import type { PetStorage } from './storage';

/** All times in minutes, as in the settings. */
export interface CoreSettings extends PomodoroSettings {
	idleThresholdMinutes: number;
	/** Local time as HH:mm, or null when the reminder is off. */
	offWorkTime: string | null;
}

const MINUTE_MS = 60_000;
const FAST_MINUTE_MS = 1000;

const CHIRP_MS = 1500;
const MESSAGE_MS = 9000;
const OFFER_MS = 60_000;
const SNOOZE_MINUTES = 10;
/** A timeout doesn't notice when the computer sleeps, so a time of day has to be checked now and then. */
const MAX_WAIT_MS = 60_000;
/** Wakes up just after the displayed second changes, never just before. */
const TICK_MARGIN_MS = 10;

interface ControllerOptions {
	clock: Clock;
	storage: PetStorage;
	settings: CoreSettings;
	/** Called after every change, and every second while the timer runs. */
	onChange: () => void;
	random?: () => number;
}

/** Connects the timer, the bird and the owner's activity. Contains no VS Code code and no timers of its own. */
export class PetController {
	private readonly clock: Clock;
	private readonly storage: PetStorage;
	private readonly onChange: () => void;
	private settings: CoreSettings;
	private minuteMs = MINUTE_MS;

	private readonly timer: PomodoroTimer;
	private readonly activity: ActivityTracker;
	private readonly needs: PetNeeds;
	private readonly pet: PetStateMachine;
	private readonly offWork: OffWorkReminder;
	private readonly random: () => number;

	/** `until` is null for a bubble that waits for the owner. */
	private message: { speech: Speech; until: number | null } | null = null;
	/** Covers the message for as long as the reminder is due. */
	private offWorkSpeech: Speech | null = null;
	/** Covers both for a moment, without replacing them. */
	private chirp: { speech: Speech; until: number } | null = null;
	private speechId = 0;
	private startOffered = false;

	private savedPomodoro: string;
	private savedPetId: number;

	constructor({ clock, storage, settings, onChange, random = Math.random }: ControllerOptions) {
		this.clock = clock;
		this.storage = storage;
		this.settings = settings;
		this.onChange = onChange;
		this.random = random;

		this.timer = new PomodoroTimer(clock, this.pomodoroConfig(), storage.loadPomodoro());
		this.activity = new ActivityTracker(clock, settings.idleThresholdMinutes * this.minuteMs);
		this.needs = new PetNeeds(clock, this.minuteMs, storage.loadNeeds());
		this.pet = new PetStateMachine(clock, this.minuteMs, random);
		this.offWork = new OffWorkReminder(clock, settings.offWorkTime);
		this.savedPomodoro = JSON.stringify(this.timer.snapshot);
		this.savedPetId = this.pet.state.id;

		// A pomodoro that ended while VS Code was closed is old news, unless its break is still going on.
		const missed = this.timer.advance();
		if (missed.at(-1) === 'focusCompleted') {
			this.announce('focusCompleted');
		}
		this.save();
	}

	get state(): AppState {
		return {
			pet: this.pet.state,
			timer: this.timer.state,
			needs: this.needs.levels,
			speech: this.chirp?.speech ?? this.offWorkSpeech ?? this.message?.speech ?? null,
		};
	}

	get isOffWorkDue(): boolean {
		return this.offWorkSpeech !== null;
	}

	/** How long until `refresh` has to be called, or null when nothing changes by itself. */
	get msUntilRefresh(): number | null {
		const { status, remainingMs } = this.timer.state;
		if (this.isRunning(status)) {
			// Everything else can wait for the next full second.
			return (remainingMs % 1000) + TICK_MARGIN_MS;
		}
		const offWorkAt = this.offWork.nextChangeAt;
		const deadlines = [
			offWorkAt === null ? null : Math.min(offWorkAt, this.clock() + MAX_WAIT_MS),
			this.pet.nextChangeAt,
			this.message?.until ?? null,
			this.chirp?.until ?? null,
			this.activity.isIdle ? null : this.activity.idleAt,
		].filter((time) => time !== null);
		return deadlines.length > 0 ? Math.max(0, Math.min(...deadlines) - this.clock()) : null;
	}

	get isFast(): boolean {
		return this.minuteMs === FAST_MINUTE_MS;
	}

	refresh(): void {
		this.catchUp();
		this.publish();
	}

	/** The owner typed, moved the cursor or saved. Called very often, so it usually does nothing more than take note. */
	recordDevelopment(): void {
		const wasIdle = this.activity.isIdle;
		const offer = !this.startOffered && this.timer.state.status === 'stopped';
		this.startOffered = true;
		if (!wasIdle && !offer) {
			this.activity.record();
			return;
		}
		this.interact(() => {
			// Don't replace a bubble that already has a start button.
			if (offer && this.timer.state.status === 'stopped' && !this.message) {
				this.say(SPEECH.offerStart, OFFER_MS, 'start');
			}
		});
	}

	timerAction(action: TimerAction): void {
		this.interact(() => {
			switch (action) {
				case 'start': this.timer.start(); break;
				case 'pause': this.timer.togglePause(); break;
				case 'reset': this.timer.reset(); break;
				case 'skipBreak': this.timer.skipBreak(); break;
			}
			this.startOffered = true;
			this.message = null;
		});
	}

	petClicked(): void {
		this.interact(() => {
			this.pet.cheer();
			this.chirp = { speech: this.createSpeech(SPEECH.chirp, null), until: this.clock() + CHIRP_MS };
		});
	}

	offWorkAction(action: OffWorkAction): void {
		this.interact(() => {
			// The bubble may have expired in the meantime.
			if (!this.offWork.isDue) {
				return;
			}
			if (action === 'done') {
				this.offWork.dismiss();
				this.pet.cheer();
			} else {
				this.offWork.snooze(SNOOZE_MINUTES * this.minuteMs);
			}
		});
	}

	fillBox(box: keyof Needs): void {
		this.interact(() => {
			this.needs.fill(box);
			this.pet.cheer();
			// "Start" buttons must survive a snack or a drink.
			if (this.message?.speech.prompt !== 'start') {
				this.say(box === 'food' ? SPEECH.fed : SPEECH.watered, MESSAGE_MS);
			}
			this.storage.saveNeeds(this.needs.levels);
		});
	}

	setSettings(settings: CoreSettings): void {
		this.catchUp();
		this.settings = settings;
		this.offWork.setTime(settings.offWorkTime);
		this.applyDurations();
		this.refresh();
	}

	/** For development: turns every minute into a second. */
	setFast(fast: boolean): void {
		this.catchUp();
		this.minuteMs = fast ? FAST_MINUTE_MS : MINUTE_MS;
		this.needs.setMinuteMs(this.minuteMs);
		this.pet.setMinuteMs(this.minuteMs);
		this.activity.record();
		this.applyDurations();
		this.refresh();
	}

	private applyDurations(): void {
		this.timer.setConfig(this.pomodoroConfig());
		this.activity.setThreshold(this.settings.idleThresholdMinutes * this.minuteMs);
	}

	private pomodoroConfig(): PomodoroConfig {
		const { focusMinutes, shortBreakMinutes, longBreakMinutes, longBreakInterval } = this.settings;
		return {
			focusMs: focusMinutes * this.minuteMs,
			shortBreakMs: shortBreakMinutes * this.minuteMs,
			longBreakMs: longBreakMinutes * this.minuteMs,
			longBreakInterval,
		};
	}

	/** Brings everything up to date first, so that `change` acts on what is true right now. */
	private interact(change: () => void): void {
		this.activity.record();
		this.catchUp();
		change();
		this.refresh();
	}

	private catchUp(): void {
		const now = this.clock();
		this.needs.advance(this.pet.state.name, this.isFocusing);
		const lastEvent = this.timer.advance().at(-1);
		if (lastEvent) {
			this.announce(lastEvent);
		}
		this.updateOffWork();
		this.pet.update({ focusing: this.isFocusing, ownerIdle: this.activity.isIdle, needs: this.needs.levels });
		if (this.chirp && now >= this.chirp.until) {
			this.chirp = null;
		}
		if (this.message && this.message.until !== null && now >= this.message.until) {
			this.message = null;
		}
	}

	private updateOffWork(): void {
		this.offWork.advance();
		if (!this.offWork.isDue) {
			this.offWorkSpeech = null;
		} else if (!this.offWorkSpeech) {
			const texts = SPEECH.offWork;
			this.offWorkSpeech = this.createSpeech(texts[Math.floor(this.random() * texts.length)], 'offWork');
			this.pet.remind();
		}
	}

	private publish(): void {
		this.save();
		this.onChange();
	}

	private announce(event: PomodoroEvent): void {
		if (event === 'focusCompleted') {
			this.pet.celebrate();
			this.say(SPEECH.focusCompleted, MESSAGE_MS);
		} else {
			this.say(SPEECH.breakCompleted, null, 'start');
		}
	}

	private say(text: string, durationMs: number | null, prompt: Speech['prompt'] = null): void {
		const until = durationMs === null ? null : this.clock() + durationMs;
		this.message = { speech: this.createSpeech(text, prompt), until };
	}

	private createSpeech(text: string, prompt: Speech['prompt']): Speech {
		return { id: ++this.speechId, text, prompt };
	}

	private get isFocusing(): boolean {
		return this.timer.state.status === 'focus';
	}

	private isRunning(status: AppState['timer']['status']): boolean {
		return status !== 'stopped' && status !== 'paused';
	}

	/** The timer is only written when it changed, so that a second window doesn't overwrite it with old data. */
	private save(): void {
		const snapshot = this.timer.snapshot;
		const serialized = JSON.stringify(snapshot);
		if (serialized !== this.savedPomodoro) {
			this.savedPomodoro = serialized;
			this.storage.savePomodoro(snapshot);
		}
		if (this.pet.state.id !== this.savedPetId) {
			this.savedPetId = this.pet.state.id;
			this.storage.saveNeeds(this.needs.levels);
		}
	}
}
