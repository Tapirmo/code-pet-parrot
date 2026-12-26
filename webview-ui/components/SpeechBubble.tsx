import type { OffWorkAction, Speech } from '../../src/shared/messages';

interface SpeechBubbleProps {
	speech: Speech | null;
	onStart: () => void;
	onOffWorkAction: (action: OffWorkAction) => void;
}

/** The live region stays mounted: screen readers only announce changes inside an existing one. */
export function SpeechBubble({ speech, onStart, onOffWorkAction }: SpeechBubbleProps) {
	return (
		<div className="bubble-area" aria-live="polite">
			{speech && (
				<div key={speech.id} className={speech.prompt ? 'bubble with-button' : 'bubble'}>
					{speech.text}
					{speech.prompt === 'start' && (
						<div className="bubble-buttons">
							<button type="button" className="button" onClick={onStart}>開始番茄鐘</button>
						</div>
					)}
					{speech.prompt === 'offWork' && (
						<div className="bubble-buttons">
							<button type="button" className="button" onClick={() => onOffWorkAction('done')}>好，下班！</button>
							<button type="button" className="button secondary" onClick={() => onOffWorkAction('snooze')}>10 分鐘後</button>
						</div>
					)}
				</div>
			)}
		</div>
	);
}
