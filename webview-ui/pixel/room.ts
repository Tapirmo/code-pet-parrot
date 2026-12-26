/** Room layout in art pixels. The room is as wide as the panel, so everything is derived from `width`. */
export interface Room {
	width: number;
	ladderX: number;
	low: Perch;
	high: Perch;
	/** Where the bird stands on the low perch to reach into a box. */
	foodX: number;
	waterX: number;
}

export interface Perch {
	/** Top of the wood: where the feet stand. */
	y: number;
	left: number;
	right: number;
	/** Range the bird may stand in without leaving the picture or stepping into a box. */
	minX: number;
	maxX: number;
}

export const ROOM_HEIGHT = 112;
/** Distance between rungs. The perches are a whole number of rungs apart, so the beak always meets one. */
export const RUNG_SPACING = 7;
export const MIN_ROOM_WIDTH = 84;

/** The heap of food from the rim upwards: left edge, width, and where a bright grain lies. */
const FOOD_ROWS = [[4, 12, 6], [5, 10, 11], [6, 8, 7], [8, 4, 9]];
/** How full a box is drawn, from 0 to this. */
export const MAX_BOX_LEVEL = FOOD_ROWS.length;

/** Where a click fills a box, measured from the wall next to it: the box and its content, with some space around them. */
export const BOX_AREA = { y: 84, width: 20, height: 23 };

export function createRoom(width: number): Room {
	const ladderX = Math.round(width * 0.7);
	return {
		width,
		ladderX,
		low: { y: 96, left: 2, right: width - 2, minX: 28, maxX: width - 28 },
		high: { y: 96 - 6 * RUNG_SPACING, left: Math.round(width * 0.4), right: width - 2, minX: Math.round(width * 0.4) + 6, maxX: width - 16 },
		foodX: 25,
		waterX: width - 25,
	};
}

export function drawRoom(context: CanvasRenderingContext2D, room: Room, foodLevel: number, waterLevel: number): void {
	const rect = (color: string, x: number, y: number, width: number, height: number) => {
		context.fillStyle = color;
		context.fillRect(x, y, width, height);
	};

	// The ladder sticks out above the high perch, to give the beak something to hold at the top.
	const ladderTop = room.high.y - 2 * RUNG_SPACING;
	for (const x of [room.ladderX - 6, room.ladderX + 5]) {
		rect('#8e6a4a', x, ladderTop - 3, 2, room.low.y - ladderTop + 3);
	}
	for (let y = ladderTop; y < room.low.y; y += RUNG_SPACING) {
		rect('#c99a6b', room.ladderX - 7, y, 15, 2);
	}

	for (const perch of [room.high, room.low]) {
		const width = perch.right - perch.left;
		rect('#8a5a38', perch.left, perch.y, width, 5);
		rect('#b57d50', perch.left + 1, perch.y, width - 2, 4);
		rect('#d6a273', perch.left + 1, perch.y, width - 2, 1);
		for (let x = perch.left + 9; x < perch.right - 6; x += 17) {
			rect('#8a5a38', x, perch.y + 2, 4, 1);
		}
	}

	// Food box
	FOOD_ROWS.slice(0, foodLevel).forEach(([x, width, grainX], row) => {
		rect('#d9a441', x, room.low.y - 4 - row, width, 1);
		rect('#f2cf7a', grainX, room.low.y - 4 - row, 2, 1);
	});
	drawBox(rect, 3, room.low.y, '#e77f6c', '#f9b3a3', '#b95a4b');
	// Water box
	drawBox(rect, room.width - 17, room.low.y, '#5fb0e0', '#b9e3f6', '#3d83b0');
	// The box is see-through: above the water it is pale.
	const missing = (MAX_BOX_LEVEL - waterLevel) * 2;
	rect('#d6e4ea', room.width - 16, room.low.y - 1, 12, missing);
	rect('#e6f6fd', room.width - 14, room.low.y + Math.min(missing, 7), 4, 1);
}

const Z_SHAPE = ['zzzz', '..z.', '.z..', 'zzzz'];

/** Three letters that rise from the sleeping bird one after the other. `phase` counts animation steps. */
export function drawZzz(context: CanvasRenderingContext2D, color: string, x: number, y: number, phase: number): void {
	context.fillStyle = color;
	for (let letter = 0; letter <= phase % 4 - 1; letter++) {
		Z_SHAPE.forEach((row, rowIndex) => [...row].forEach((pixel, column) => {
			if (pixel === 'z') {
				context.fillRect(x + letter * 5 + column, y - letter * 6 + rowIndex, 1, 1);
			}
		}));
	}
}

function drawBox(
	rect: (color: string, x: number, y: number, width: number, height: number) => void,
	x: number,
	perchY: number,
	color: string,
	rim: string,
	shadow: string,
): void {
	rect(shadow, x, perchY - 2, 14, 11);
	rect(color, x + 1, perchY - 2, 12, 10);
	rect(rim, x - 1, perchY - 3, 16, 2);
}
