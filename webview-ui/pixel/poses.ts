import { PARTS, type PartName } from './parts';

/** Size of one drawn frame, and the point in it that stands on the perch. */
export const FRAME_SIZE = 46;
export const FOOT = { x: 23, y: 34 };

type Grid = string[][];
type HeadDirection = 'forward' | 'back' | 'down' | 'downBack';

interface Head {
	/** Where the beak points, relative to the body. */
	direction?: HeadDirection;
	dx?: number;
	dy?: number;
	eye?: 'eyeOpen' | 'eyeClosed' | 'eyeHappy';
	crest?: 'crestRest' | 'crestHalf' | 'crestUp';
	beakOpen?: boolean;
}

interface Pose {
	head?: Head;
	/** Moves everything except the feet. */
	dx?: number;
	dy?: number;
	wing?: 'folded' | 'lifted' | 'stretched';
	tailDx?: number;
	/** Offsets of the rear and the front foot; 'raised' lifts the front one to the beak, a number scratches the head that many pixels lower. */
	feet?: [number, number];
	frontFoot?: 'down' | 'raised' | number;
	gripDy?: [number, number];
	flying?: 'up' | 'mid' | 'down';
}

const POSES = {
	stand: {},
	breathe: { dy: 1 },
	blink: { head: { eye: 'eyeClosed' } },
	alert: { head: { crest: 'crestUp', dy: -1 } },
	lookBack: { head: { direction: 'back', dx: -2 } },
	lookDown: { head: { direction: 'down', dx: 1, dy: 2 } },

	walkA: { feet: [-2, 2], head: { dx: 1 } },
	walkB: { feet: [1, -1], dy: -1, head: { dx: 0 } },

	// While climbing, the beak holds on to a rung: head.dy makes up for how far the body has been pulled (see CLIMB_CYCLE).
	climbReach: { feet: [4, 4], head: { dy: -4, beakOpen: true, crest: 'crestHalf' } },
	climbBite: { feet: [4, 4], head: { dy: -1, crest: 'crestHalf' } },
	climbPullA: { feet: [4, 4], gripDy: [-3, 0], head: { dy: 1, crest: 'crestHalf' } },
	climbPullB: { feet: [4, 4], gripDy: [0, -3], head: { dy: 3, eye: 'eyeClosed', crest: 'crestHalf' } },
	climbPullC: { feet: [4, 4], head: { dy: 6, crest: 'crestHalf' } },

	preenWingA: { wing: 'lifted', head: { direction: 'downBack', dx: -7, dy: 5, eye: 'eyeClosed', crest: 'crestHalf' } },
	preenWingB: { wing: 'lifted', head: { direction: 'downBack', dx: -8, dy: 7, eye: 'eyeClosed', crest: 'crestHalf' } },
	preenBackA: { head: { direction: 'back', dx: -5, dy: 3, eye: 'eyeClosed' } },
	preenBackB: { head: { direction: 'back', dx: -6, dy: 5, eye: 'eyeClosed' } },
	preenChestA: { head: { direction: 'down', dx: 0, dy: 4, eye: 'eyeClosed' } },
	preenChestB: { head: { direction: 'down', dx: -1, dy: 6, eye: 'eyeClosed' } },

	biteFootA: { frontFoot: 'raised', head: { direction: 'down', dx: 2, dy: 4 } },
	biteFootB: { frontFoot: 'raised', head: { direction: 'down', dx: 2, dy: 5, eye: 'eyeClosed' } },
	scratchLift: { frontFoot: 'raised', head: { dx: 1, dy: 3 } },
	scratchA: { frontFoot: 0, head: { dx: 2, dy: 5, eye: 'eyeClosed', crest: 'crestUp' } },
	scratchB: { frontFoot: 2, head: { dx: 1, dy: 6, eye: 'eyeClosed', crest: 'crestHalf' } },

	yawnSmall: { head: { crest: 'crestHalf', dy: -1, beakOpen: true } },
	yawnBig: { head: { crest: 'crestUp', dy: -2, eye: 'eyeClosed', beakOpen: true } },

	stretch: { wing: 'stretched', dy: 1, tailDx: -1, head: { dx: 2, dy: 1, crest: 'crestHalf' } },
	shakeLeft: { dx: -1, wing: 'lifted', tailDx: 1, head: { dx: -1, eye: 'eyeClosed', crest: 'crestUp' } },
	shakeRight: { dx: 1, tailDx: -2, head: { dx: 1, eye: 'eyeClosed', crest: 'crestUp' } },
	crouch: { dy: 2, head: { dy: 1, dx: 1, crest: 'crestHalf' } },
	happy: { dy: -1, wing: 'lifted', head: { crest: 'crestUp', eye: 'eyeHappy', beakOpen: true } },

	// The bird stands next to a box, on the same perch, and bends over its rim.
	eatLook: { dx: 1, head: { direction: 'down', dx: 6, dy: 7 } },
	eatPeck: { dx: 2, tailDx: -1, head: { direction: 'down', dx: 7, dy: 11 } },
	eatChew: { head: { dx: 3, dy: 3, beakOpen: true } },
	drinkDip: { dx: 2, tailDx: -1, head: { direction: 'down', dx: 7, dy: 11, eye: 'eyeClosed' } },
	drinkSwallow: { head: { dx: 1, dy: -2, eye: 'eyeClosed', crest: 'crestHalf' } },

	// The head is turned back and tucked into the feathers.
	sleepIn: { dy: 2, head: { direction: 'back', dx: -3, dy: 4, eye: 'eyeClosed' } },
	sleepOut: { dy: 2, head: { direction: 'back', dx: -3, dy: 5, eye: 'eyeClosed' } },

	flyUp: { flying: 'up' },
	flyMid: { flying: 'mid' },
	flyDown: { flying: 'down' },
} satisfies Record<string, Pose>;

export type PoseName = keyof typeof POSES;
export const POSE_NAMES = Object.keys(POSES) as PoseName[];

function emptyGrid(size: number): Grid {
	return Array.from({ length: size }, () => new Array<string>(size).fill('.'));
}

function blit(target: Grid, source: readonly (string | string[])[], left: number, top: number): void {
	source.forEach((row, y) => {
		for (let x = 0; x < row.length; x++) {
			const targetRow = target[top + y];
			if (row[x] !== '.' && targetRow && left + x >= 0 && left + x < targetRow.length) {
				targetRow[left + x] = row[x];
			}
		}
	});
}

const mirror = (grid: Grid): Grid => grid.map((row) => [...row].reverse());
const turnClockwise = (grid: Grid): Grid => grid.map((_, y) => grid.map((row) => row[y]).reverse());
const upsideDown = (part: PartName): string[] => [...PARTS[part]].reverse();
const shaded = (part: string[]): string[] => part.map((row) => row.replace(/[dw]/g, 'D'));

const HEAD_GRID = 24;

/** The head is drawn on its own square so that it can be turned in any direction. */
function drawHead({ direction = 'forward', eye = 'eyeOpen', crest = 'crestRest', beakOpen = false }: Head): Grid {
	const grid = emptyGrid(HEAD_GRID);
	const crestRows: string[] = PARTS[crest];
	blit(grid, crestRows, crest === 'crestRest' ? 4 : 6, 9 - crestRows.length);
	blit(grid, PARTS[beakOpen ? 'beakOpen' : 'beak'], 17, 11);
	blit(grid, PARTS.head, 6, 7);
	blit(grid, PARTS[eye], 13, 10);
	switch (direction) {
		case 'forward': return grid;
		case 'back': return mirror(grid);
		case 'down': return turnClockwise(grid);
		case 'downBack': return mirror(turnClockwise(grid));
	}
}

function outline(grid: Grid): Grid {
	// Existing outline pixels don't count, otherwise outlined parts would get a double line.
	const filled = (x: number, y: number) => !['.', 'k'].includes(grid[y]?.[x] ?? '.');
	return grid.map((row, y) => row.map((pixel, x) => {
		const onEdge = filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1);
		return pixel === '.' && onEdge ? 'k' : pixel;
	}));
}

/** For parts drawn on top of the bird. The result is one pixel larger on every side. */
function outlinedPart(part: PartName): Grid {
	const rows: string[] = PARTS[part];
	const empty = '.'.repeat(rows[0].length + 2);
	return outline([empty, ...rows.map((row) => `.${row}.`), empty].map((row) => [...row]));
}

function drawFlying(wing: 'up' | 'mid' | 'down', head: Head): Grid {
	const grid = emptyGrid(FRAME_SIZE);
	const wingRows = wing === 'up' ? PARTS.wingUp : wing === 'mid' ? PARTS.wingMid : upsideDown('wingUp');
	const wingTop = { up: 7, mid: 18, down: 22 }[wing];
	blit(grid, shaded(wingRows), 15, wingTop - 1);
	blit(grid, PARTS.flyingBody, 6, 19);
	blit(grid, drawHead(head), 18, 4);
	blit(grid, wingRows, 9, wingTop);
	return outline(grid);
}

export function drawPose(name: PoseName): Grid {
	const pose: Pose = POSES[name];
	const { head = {}, dx = 0, dy = 0, wing = 'folded', tailDx = 0, feet = [0, 0], gripDy = [0, 0], frontFoot = 'down' } = pose;
	if (pose.flying) {
		return drawFlying(pose.flying, { crest: 'crestRest', ...head });
	}

	const grid = emptyGrid(FRAME_SIZE);
	blit(grid, PARTS.tail, 6 + dx + tailDx, 28 + dy);
	blit(grid, PARTS.foot, 18 + feet[0], 31 + gripDy[0]);
	if (frontFoot === 'down') {
		blit(grid, PARTS.foot, 23 + feet[1], 31 + gripDy[1]);
	}
	if (wing === 'stretched') {
		blit(grid, shaded(upsideDown('wingUp')), 7 + dx, 23 + dy);
	}
	blit(grid, PARTS.body, 13 + dx, 18 + dy);
	if (wing === 'stretched') {
		blit(grid, upsideDown('wingUp'), 9 + dx, 21 + dy);
	} else {
		blit(grid, PARTS.wingFolded, (wing === 'lifted' ? 11 : 13) + dx, (wing === 'lifted' ? 19 : 20) + dy);
	}
	if ((head.dy ?? 0) < -2) {
		blit(grid, PARTS.neck, 20 + dx, 14 + dy);
	}
	// A turned head overlaps the body, so it needs its own outline to stay readable.
	const headGrid = drawHead(head);
	blit(grid, head.direction ? outline(headGrid) : headGrid, 15 + dx + (head.dx ?? 0), 1 + dy + (head.dy ?? 0));
	if (frontFoot === 'raised') {
		blit(grid, outlinedPart('footRaised'), 23, 24);
	} else if (frontFoot !== 'down') {
		blit(grid, outlinedPart('legScratching'), 24, 14 + frontFoot);
	}
	return outline(grid);
}
