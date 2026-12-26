import { randomBytes } from 'crypto';
import * as vscode from 'vscode';
import type { PetController } from '../core/petController';
import { readViewSettings, saveSettings, selectNextBackground } from '../settings';
import type { FromWebview, ToWebview } from '../shared/messages';

export class PetViewProvider implements vscode.WebviewViewProvider {
	/** Must match the view id in package.json. */
	static readonly viewId = 'codePet.petView';

	private view: vscode.WebviewView | undefined;

	constructor(
		private readonly extensionUri: vscode.Uri,
		private readonly controller: Pick<PetController, 'state' | 'timerAction' | 'offWorkAction' | 'petClicked' | 'fillBox'>,
	) {}

	resolveWebviewView(view: vscode.WebviewView): void {
		this.view = view;
		view.onDidDispose(() => {
			if (this.view === view) {
				this.view = undefined;
			}
		});
		view.onDidChangeVisibility(() => this.sendState());
		view.webview.onDidReceiveMessage((message: FromWebview) => {
			switch (message.type) {
				case 'ready':
					this.sendSettings();
					return this.sendState();
				case 'nextBackground': return selectNextBackground();
				case 'saveSettings': return saveSettings(message.settings);
				case 'offWorkAction': return this.controller.offWorkAction(message.action);
				case 'fillBox': return this.controller.fillBox(message.box);
				case 'timerAction': return this.controller.timerAction(message.action);
				case 'petClicked': return this.controller.petClicked();
			}
		});

		const mediaRoot = vscode.Uri.joinPath(this.extensionUri, 'media');
		view.webview.options = { enableScripts: true, localResourceRoots: [mediaRoot] };
		view.webview.html = renderHtml(view.webview, mediaRoot);
	}

	sendSettings(): void {
		this.post({ type: 'settings', ...readViewSettings() });
	}

	sendState(): void {
		this.post({ type: 'state', ...this.controller.state });
	}

	/** Does nothing while the panel is hidden: the webview asks for everything again when it loads. */
	private post(message: ToWebview): void {
		if (this.view?.visible) {
			void this.view.webview.postMessage(message);
		}
	}
}

export function renderHtml(
	webview: Pick<vscode.Webview, 'asWebviewUri' | 'cspSource'>,
	mediaRoot: vscode.Uri,
): string {
	const scriptUri = webview.asWebviewUri(vscode.Uri.joinPath(mediaRoot, 'webview.js'));
	const styleUri = webview.asWebviewUri(vscode.Uri.joinPath(mediaRoot, 'webview.css'));
	const nonce = randomBytes(16).toString('base64');
	const csp = `default-src 'none'; style-src ${webview.cspSource}; script-src 'nonce-${nonce}'`;

	return `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
	<meta charset="UTF-8">
	<meta http-equiv="Content-Security-Policy" content="${csp}">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<link rel="stylesheet" href="${styleUri}">
	<title>Code Pet</title>
</head>
<body>
	<div id="root"></div>
	<script nonce="${nonce}" src="${scriptUri}"></script>
</body>
</html>`;
}
