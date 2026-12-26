import { type FormEvent, useEffect, useRef, useState } from 'react';
import { type EditableSettings, MAX_POMODORO_VALUE, POMODORO_KEYS, type PomodoroSettings } from '../../src/shared/messages';

/** `step` is what the - and + buttons do. Any other value can be typed. */
const FIELDS: Record<keyof PomodoroSettings, { label: string; unit: string; step: number }> = {
	focusMinutes: { label: '專注', unit: '分鐘', step: 5 },
	shortBreakMinutes: { label: '短休息', unit: '分鐘', step: 1 },
	longBreakMinutes: { label: '長休息', unit: '分鐘', step: 5 },
	longBreakInterval: { label: '長休息間隔', unit: '次', step: 1 },
};

interface TimerSettingsProps {
	settings: EditableSettings;
	running: boolean;
	onSave: (settings: EditableSettings) => void;
	onCancel: () => void;
}

/**
 * Nothing is applied before saving: the settings also affect the running phase,
 * which would end at once if a value on the way to the wanted one is too short.
 */
export function TimerSettings({ settings, running, onSave, onCancel }: TimerSettingsProps) {
	// Text, so that a field can be empty while typing.
	const [draft, setDraft] = useState(() => mapKeys((key) => String(settings.pomodoro[key])));
	const [offWork, setOffWork] = useState(settings.offWork);
	const formRef = useRef<HTMLFormElement>(null);

	// The panel is often too short to show the whole form.
	useEffect(() => {
		// Keep the braces: this returns a promise in new browsers, which React would try to call as the clean-up.
		void formRef.current?.scrollIntoView({ block: 'nearest' });
	}, []);

	const change = (key: keyof PomodoroSettings, value: string) => setDraft((current) => ({ ...current, [key]: value }));

	/** Goes to the next multiple of the step: 1, 5, 10, ... */
	const move = (key: keyof PomodoroSettings, direction: 1 | -1) => {
		const { step } = FIELDS[key];
		const steps = (Number(draft[key]) || 0) / step;
		const next = (direction > 0 ? Math.floor(steps) + 1 : Math.ceil(steps) - 1) * step;
		change(key, String(Math.min(MAX_POMODORO_VALUE, Math.max(1, next))));
	};

	// Only called when the browser accepts every field.
	const submit = (event: FormEvent) => {
		event.preventDefault();
		onSave({
			pomodoro: mapKeys((key) => Number(draft[key])),
			// The time can only be empty while the reminder is off, because a disabled field isn't checked.
			offWork: { ...offWork, time: offWork.time || settings.offWork.time },
		});
	};

	return (
		<form
			className="timer-settings"
			ref={formRef}
			aria-label="番茄鐘與下班時間設定"
			onSubmit={submit}
			onKeyDown={(event) => event.key === 'Escape' && onCancel()}
		>
			{POMODORO_KEYS.map((key) => {
				const { label, unit } = FIELDS[key];
				return (
					<div key={key} className="setting">
						<label htmlFor={key}>{label}</label>
						<div className="stepper">
							<button type="button" className="button secondary" aria-label={`減少${label}`} onClick={() => move(key, -1)}>−</button>
							<input
								id={key}
								type="number"
								required
								min={1}
								max={MAX_POMODORO_VALUE}
								step={key === 'longBreakInterval' ? 1 : 'any'}
								value={draft[key]}
								onChange={(event) => change(key, event.target.value)}
							/>
							<button type="button" className="button secondary" aria-label={`增加${label}`} onClick={() => move(key, 1)}>+</button>
						</div>
						<span className="setting-unit">{unit}</span>
					</div>
				);
			})}
			{running && <p className="setting-hint">時間長度會立刻套用到進行中的計時。</p>}
			<div className="setting">
				<label className="check">
					<input
						type="checkbox"
						checked={offWork.enabled}
						onChange={(event) => setOffWork({ ...offWork, enabled: event.target.checked })}
					/>
					下班提醒
				</label>
				<input
					type="time"
					aria-label="下班時間"
					required
					disabled={!offWork.enabled}
					value={offWork.time}
					onChange={(event) => setOffWork({ ...offWork, time: event.target.value })}
				/>
			</div>
			<div className="timer-buttons">
				<button type="submit" className="button">儲存</button>
				<button type="button" className="button secondary" onClick={onCancel}>取消</button>
			</div>
		</form>
	);
}

function mapKeys<T>(valueOf: (key: keyof PomodoroSettings) => T): Record<keyof PomodoroSettings, T> {
	return {
		focusMinutes: valueOf('focusMinutes'),
		shortBreakMinutes: valueOf('shortBreakMinutes'),
		longBreakMinutes: valueOf('longBreakMinutes'),
		longBreakInterval: valueOf('longBreakInterval'),
	};
}
