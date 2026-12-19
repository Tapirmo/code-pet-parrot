import * as vscode from 'vscode';
import { CONFIG_SECTION } from './settings';
import { PetViewProvider } from './webview/PetViewProvider';

export function activate(context: vscode.ExtensionContext): void {
	const provider = new PetViewProvider(context.extensionUri);

	context.subscriptions.push(
		vscode.window.registerWebviewViewProvider(PetViewProvider.viewId, provider, {
			webviewOptions: { retainContextWhenHidden: false },
		}),
		vscode.workspace.onDidChangeConfiguration((event) => {
			if (event.affectsConfiguration(CONFIG_SECTION)) {
				provider.sendSettings();
			}
		}),
	);
}

export function deactivate(): void {}
