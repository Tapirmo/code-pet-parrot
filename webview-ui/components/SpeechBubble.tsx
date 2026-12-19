import type { Speech } from '../../src/shared/messages';

/** The live region stays mounted: screen readers only announce changes inside an existing one. */
export function SpeechBubble({ speech, onStart }: { speech: Speech | null; onStart: () => void }) {
	return (
		<div className="bubble-area" aria-live="polite">
			{speech && (
				<div key={speech.id} className={speech.offerStart ? 'bubble with-button' : 'bubble'}>
					{speech.text}
					{speech.offerStart && <button type="button" className="button" onClick={onStart}>開始番茄鐘</button>}
				</div>
			)}
		</div>
	);
}
