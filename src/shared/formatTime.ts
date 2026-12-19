/** Rounds up, so that the countdown reaches 00:00 exactly when the time is over. */
export function formatTime(ms: number): string {
	const seconds = Math.max(0, Math.ceil(ms / 1000));
	const pad = (value: number) => String(value).padStart(2, '0');
	return `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`;
}
