import { useEffect, useLayoutEffect, useRef } from 'react';
import type { Background, PetState, Speech } from '../../src/shared/messages';
import { BirdBehavior } from '../pixel/behavior';
import { PALETTE } from '../pixel/parts';
import { drawPose, FOOT, FRAME_SIZE, type PoseName } from '../pixel/poses';
import { createRoom, drawRoom, drawZzz, MIN_ROOM_WIDTH, ROOM_HEIGHT } from '../pixel/room';
import { drawScenery } from '../pixel/scenery';
import { SpeechBubble } from './SpeechBubble';

/** Approximate size of one art pixel in CSS pixels. */
const PIXEL_SIZE = 2;
/** Space between a bubble and the edge of the room, in CSS pixels. */
const BUBBLE_MARGIN = 4;
/** Keeps the tail away from the round corners of the bubble. */
const TAIL_MARGIN = 14;

function createCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
	const canvas = document.createElement('canvas');
	canvas.width = width;
	canvas.height = height;
	const context = canvas.getContext('2d');
	if (!context) {
		throw new Error('Canvas 2D is not available');
	}
	return [canvas, context];
}

const poseCache = new Map<PoseName, HTMLCanvasElement>();

function getPoseImage(name: PoseName): HTMLCanvasElement {
	let image = poseCache.get(name);
	if (!image) {
		const [canvas, context] = createCanvas(FRAME_SIZE, FRAME_SIZE);
		drawPose(name).forEach((row, y) => row.forEach((pixel, x) => {
			if (pixel !== '.') {
				context.fillStyle = PALETTE[pixel];
				context.fillRect(x, y, 1, 1);
			}
		}));
		image = canvas;
		poseCache.set(name, image);
	}
	return image;
}

interface PetRoomProps {
	background: Background;
	night: boolean;
	reduceMotion: boolean;
	/** null until the extension has reported it. */
	pet: PetState | null;
	speech: Speech | null;
	onPetClick: () => void;
	onStart: () => void;
}

export function PetRoom({ background, night, reduceMotion, pet: petState, speech, onPetClick, onStart }: PetRoomProps) {
	const roomRef = useRef<HTMLDivElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const petRef = useRef<HTMLButtonElement>(null);
	const bubbleRef = useRef<HTMLDivElement>(null);
	const setStateRef = useRef<(state: PetState['name']) => void>(() => {});
	const setReduceMotionRef = useRef<(reduceMotion: boolean) => void>(() => {});
	const placeBubbleRef = useRef<() => void>(() => {});

	const setSceneryRef = useRef<(background: Background, night: boolean) => void>(() => {});

	// The animation draws straight to the canvas; going through React state would re-render on every step.
	useEffect(() => {
		const container = roomRef.current;
		const canvas = canvasRef.current;
		const context = canvas?.getContext('2d');
		const pet = petRef.current;
		const bubble = bubbleRef.current;
		if (!container || !canvas || !context || !pet || !bubble) {
			return;
		}

		let room = createRoom(MIN_ROOM_WIDTH);
		let scenery: { background: Background; night: boolean } = { background: 'none', night: false };
		let backdrop = createCanvas(1, 1)[0];
		let scale = PIXEL_SIZE;
		let timer: ReturnType<typeof setTimeout> | undefined;
		const bird = new BirdBehavior(room, false);

		const placeBubble = () => {
			const box = bubble.querySelector<HTMLElement>('.bubble');
			if (!box) {
				return;
			}
			const { offsetWidth: width, offsetHeight: height } = box;
			const petX = bird.x * scale;
			const limit = BUBBLE_MARGIN + width / 2;
			const x = Math.min(container.clientWidth - limit, Math.max(limit, petX));
			const above = (Math.round(bird.y) - 40) * scale;
			// A bubble with a button is too tall to fit over the high perch, so it hangs below the bird instead.
			const below = box.classList.contains('with-button') && above < height + BUBBLE_MARGIN;
			const y = below ? (Math.round(bird.y) + 10) * scale + height : Math.max(height + BUBBLE_MARGIN, above);
			box.classList.toggle('below', below);
			box.style.setProperty('--tail', `${Math.min(width - TAIL_MARGIN, Math.max(TAIL_MARGIN, petX - x + width / 2))}px`);
			bubble.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
		};

		const draw = () => {
			const x = Math.round(bird.x);
			const y = Math.round(bird.y);
			context.clearRect(0, 0, canvas.width, canvas.height);
			context.drawImage(backdrop, 0, 0);
			context.save();
			context.translate(x, y);
			context.scale(bird.facing, 1);
			context.globalAlpha = bird.opacity;
			context.drawImage(getPoseImage(bird.pose), -FOOT.x, -FOOT.y);
			context.restore();
			if (bird.snore !== null) {
				drawZzz(context, scenery.night ? '#d5dcf5' : '#5f6678', Math.min(x + 4, canvas.width - 16), y - 38, bird.snore);
			}

			pet.style.transform = `translate(${(x - 16) * scale}px, ${(y - 32) * scale}px)`;
			placeBubble();
		};

		const paintBackdrop = () => {
			const [image, backdropContext] = createCanvas(canvas.width, ROOM_HEIGHT);
			drawScenery(backdropContext, room, scenery.background, scenery.night);
			drawRoom(backdropContext, room);
			backdrop = image;
		};

		const run = () => {
			clearTimeout(timer);
			if (document.hidden) {
				return;
			}
			const holdMs = bird.step();
			draw();
			timer = setTimeout(run, holdMs);
		};

		const resize = () => {
			// Whole device pixels per art pixel keep every pixel the same size.
			const ratio = window.devicePixelRatio || 1;
			const nextScale = Math.max(1, Math.round(PIXEL_SIZE * ratio)) / ratio;
			const width = Math.max(MIN_ROOM_WIDTH, Math.floor(container.clientWidth / nextScale));
			if (width === canvas.width && nextScale === scale) {
				return;
			}
			scale = nextScale;
			room = createRoom(width);
			canvas.width = width;
			canvas.height = ROOM_HEIGHT;
			canvas.style.width = `${width * scale}px`;
			canvas.style.height = `${ROOM_HEIGHT * scale}px`;
			pet.style.width = `${32 * scale}px`;
			pet.style.height = `${34 * scale}px`;
			paintBackdrop();
			bird.setRoom(room);
			run();
		};

		setReduceMotionRef.current = (nextReduceMotion) => {
			bird.setReduceMotion(nextReduceMotion);
			run();
		};
		setStateRef.current = (state) => {
			bird.setState(state);
			run();
		};
		placeBubbleRef.current = placeBubble;

		setSceneryRef.current = (nextBackground, nextNight) => {
			scenery = { background: nextBackground, night: nextNight };
			paintBackdrop();
			draw();
		};

		const observer = new ResizeObserver(resize);
		observer.observe(container);
		document.addEventListener('visibilitychange', run);
		resize();

		return () => {
			clearTimeout(timer);
			observer.disconnect();
			document.removeEventListener('visibilitychange', run);
		};
	}, []);

	// Declared after the setup effect, so that the first calls already reach the canvas.
	useEffect(() => setSceneryRef.current(background, night), [background, night]);
	useEffect(() => setReduceMotionRef.current(reduceMotion), [reduceMotion]);
	const stateName = petState?.name;
	const stateId = petState?.id;
	useEffect(() => {
		if (stateName) {
			setStateRef.current(stateName);
		}
	}, [stateName, stateId]);
	// Before painting, so that a new bubble never flashes in the wrong place.
	useLayoutEffect(() => placeBubbleRef.current(), [speech?.id]);

	return (
		<div className="pet-room" ref={roomRef}>
			<canvas className="scene" ref={canvasRef} width={1} height={1} aria-hidden="true" />
			<button
				type="button"
				className="pet"
				ref={petRef}
				aria-label="玄鳳鸚鵡"
				onClick={onPetClick}
			/>
			<div className="bubble-anchor" ref={bubbleRef}>
				<SpeechBubble speech={speech} onStart={onStart} />
			</div>
		</div>
	);
}
