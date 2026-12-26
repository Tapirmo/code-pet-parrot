import { useEffect, useState } from 'react';
import type { AppState, TimerAction, ToWebview, ViewSettings } from '../src/shared/messages';
import { BackgroundButton } from './components/BackgroundButton';
import { PetRoom } from './components/PetRoom';
import { TimerDisplay } from './components/TimerDisplay';
import { useNightTheme } from './useNightTheme';
import { useReducedMotion } from './useReducedMotion';
import { vscode } from './vscode';

/** Shows what the extension reports. All decisions about time and state are made there. */
export function App() {
	const [settings, setSettings] = useState<ViewSettings | null>(null);
	const [state, setState] = useState<AppState | null>(null);
	const night = useNightTheme();
	const reduceMotion = useReducedMotion() || settings?.reduceMotion === true;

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
				background={settings?.background ?? 'none'}
				night={night}
				reduceMotion={reduceMotion}
				pet={state?.pet ?? null}
				speech={state?.speech ?? null}
				needs={state?.needs ?? null}
				onFillBox={(box) => vscode.postMessage({ type: 'fillBox', box })}
				onOffWorkAction={(action) => vscode.postMessage({ type: 'offWorkAction', action })}
				onPetClick={() => vscode.postMessage({ type: 'petClicked' })}
				onStart={() => sendTimerAction('start')}
			/>
			{settings && (
				<BackgroundButton
					background={settings.background}
					onClick={() => vscode.postMessage({ type: 'nextBackground' })}
				/>
			)}
			{settings && state && (
				<TimerDisplay
					timer={state.timer}
					settings={settings}
					onAction={sendTimerAction}
					onSaveSettings={(next) => vscode.postMessage({ type: 'saveSettings', settings: next })}
				/>
			)}
		</main>
	);
}
