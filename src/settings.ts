import * as vscode from 'vscode';
import { BACKGROUNDS, type Settings } from './shared/messages';

export const CONFIG_SECTION = 'codePet';

export function readSettings(): Settings {
	const config = vscode.workspace.getConfiguration(CONFIG_SECTION);
	// settings.json can hold anything, so fall back to the default for unknown values.
	const background = config.get<unknown>('background');
	return { background: BACKGROUNDS.find((name) => name === background) ?? 'home' };
}

/** Switches to the next background. The webview is updated by the configuration change event. */
export async function selectNextBackground(): Promise<void> {
	const next = BACKGROUNDS[(BACKGROUNDS.indexOf(readSettings().background) + 1) % BACKGROUNDS.length];
	const config = vscode.workspace.getConfiguration(CONFIG_SECTION);
	// A workspace value hides the user value, so it has to be changed where it is set.
	const target = config.inspect('background')?.workspaceValue === undefined
		? vscode.ConfigurationTarget.Global
		: vscode.ConfigurationTarget.Workspace;
	await config.update('background', next, target);
}
