import { useEffect, useState } from 'react';
import type { AppState, TimerAction, ToWebview, ViewSettings } from '../src/shared/messages';
import { BackgroundButton } from './components/BackgroundButton';
import { NeedsBar } from './components/NeedsBar';
import { PetRoom } from './components/PetRoom';
import { TimerDisplay } from './components/TimerDisplay';
import { useNightTheme } from './useNightTheme';
import { useReducedMotion } from './useReducedMotion';
import { vscode } from './vscode';

/** Shows what the extension reports. All decisions about time and state are made there. */
export function App() {
	const [settings, setSettings] = useState<ViewSettings>({ background: 'none', reduceMotion: false });
	const [state, setState] = useState<AppState | null>(null);
	const night = useNightTheme();
	const reduceMotion = useReducedMotion() || settings.reduceMotion;

	useEffect(() => {
		const onMessage = ({ data }: MessageEvent<ToWebview>) => {
			switch (data.type) {
				case 'settings': return setSettings(data);
				case 'state': return setState(data);
			}
		};
		window.addEventListener('message', onMessage);
		vscode.postMessage({ type: 'ready' });
		return () => window.removeEventListener('message', onMessage);
	}, []);

	const sendTimerAction = (action: TimerAction) => vscode.postMessage({ type: 'timerAction', action });

	return (
		<main className={reduceMotion ? 'pet-view reduce-motion' : 'pet-view'}>
			<PetRoom
				background={settings.background}
				night={night}
				reduceMotion={reduceMotion}
				pet={state?.pet ?? null}
				speech={state?.speech ?? null}
				onPetClick={() => vscode.postMessage({ type: 'petClicked' })}
				onStart={() => sendTimerAction('start')}
			/>
			<BackgroundButton
				background={settings.background}
				onClick={() => vscode.postMessage({ type: 'nextBackground' })}
			/>
			{state && <TimerDisplay timer={state.timer} onAction={sendTimerAction} />}
			{state && <NeedsBar needs={state.needs} />}
		</main>
	);
}
