/** Messages between the extension and the webview. Both sides import this file. */

/** Must match the enum of codePet.background in package.json. */
export const BACKGROUNDS = ['home', 'forest', 'none'] as const;
export type Background = (typeof BACKGROUNDS)[number];

/** Setting names under codePet.pomodoro, in the order they are shown. */
export const POMODORO_KEYS = ['focusMinutes', 'shortBreakMinutes', 'longBreakMinutes', 'longBreakInterval'] as const;
/** A long break follows every `longBreakInterval` focus phases. */
export type PomodoroSettings = Record<(typeof POMODORO_KEYS)[number], number>;
/** Must match the maximum in package.json. */
export const MAX_POMODORO_VALUE = 24 * 60;

export interface OffWorkSettings {
	enabled: boolean;
	/** Local time as HH:mm. */
	time: string;
}

/** The settings that can be changed in the webview's form. */
export interface EditableSettings {
	pomodoro: PomodoroSettings;
	offWork: OffWorkSettings;
}

/** The settings the webview needs. */
export interface ViewSettings extends EditableSettings {
	background: Background;
	reduceMotion: boolean;
}

export type PetStateName = 'idle' | 'eating' | 'drinking' | 'flying' | 'preening' | 'happy' | 'reminding' | 'sleeping';

export interface PetState {
	name: PetStateName;
	/** Changes whenever a state is entered, so that entering the same state again is noticed. */
	id: number;
}

export type Phase = 'focus' | 'shortBreak' | 'longBreak';

export interface TimerState {
	status: 'stopped' | 'paused' | Phase;
	/** The running or paused phase, or the one that starts next when stopped. */
	phase: Phase;
	remainingMs: number;
	/** Full length of `phase`. */
	durationMs: number;
}

/** How full the food and water boxes are, from 0 to 100. */
export interface Needs {
	food: number;
	water: number;
}

export interface Speech {
	/** Changes with every new bubble, even when the text is the same. */
	id: number;
	text: string;
	/** Shows buttons: to start the pomodoro, or to answer the off-work reminder. */
	prompt: 'start' | 'offWork' | null;
}

export interface AppState {
	pet: PetState;
	timer: TimerState;
	needs: Needs;
	speech: Speech | null;
}

export type TimerAction = 'start' | 'pause' | 'reset' | 'skipBreak';

export type OffWorkAction = 'done' | 'snooze';

export type ToWebview = ({ type: 'settings' } & ViewSettings) | ({ type: 'state' } & AppState);

/** `ready` is sent every time the webview (re)loads, and is answered with the full current state. */
export type FromWebview =
	| { type: 'ready' }
	| { type: 'nextBackground' }
	| { type: 'saveSettings'; settings: EditableSettings }
	| { type: 'offWorkAction'; action: OffWorkAction }
	| { type: 'fillBox'; box: keyof Needs }
	/** `pause` also resumes. */
	| { type: 'timerAction'; action: TimerAction }
	| { type: 'petClicked' };
