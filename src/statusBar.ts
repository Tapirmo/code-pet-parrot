import * as vscode from 'vscode';
import { formatTime } from './shared/formatTime';
import type { TimerState } from './shared/messages';

const PHASE_NAMES: Record<TimerState['phase'], string> = { focus: '專注中', shortBreak: '短休息', longBreak: '長休息' };

export function describeTimer({ status, phase, remainingMs }: TimerState): { text: string; tooltip: string; command: string } {
	const time = formatTime(remainingMs);
	if (status === 'stopped') {
		return { text: '🐦', tooltip: '開始番茄鐘', command: 'codePet.startPomodoro' };
	}
	if (status === 'paused') {
		return { text: `🐦 $(debug-pause) ${time}`, tooltip: `${PHASE_NAMES[phase]}（已暫停），按一下繼續`, command: 'codePet.pausePomodoro' };
	}
	const icon = phase === 'focus' ? '' : '$(coffee) ';
	return { text: `🐦 ${icon}${time}`, tooltip: `${PHASE_NAMES[phase]}，按一下暫停`, command: 'codePet.pausePomodoro' };
}

export class TimerStatusBar implements vscode.Disposable {
	private readonly item = vscode.window.createStatusBarItem('codePet.timer', vscode.StatusBarAlignment.Left);

	constructor() {
		this.item.name = 'Code Pet 番茄鐘';
		this.item.show();
	}

	update(timer: TimerState): void {
		const { text, tooltip, command } = describeTimer(timer);
		this.item.text = text;
		this.item.tooltip = tooltip;
		this.item.command = command;
	}

	dispose(): void {
		this.item.dispose();
	}
}
