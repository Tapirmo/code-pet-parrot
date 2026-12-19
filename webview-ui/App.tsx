import { useEffect, useState } from 'react';
import { PetRoom } from './components/PetRoom';

const CHIRP_DURATION_MS = 1500;

export function App() {
	// Counts clicks so that clicking again while the bubble is open restarts its timer.
	const [chirpId, setChirpId] = useState(0);
	const [chirping, setChirping] = useState(false);

	useEffect(() => {
		if (chirpId === 0) {
			return;
		}
		setChirping(true);
		const timer = setTimeout(() => setChirping(false), CHIRP_DURATION_MS);
		return () => clearTimeout(timer);
	}, [chirpId]);

	return (
		<main>
			<PetRoom speech={chirping ? '啾！' : null} onPetClick={() => setChirpId((id) => id + 1)} />
		</main>
	);
}
