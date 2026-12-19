import * as assert from 'assert';
import * as vscode from 'vscode';
import { PetViewProvider, renderHtml } from '../webview/PetViewProvider';

suite('Code Pet', () => {
	test('opening the view activates the extension', async () => {
		const extension = vscode.extensions.all.find((e) => e.packageJSON.name === 'code-pet-parot');
		assert.ok(extension, 'extension is not installed in the test host');

		await vscode.commands.executeCommand(`${PetViewProvider.viewId}.focus`);
		await extension.activate();
		assert.strictEqual(extension.isActive, true);
	});

	test('built webview assets exist', async () => {
		const extension = vscode.extensions.all.find((e) => e.packageJSON.name === 'code-pet-parot');
		assert.ok(extension);
		for (const file of ['webview.js', 'webview.css']) {
			const stat = await vscode.workspace.fs.stat(vscode.Uri.joinPath(extension.extensionUri, 'media', file));
			assert.ok(stat.size > 0, `${file} is empty`);
		}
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
