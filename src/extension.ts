import * as vscode from 'vscode';
import { PetViewProvider } from './webview/PetViewProvider';

export function activate(context: vscode.ExtensionContext): void {
	context.subscriptions.push(
		vscode.window.registerWebviewViewProvider(
			PetViewProvider.viewId,
			new PetViewProvider(context.extensionUri),
			{ webviewOptions: { retainContextWhenHidden: false } },
		),
	);
}

export function deactivate(): void {}
