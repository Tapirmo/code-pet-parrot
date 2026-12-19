import { useEffect, useState } from 'react';
import type { Background, ToWebview } from '../src/shared/messages';
import { BackgroundButton } from './components/BackgroundButton';
import { PetRoom } from './components/PetRoom';
import { useNightTheme } from './useNightTheme';
import { vscode } from './vscode';

const CHIRP_DURATION_MS = 1500;

export function App() {
	// Counts clicks so that clicking again while the bubble is open restarts its timer.
	const [chirpId, setChirpId] = useState(0);
	const [chirping, setChirping] = useState(false);

	const [background, setBackground] = useState<Background>('none');
	const night = useNightTheme();

	useEffect(() => {
		const onMessage = ({ data }: MessageEvent<ToWebview>) => {
			if (data.type === 'settings') {
				setBackground(data.background);
			}
		};
		window.addEventListener('message', onMessage);
		vscode.postMessage({ type: 'ready' });
		return () => window.removeEventListener('message', onMessage);
	}, []);

	useEffect(() => {
		if (chirpId === 0) {
			return;
		}
		setChirping(true);
		const timer = setTimeout(() => setChirping(false), CHIRP_DURATION_MS);
		return () => clearTimeout(timer);
	}, [chirpId]);

	return (
		<main className="pet-view">
			<PetRoom
				background={background}
				night={night}
				speech={chirping ? '啾！' : null}
				onPetClick={() => setChirpId((id) => id + 1)}
			/>
			<BackgroundButton
				background={background}
				onClick={() => vscode.postMessage({ type: 'nextBackground' })}
			/>
		</main>
	);
}
