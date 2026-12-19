import { formatTime } from '../../src/shared/formatTime';
import type { TimerAction, TimerState } from '../../src/shared/messages';

const PHASE_NAMES: Record<TimerState['phase'], string> = { focus: '專注', shortBreak: '短休息', longBreak: '長休息' };

interface TimerDisplayProps {
	timer: TimerState;
	onAction: (action: TimerAction) => void;
}

export function TimerDisplay({ timer: { status, phase, remainingMs }, onAction }: TimerDisplayProps) {
	const stopped = status === 'stopped';
	const paused = status === 'paused';
	return (
		<section className="timer" aria-label="番茄鐘">
			<div>
				<span className="timer-time" role="timer">{formatTime(remainingMs)}</span>
				<span className="timer-phase">{PHASE_NAMES[phase]}{paused && '（暫停）'}</span>
			</div>
			<div className="timer-buttons">
				{stopped
					? <button type="button" className="button" onClick={() => onAction('start')}>開始</button>
					: <button type="button" className="button" onClick={() => onAction('pause')}>{paused ? '繼續' : '暫停'}</button>}
				{!stopped && phase !== 'focus'
					&& <button type="button" className="button secondary" onClick={() => onAction('skipBreak')}>跳過休息</button>}
				{!stopped && <button type="button" className="button secondary" onClick={() => onAction('reset')}>重置</button>}
			</div>
		</section>
	);
}
