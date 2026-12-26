import * as vscode from 'vscode';
import type { CoreSettings } from './core/petController';
import type { EditableSettings, OffWorkSettings, PomodoroSettings, ViewSettings } from './shared/messages';
import { BACKGROUNDS, MAX_POMODORO_VALUE, POMODORO_KEYS } from './shared/messages';

export const CONFIG_SECTION = 'codePet';

/** HH:mm, as in package.json. */
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

// settings.json can hold anything, so the readers fall back to the default for unusable values.

export function readViewSettings(): ViewSettings {
	const config = vscode.workspace.getConfiguration(CONFIG_SECTION);
	const background = config.get<unknown>('background');
	return {
		pomodoro: readPomodoroSettings(),
		offWork: readOffWorkSettings(),
		background: BACKGROUNDS.find((name) => name === background) ?? 'home',
		reduceMotion: config.get<unknown>('reduceMotion') === true,
	};
}

export function readCoreSettings(): CoreSettings {
	const offWork = readOffWorkSettings();
	return {
		...readPomodoroSettings(),
		idleThresholdMinutes: readAtLeastOne('idleThresholdMinutes', 5),
		offWorkTime: offWork.enabled ? offWork.time : null,
	};
}

function readPomodoroSettings(): PomodoroSettings {
	return {
		focusMinutes: readAtLeastOne('pomodoro.focusMinutes', 25),
		shortBreakMinutes: readAtLeastOne('pomodoro.shortBreakMinutes', 5),
		longBreakMinutes: readAtLeastOne('pomodoro.longBreakMinutes', 15),
		longBreakInterval: Math.round(readAtLeastOne('pomodoro.longBreakInterval', 4)),
	};
}

function readOffWorkSettings(): OffWorkSettings {
	const config = vscode.workspace.getConfiguration(CONFIG_SECTION);
	const time = config.get<unknown>('reminders.endOfDay.time');
	return {
		enabled: config.get<unknown>('reminders.endOfDay.enabled') !== false,
		time: typeof time === 'string' && TIME_PATTERN.test(time) ? time : '18:00',
	};
}

function readAtLeastOne(key: string, fallback: number): number {
	const value = vscode.workspace.getConfiguration(CONFIG_SECTION).get<unknown>(key);
	return typeof value === 'number' && value >= 1 ? Math.min(value, MAX_POMODORO_VALUE) : fallback;
}

// The webview and the timer are updated by the configuration change event, not by the functions below.

/** Switches to the next background. */
export async function selectNextBackground(): Promise<void> {
	const next = BACKGROUNDS[(BACKGROUNDS.indexOf(readViewSettings().background) + 1) % BACKGROUNDS.length];
	await updateSetting('background', next);
}

/** Writes only what changed, so that untouched settings keep following their defaults. */
export async function saveSettings({ pomodoro, offWork }: EditableSettings): Promise<void> {
	const currentPomodoro = readPomodoroSettings();
	const currentOffWork = readOffWorkSettings();
	try {
		for (const key of POMODORO_KEYS) {
			if (pomodoro[key] !== currentPomodoro[key]) {
				await updateSetting(`pomodoro.${key}`, pomodoro[key]);
			}
		}
		for (const key of ['enabled', 'time'] as const) {
			if (offWork[key] !== currentOffWork[key]) {
				await updateSetting(`reminders.endOfDay.${key}`, offWork[key]);
			}
		}
	} catch (error) {
		// For example when settings.json contains a syntax error.
		const reason = error instanceof Error ? error.message : String(error);
		void vscode.window.showErrorMessage(`Code Pet：無法儲存設定。${reason}`);
	}
}

async function updateSetting(key: string, value: unknown): Promise<void> {
	const config = vscode.workspace.getConfiguration(CONFIG_SECTION);
	// A workspace value hides the user value, so it has to be changed where it is set.
	const target = config.inspect(key)?.workspaceValue === undefined
		? vscode.ConfigurationTarget.Global
		: vscode.ConfigurationTarget.Workspace;
	await config.update(key, value, target);
}
