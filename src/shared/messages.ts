/** Messages between the extension and the webview. Both sides import this file. */

/** Must match the enum of codePet.background in package.json. */
export const BACKGROUNDS = ['home', 'forest', 'none'] as const;
export type Background = (typeof BACKGROUNDS)[number];

/** The settings the webview needs. */
export interface ViewSettings {
	background: Background;
	reduceMotion: boolean;
}

export type PetStateName = 'idle' | 'eating' | 'drinking' | 'flying' | 'preening' | 'happy' | 'sleeping';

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
	/** Shows a button that starts the pomodoro. */
	offerStart: boolean;
}

export interface AppState {
	pet: PetState;
	timer: TimerState;
	needs: Needs;
	speech: Speech | null;
}

export type TimerAction = 'start' | 'pause' | 'reset' | 'skipBreak';

export type ToWebview = ({ type: 'settings' } & ViewSettings) | ({ type: 'state' } & AppState);

/** `ready` is sent every time the webview (re)loads, and is answered with the full current state. */
export type FromWebview =
	| { type: 'ready' }
	| { type: 'nextBackground' }
	/** `pause` also resumes. */
	| { type: 'timerAction'; action: TimerAction }
	| { type: 'petClicked' };
