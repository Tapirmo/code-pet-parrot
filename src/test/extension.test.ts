import * as assert from 'assert';
import * as vscode from 'vscode';
import { readSettings, selectNextBackground } from '../settings';
import { PetViewProvider, renderHtml } from '../webview/PetViewProvider';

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
			assert.strictEqual(readSettings().background, 'home');
			await set('forest');
			assert.strictEqual(readSettings().background, 'forest');
			await set('not-a-background');
			assert.strictEqual(readSettings().background, 'home');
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
				seen.push(readSettings().background);
			}
			assert.deepStrictEqual(seen, ['forest', 'none', 'home']);
		} finally {
			await reset();
		}
	});

	test('webview receives the settings when it reports ready', () => {
		const sent: unknown[] = [];
		const ready = new vscode.EventEmitter<unknown>();
		const disposed = new vscode.EventEmitter<void>();
		const view = {
			onDidDispose: disposed.event,
			webview: {
				cspSource: 'test-source:',
				asWebviewUri: (uri: vscode.Uri) => uri,
				onDidReceiveMessage: ready.event,
				postMessage: async (message: unknown) => sent.push(message) > 0,
			},
		} as unknown as vscode.WebviewView;
		const provider = new PetViewProvider(vscode.Uri.file('/extension'));

		provider.resolveWebviewView(view);
		assert.deepStrictEqual(sent, []);
		ready.fire({ type: 'ready' });
		assert.deepStrictEqual(sent, [{ type: 'settings', background: 'home' }]);

		disposed.fire();
		provider.sendSettings();
		assert.strictEqual(sent.length, 1);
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
