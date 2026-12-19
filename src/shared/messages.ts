/** Messages between the extension and the webview. Both sides import this file. */

/** Must match the enum of codePet.background in package.json. */
export const BACKGROUNDS = ['home', 'forest', 'none'] as const;
export type Background = (typeof BACKGROUNDS)[number];

export interface Settings {
	background: Background;
}

export type ToWebview = { type: 'settings' } & Settings;

/** `ready` is sent every time the webview (re)loads, and is answered with the full current state. */
export type FromWebview = { type: 'ready' } | { type: 'nextBackground' };
