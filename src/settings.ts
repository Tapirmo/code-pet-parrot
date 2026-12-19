import * as vscode from 'vscode';
import type { CoreSettings } from './core/petController';
import { BACKGROUNDS, type ViewSettings } from './shared/messages';

export const CONFIG_SECTION = 'codePet';

const MAX_MINUTES = 24 * 60;

// settings.json can hold anything, so both readers fall back to the default for unusable values.

export function readViewSettings(): ViewSettings {
	const config = vscode.workspace.getConfiguration(CONFIG_SECTION);
	const background = config.get<unknown>('background');
	return {
		background: BACKGROUNDS.find((name) => name === background) ?? 'home',
		reduceMotion: config.get<unknown>('reduceMotion') === true,
	};
}

export function readCoreSettings(): CoreSettings {
	const config = vscode.workspace.getConfiguration(CONFIG_SECTION);
	const atLeastOne = (key: string, fallback: number) => {
		const value = config.get<unknown>(key);
		return typeof value === 'number' && value >= 1 ? Math.min(value, MAX_MINUTES) : fallback;
	};
	return {
		focusMinutes: atLeastOne('pomodoro.focusMinutes', 25),
		shortBreakMinutes: atLeastOne('pomodoro.shortBreakMinutes', 5),
		longBreakMinutes: atLeastOne('pomodoro.longBreakMinutes', 15),
		longBreakInterval: Math.round(atLeastOne('pomodoro.longBreakInterval', 4)),
		idleThresholdMinutes: atLeastOne('idleThresholdMinutes', 5),
	};
}

/** Switches to the next background. The webview is updated by the configuration change event. */
export async function selectNextBackground(): Promise<void> {
	const next = BACKGROUNDS[(BACKGROUNDS.indexOf(readViewSettings().background) + 1) % BACKGROUNDS.length];
	const config = vscode.workspace.getConfiguration(CONFIG_SECTION);
	// A workspace value hides the user value, so it has to be changed where it is set.
	const target = config.inspect('background')?.workspaceValue === undefined
		? vscode.ConfigurationTarget.Global
		: vscode.ConfigurationTarget.Workspace;
	await config.update('background', next, target);
}
