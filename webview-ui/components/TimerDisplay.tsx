import { useRef, useState } from 'react';
import { formatTime } from '../../src/shared/formatTime';
import type { EditableSettings, TimerAction, TimerState } from '../../src/shared/messages';
import { GEAR, TOMATO } from '../pixel/icons';
import { PixelIcon } from './PixelIcon';
import { TimerSettings } from './TimerSettings';

const PHASE_NAMES: Record<TimerState['phase'], string> = { focus: '專注', shortBreak: '短休息', longBreak: '長休息' };
const BLOCKS = Array.from({ length: 20 }, (_, index) => index);

interface TimerDisplayProps {
	timer: TimerState;
	settings: EditableSettings;
	onAction: (action: TimerAction) => void;
	onSaveSettings: (settings: EditableSettings) => void;
}

export function TimerDisplay({ timer, settings, onAction, onSaveSettings }: TimerDisplayProps) {
	const { status, phase, remainingMs, durationMs } = timer;
	const [editing, setEditing] = useState(false);
	const gearRef = useRef<HTMLButtonElement>(null);
	const stopped = status === 'stopped';
	const paused = status === 'paused';
	const onBreak = phase !== 'focus';

	// The tomato hops with the seconds, so it needs no animation of its own.
	const hop = !stopped && !paused && Math.ceil(remainingMs / 1000) % 2 === 0;
	const face = paused ? TOMATO.asleep : onBreak ? TOMATO.happy : TOMATO.awake;
	const blocksLeft = Math.ceil((remainingMs / durationMs) * BLOCKS.length);

	const closeSettings = () => {
		setEditing(false);
		gearRef.current?.focus();
	};

	return (
		<section className="timer" aria-label="番茄鐘">
			<div className="timer-head">
				<span className={hop ? 'tomato hop' : 'tomato'}><PixelIcon image={face} /></span>
				<div className="timer-text">
					<span className="timer-time" role="timer">{formatTime(remainingMs)}</span>
					<span className="timer-phase">{PHASE_NAMES[phase]}{paused && '（暫停）'}</span>
				</div>
				<button
					type="button"
					className="icon-button"
					ref={gearRef}
					title="設定番茄鐘與下班時間"
					aria-label="設定番茄鐘與下班時間"
					aria-expanded={editing}
					onClick={() => setEditing(!editing)}
				>
					<PixelIcon image={GEAR} />
				</button>
			</div>
			{/* The time above says the same to screen readers. */}
			<div className={`countdown${onBreak ? ' break' : ''}${paused ? ' paused' : ''}`} aria-hidden="true">
				{BLOCKS.map((index) => <span key={index} className={index < blocksLeft ? 'block left' : 'block'} />)}
			</div>
			{editing
				? (
					<TimerSettings
						settings={settings}
						running={!stopped}
						onSave={(next) => {
							onSaveSettings(next);
							closeSettings();
						}}
						onCancel={closeSettings}
					/>
				)
				: (
					<div className="timer-buttons">
						{stopped
							? <button type="button" className="button" onClick={() => onAction('start')}>開始</button>
							: <button type="button" className="button" onClick={() => onAction('pause')}>{paused ? '繼續' : '暫停'}</button>}
						{!stopped && onBreak
							&& <button type="button" className="button secondary" onClick={() => onAction('skipBreak')}>跳過休息</button>}
						{!stopped && <button type="button" className="button secondary" onClick={() => onAction('reset')}>重置</button>}
					</div>
				)}
		</section>
	);
}
