import { useEffect, useRef } from 'react';
import type { Background } from '../../src/shared/messages';
import { BirdBehavior } from '../pixel/behavior';
import { PALETTE } from '../pixel/parts';
import { drawPose, FOOT, FRAME_SIZE, type PoseName } from '../pixel/poses';
import { createRoom, drawRoom, MIN_ROOM_WIDTH, ROOM_HEIGHT } from '../pixel/room';
import { drawScenery } from '../pixel/scenery';
import { SpeechBubble } from './SpeechBubble';

/** Approximate size of one art pixel in CSS pixels. */
const PIXEL_SIZE = 2;
const BUBBLE_MARGIN = 34;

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
	speech: string | null;
	onPetClick: () => void;
}

export function PetRoom({ background, night, speech, onPetClick }: PetRoomProps) {
	const roomRef = useRef<HTMLDivElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const petRef = useRef<HTMLButtonElement>(null);
	const bubbleRef = useRef<HTMLDivElement>(null);
	const greetRef = useRef<() => void>(() => {});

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

		const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
		let room = createRoom(MIN_ROOM_WIDTH);
		let scenery: { background: Background; night: boolean } = { background: 'none', night: false };
		let backdrop = createCanvas(1, 1)[0];
		let scale = PIXEL_SIZE;
		let timer: ReturnType<typeof setTimeout> | undefined;
		const bird = new BirdBehavior(room, motionQuery.matches);

		const draw = () => {
			const x = Math.round(bird.x);
			const y = Math.round(bird.y);
			context.clearRect(0, 0, canvas.width, canvas.height);
			context.drawImage(backdrop, 0, 0);
			context.save();
			context.translate(x, y);
			context.scale(bird.facing, 1);
			context.drawImage(getPoseImage(bird.pose), -FOOT.x, -FOOT.y);
			context.restore();

			pet.style.transform = `translate(${(x - 16) * scale}px, ${(y - 32) * scale}px)`;
			const canvasWidth = canvas.width * scale;
			const bubbleX = Math.min(canvasWidth - BUBBLE_MARGIN, Math.max(BUBBLE_MARGIN, x * scale));
			bubble.style.transform = `translate(${bubbleX}px, ${Math.max(28, (y - 40) * scale)}px)`;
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

		const onMotionChange = () => {
			bird.setReduceMotion(motionQuery.matches);
			run();
		};
		greetRef.current = () => {
			bird.greet();
			run();
		};

		setSceneryRef.current = (nextBackground, nextNight) => {
			scenery = { background: nextBackground, night: nextNight };
			paintBackdrop();
			draw();
		};

		const observer = new ResizeObserver(resize);
		observer.observe(container);
		motionQuery.addEventListener('change', onMotionChange);
		document.addEventListener('visibilitychange', run);
		resize();

		return () => {
			clearTimeout(timer);
			observer.disconnect();
			motionQuery.removeEventListener('change', onMotionChange);
			document.removeEventListener('visibilitychange', run);
		};
	}, []);

	// Declared after the setup effect, so that the first call already reaches the canvas.
	useEffect(() => setSceneryRef.current(background, night), [background, night]);

	return (
		<div className="pet-room" ref={roomRef}>
			<canvas className="scene" ref={canvasRef} width={1} height={1} aria-hidden="true" />
			<button
				type="button"
				className="pet"
				ref={petRef}
				aria-label="玄鳳鸚鵡"
				onClick={() => {
					greetRef.current();
					onPetClick();
				}}
			/>
			<div className="bubble-anchor" ref={bubbleRef}>
				<SpeechBubble text={speech} />
			</div>
		</div>
	);
}
