/** The live region stays mounted: screen readers only announce changes inside an existing one. */
export function SpeechBubble({ text }: { text: string | null }) {
	return (
		<div className="bubble-area" aria-live="polite">
			{text !== null && <div className="bubble">{text}</div>}
		</div>
	);
}
