import * as assert from 'assert';
import * as vscode from 'vscode';
import { readCoreSettings, readViewSettings, saveSettings, selectNextBackground } from '../settings';
import type { AppState } from '../shared/messages';
import { describeTimer } from '../statusBar';
import { PetViewProvider, renderHtml } from '../webview/PetViewProvider';

const DEFAULT_POMODORO = { focusMinutes: 25, shortBreakMinutes: 5, longBreakMinutes: 15, longBreakInterval: 4 };
const DEFAULT_OFF_WORK = { enabled: true, time: '18:00' };

suite('Code Pet', () => {
	test('opening the view activates the extension', async () => {
		const extension = vscode.extensions.all.find((e) => e.packageJSON.name === 'code-pet-parrot');
		assert.ok(extension, 'extension is not installed in the test host');

		await vscode.commands.executeCommand(`${PetViewProvider.viewId}.focus`);
		await extension.activate();
		assert.strictEqual(extension.isActive, true);
	});

	test('built webview assets exist', async () => {
		const extension = vscode.extensions.all.find((e) => e.packageJSON.name === 'code-pet-parrot');
		assert.ok(extension);
		for (const file of ['webview.js', 'webview.css']) {
			const stat = await vscode.workspace.fs.stat(vscode.Uri.joinPath(extension.extensionUri, 'media', file));
			assert.ok(stat.size > 0, `${file} is empty`);
		}
	});

	test('background setting applies at once and falls back to home', async function () {
		// Writing settings.json in a freshly started test host can take seconds.
		this.timeout(20_000);
		const config = () => vscode.workspace.getConfiguration('codePet');
		const set = (value: unknown) => config().update('background', value, vscode.ConfigurationTarget.Global);
		try {
			// The test profile is reused, so an aborted run may have left a value behind.
			await set(undefined);
			assert.strictEqual(readViewSettings().background, 'home');
			await set('forest');
			assert.strictEqual(readViewSettings().background, 'forest');
			await set('not-a-background');
			assert.strictEqual(readViewSettings().background, 'home');
		} finally {
			await set(undefined);
		}
	});

	test('background button goes through every background and starts over', async function () {
		this.timeout(20_000);
		const reset = () => vscode.workspace.getConfiguration('codePet')
			.update('background', undefined, vscode.ConfigurationTarget.Global);
		try {
			await reset();
			const seen: string[] = [];
			for (let i = 0; i < 3; i++) {
				await selectNextBackground();
				seen.push(readViewSettings().background);
			}
			assert.deepStrictEqual(seen, ['forest', 'none', 'home']);
		} finally {
			await reset();
		}
	});

	test('every command in package.json exists, the development one only in development', async () => {
		const extension = vscode.extensions.all.find((e) => e.packageJSON.name === 'code-pet-parrot');
		assert.ok(extension);
		await extension.activate();
		const declared: string[] = extension.packageJSON.contributes.commands.map((c: { command: string }) => c.command);
		const registered = await vscode.commands.getCommands(true);
		assert.deepStrictEqual(declared.filter((command) => !registered.includes(command)), ['codePet.toggleFastTime']);
	});

	test('defaults in package.json match the ones in the code, and unusable numbers are ignored', async function () {
		this.timeout(20_000);
		const defaults = { ...DEFAULT_POMODORO, idleThresholdMinutes: 5, offWorkTime: '18:00' };
		const set = (value: unknown) => vscode.workspace.getConfiguration('codePet')
			.update('pomodoro.focusMinutes', value, vscode.ConfigurationTarget.Global);
		try {
			await set(undefined);
			assert.deepStrictEqual(readCoreSettings(), defaults);
			await set(50);
			assert.strictEqual(readCoreSettings().focusMinutes, 50);
			for (const value of [0, -3, 'soon']) {
				await set(value);
				assert.strictEqual(readCoreSettings().focusMinutes, 25);
			}
		} finally {
			await set(undefined);
		}
	});

	test('saving the form writes only what changed', async function () {
		this.timeout(20_000);
		const config = () => vscode.workspace.getConfiguration('codePet');
		const keys = ['pomodoro.focusMinutes', 'pomodoro.longBreakInterval', 'reminders.endOfDay.enabled', 'reminders.endOfDay.time'];
		const reset = async () => {
			for (const key of keys) {
				await config().update(key, undefined, vscode.ConfigurationTarget.Global);
			}
		};
		try {
			await reset();
			const wanted = { ...DEFAULT_POMODORO, focusMinutes: 50, longBreakInterval: 2 };
			await saveSettings({ pomodoro: wanted, offWork: { enabled: true, time: '17:30' } });
			assert.deepStrictEqual(readViewSettings().pomodoro, wanted);
			assert.strictEqual(config().inspect('pomodoro.focusMinutes')?.globalValue, 50);
			assert.strictEqual(config().inspect('pomodoro.shortBreakMinutes')?.globalValue, undefined);
			assert.strictEqual(config().inspect('reminders.endOfDay.enabled')?.globalValue, undefined);
			assert.strictEqual(readCoreSettings().offWorkTime, '17:30');
			await saveSettings({ pomodoro: wanted, offWork: { enabled: false, time: '17:30' } });
			assert.strictEqual(readCoreSettings().offWorkTime, null);
			await config().update('reminders.endOfDay.time', '25:99', vscode.ConfigurationTarget.Global);
			assert.strictEqual(readViewSettings().offWork.time, '18:00');
		} finally {
			await reset();
		}
	});

	test('status bar shows the time and what a click does', () => {
		const remainingMs = 18 * 60_000 + 41_500;
		const durationMs = 25 * 60_000;
		const focus = describeTimer({ status: 'focus', phase: 'focus', remainingMs, durationMs });
		assert.strictEqual(focus.text, '🐦 18:42');
		assert.strictEqual(focus.command, 'codePet.pausePomodoro');
		assert.strictEqual(describeTimer({ status: 'stopped', phase: 'focus', remainingMs, durationMs }).command, 'codePet.startPomodoro');
	});

	test('webview receives everything when it reports ready, and its messages reach the controller', () => {
		const state: AppState = {
			pet: { name: 'idle', id: 0 },
			timer: { status: 'stopped', phase: 'focus', remainingMs: 1000, durationMs: 2000 },
			needs: { food: 100, water: 100 },
			speech: null,
		};
		const calls: string[] = [];
		const sent: unknown[] = [];
		const ready = new vscode.EventEmitter<unknown>();
		const disposed = new vscode.EventEmitter<void>();
		const view = {
			visible: true,
			onDidDispose: disposed.event,
			onDidChangeVisibility: new vscode.EventEmitter<void>().event,
			webview: {
				cspSource: 'test-source:',
				asWebviewUri: (uri: vscode.Uri) => uri,
				onDidReceiveMessage: ready.event,
				postMessage: async (message: unknown) => sent.push(message) > 0,
			},
		} as unknown as vscode.WebviewView;
		const provider = new PetViewProvider(vscode.Uri.file('/extension'), {
			state,
			timerAction: (action) => calls.push(action),
			offWorkAction: (action) => calls.push(action),
			petClicked: () => calls.push('click'),
			fillBox: (box) => calls.push(box),
		});

		provider.resolveWebviewView(view);
		assert.deepStrictEqual(sent, []);
		ready.fire({ type: 'ready' });
		assert.deepStrictEqual(sent, [
			{ type: 'settings', pomodoro: DEFAULT_POMODORO, offWork: DEFAULT_OFF_WORK, background: 'home', reduceMotion: false },
			{ type: 'state', ...state },
		]);

		ready.fire({ type: 'timerAction', action: 'skipBreak' });
		ready.fire({ type: 'petClicked' });
		ready.fire({ type: 'offWorkAction', action: 'snooze' });
		ready.fire({ type: 'fillBox', box: 'water' });
		assert.deepStrictEqual(calls, ['skipBreak', 'click', 'snooze', 'water']);

		disposed.fire();
		provider.sendSettings();
		assert.strictEqual(sent.length, 2);
	});

	test('webview only runs scripts carrying a fresh nonce', () => {
		const webview = { cspSource: 'test-source:', asWebviewUri: (uri: vscode.Uri) => uri };
		const render = () => renderHtml(webview, vscode.Uri.file('/media'));
		const nonceOf = (html: string) => /script-src 'nonce-([^']+)'/.exec(html)?.[1];

		const html = render();
		const nonce = nonceOf(html);
		assert.ok(nonce);
		assert.ok(html.includes("default-src 'none'"));
		assert.ok(html.includes(`<script nonce="${nonce}"`));
		assert.notStrictEqual(nonceOf(render()), nonce);
	});
});
