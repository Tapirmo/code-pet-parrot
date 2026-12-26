import * as vscode from 'vscode';
import { PetController } from './core/petController';
import { PetStorage } from './core/storage';
import { CONFIG_SECTION, readCoreSettings } from './settings';
import { TimerStatusBar } from './statusBar';
import { PetViewProvider } from './webview/PetViewProvider';

const DEV_MODE_CONTEXT = 'codePet.devMode';

export function activate(context: vscode.ExtensionContext): void {
	const statusBar = new TimerStatusBar();
	let refreshTimer: ReturnType<typeof setTimeout> | undefined;

	const controller = new PetController({
		clock: Date.now,
		storage: new PetStorage(context.globalState),
		settings: readCoreSettings(),
		onChange: () => {
			statusBar.update(controller.state.timer, controller.isOffWorkDue);
			provider.sendState();

			clearTimeout(refreshTimer);
			const delay = controller.msUntilRefresh;
			if (delay !== null) {
				refreshTimer = setTimeout(() => controller.refresh(), delay);
			}
		},
	});
	const provider = new PetViewProvider(context.extensionUri, controller);

	// Output panels are documents too, and they change without the owner doing anything.
	const recordDevelopment = (document: vscode.TextDocument) => {
		if (document.uri.scheme !== 'output') {
			controller.recordDevelopment();
		}
	};

	context.subscriptions.push(
		statusBar,
		{ dispose: () => clearTimeout(refreshTimer) },
		vscode.window.registerWebviewViewProvider(PetViewProvider.viewId, provider, {
			webviewOptions: { retainContextWhenHidden: false },
		}),
		vscode.workspace.onDidChangeConfiguration((event) => {
			if (event.affectsConfiguration(CONFIG_SECTION)) {
				provider.sendSettings();
				controller.setSettings(readCoreSettings());
			}
		}),
		vscode.workspace.onDidChangeTextDocument(({ document, contentChanges }) => {
			// The event also fires when only the unsaved marker changes.
			if (contentChanges.length > 0) {
				recordDevelopment(document);
			}
		}),
		vscode.window.onDidChangeTextEditorSelection(({ textEditor }) => recordDevelopment(textEditor.document)),
		vscode.workspace.onDidSaveTextDocument(recordDevelopment),
		vscode.commands.registerCommand('codePet.startPomodoro', () => controller.timerAction('start')),
		vscode.commands.registerCommand('codePet.pausePomodoro', () => controller.timerAction('pause')),
		vscode.commands.registerCommand('codePet.resetPomodoro', () => controller.timerAction('reset')),
		vscode.commands.registerCommand('codePet.skipBreak', () => controller.timerAction('skipBreak')),
		vscode.commands.registerCommand('codePet.showPet', () => vscode.commands.executeCommand(`${PetViewProvider.viewId}.focus`)),
		vscode.commands.registerCommand('codePet.feedPet', () => controller.fillBox('food')),
	);

	if (context.extensionMode === vscode.ExtensionMode.Development) {
		// Makes the command show up in the command palette.
		void vscode.commands.executeCommand('setContext', DEV_MODE_CONTEXT, true);
		context.subscriptions.push(
			vscode.commands.registerCommand('codePet.toggleFastTime', () => {
				controller.setFast(!controller.isFast);
				void vscode.window.showInformationMessage(controller.isFast
					? 'Code Pet：時間加速中，1 分鐘變成 1 秒。'
					: 'Code Pet：時間恢復正常。');
			}),
		);
	}

	controller.refresh();
}

export function deactivate(): void {}
