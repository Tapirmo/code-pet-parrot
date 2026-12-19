import { type KeyboardEvent, useEffect, useState } from 'react';

type HeadTilt = 'none' | 'left' | 'right';

const BLINK_MS = 150;
const TILT_MS = 1400;

function randomBetween(min: number, max: number): number {
	return min + Math.random() * (max - min);
}

/** Runs `action` again and again, waiting a new random delay each time, so the bird never looks mechanical. */
function useRandomly(action: () => void, minDelayMs: number, maxDelayMs: number): void {
	useEffect(() => {
		let timer: ReturnType<typeof setTimeout>;
		const schedule = () => {
			timer = setTimeout(() => {
				action();
				schedule();
			}, randomBetween(minDelayMs, maxDelayMs));
		};
		schedule();
		return () => clearTimeout(timer);
	}, [action, minDelayMs, maxDelayMs]);
}

/** Goes back to `resting` once `value` has been something else for `durationMs`. */
function useAutoReset<T>(value: T, resting: T, setValue: (value: T) => void, durationMs: number): void {
	useEffect(() => {
		if (value === resting) {
			return;
		}
		const timer = setTimeout(() => setValue(resting), durationMs);
		return () => clearTimeout(timer);
	}, [value, resting, setValue, durationMs]);
}

export function Cockatiel({ onClick }: { onClick: () => void }) {
	const [blinking, setBlinking] = useState(false);
	const [tilt, setTilt] = useState<HeadTilt>('none');
	const [blink] = useState(() => () => setBlinking(true));
	const [tiltHead] = useState(() => () => setTilt(Math.random() < 0.5 ? 'left' : 'right'));

	useRandomly(blink, 2000, 6000);
	useRandomly(tiltHead, 5000, 12000);
	useAutoReset(blinking, false, setBlinking, BLINK_MS);
	useAutoReset<HeadTilt>(tilt, 'none', setTilt, TILT_MS);

	const onKeyDown = (event: KeyboardEvent) => {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			onClick();
		}
	};

	return (
		<g className="bird" role="button" tabIndex={0} aria-label="玄鳳鸚鵡" onClick={onClick} onKeyDown={onKeyDown}>
			{/* Tail hangs down behind the body */}
			<path d="M106 182h28l-6 52q-8 9-16 0z" fill="#747b86" />
			<path d="M120 190v42" stroke="#8f96a1" strokeWidth="2" strokeLinecap="round" />

			<g className="bird-breathing">
				<path d="M120 102c32 0 44 28 44 52 0 27-18 43-44 43s-44-16-44-43c0-24 12-52 44-52z" fill="#a3a9b3" />
				<ellipse cx="120" cy="164" rx="27" ry="29" fill="#bcc1c9" />
				<Wing />
				<g transform="matrix(-1 0 0 1 240 0)">
					<Wing />
				</g>

				<g className={`bird-head tilt-${tilt}`}>
					<Crest />
					<path d="M120 46c33 0 53 20 53 47 0 28-22 44-53 44s-53-16-53-44c0-27 20-47 53-47z" fill="#ffe382" />
					<circle cx="84" cy="106" r="11" fill="#f58b56" />
					<circle cx="156" cy="106" r="11" fill="#f58b56" />
					{blinking ? <ClosedEyes /> : <OpenEyes />}
					<path d="M111 101q9-8 18 0 0 10-9 16-9-6-9-16z" fill="#858a93" />
					<path d="M115 102q5-3.5 10 0" stroke="#b1b5bc" strokeWidth="2" strokeLinecap="round" fill="none" />
				</g>
			</g>

			{/* Toes wrap over the front of the perch */}
			<g stroke="#c9958c" strokeWidth="5" strokeLinecap="round">
				<path d="M100 193v7M107 193v8M114 193v7" />
				<path d="M126 193v7M133 193v8M140 193v7" />
			</g>
		</g>
	);
}

function Wing() {
	return (
		<>
			<path d="M84 126c-16 10-22 34-12 58 2 5 7 5 10 1 10-14 14-34 10-54-1-5-4-7-8-5z" fill="#868d98" />
			<path d="M77 139c-7 9-9 22-5 35 10-8 14-22 12-34-1-4-5-4-7-1z" fill="#fbfbf8" />
		</>
	);
}

function Crest() {
	return (
		<g fill="#ffd75a" stroke="#f0bd3c" strokeWidth="1.5" strokeLinejoin="round">
			<path d="M108 54C96 42 92 28 95 15c10 8 18 22 21 37z" />
			<path d="M132 54c10-9 17-20 19-33-11 5-21 16-26 31z" />
			<path d="M112 53c-4-17-1-33 9-46 7 15 8 31 5 46z" />
		</g>
	);
}

function OpenEyes() {
	return (
		<>
			<circle cx="98" cy="91" r="7" fill="#23252b" />
			<circle cx="142" cy="91" r="7" fill="#23252b" />
			<circle cx="100.5" cy="88.5" r="2.4" fill="#fff" />
			<circle cx="144.5" cy="88.5" r="2.4" fill="#fff" />
		</>
	);
}

function ClosedEyes() {
	return (
		<path
			d="M91 91q7 6 14 0M135 91q7 6 14 0"
			stroke="#23252b"
			strokeWidth="3"
			strokeLinecap="round"
			fill="none"
		/>
	);
}
