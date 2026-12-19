import { randomBytes } from 'crypto';
import * as vscode from 'vscode';

export class PetViewProvider implements vscode.WebviewViewProvider {
	/** Must match the view id in package.json. */
	static readonly viewId = 'codePet.petView';

	constructor(private readonly extensionUri: vscode.Uri) {}

	resolveWebviewView(view: vscode.WebviewView): void {
		const mediaRoot = vscode.Uri.joinPath(this.extensionUri, 'media');
		view.webview.options = { enableScripts: true, localResourceRoots: [mediaRoot] };
		view.webview.html = renderHtml(view.webview, mediaRoot);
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
