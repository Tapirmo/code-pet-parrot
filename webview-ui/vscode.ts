import type { FromWebview } from '../src/shared/messages';

declare function acquireVsCodeApi(): { postMessage(message: FromWebview): void };

/** VS Code allows acquiring its API only once per page load. */
export const vscode = acquireVsCodeApi();
