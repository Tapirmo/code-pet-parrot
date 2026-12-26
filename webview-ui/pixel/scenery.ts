import type { Background } from '../../src/shared/messages';
import { type Room, ROOM_HEIGHT } from './room';

/** Colours stay pale by day and dim by night, so that the bird and the perches always stand out. */
const HOME = {
	day: {
		wall: '#f7eee0', stripe: '#f3e8d6', skirting: '#fffaf1', floor: '#ead7bb', floorLine: '#dcc5a4',
		frame: '#fffdf8', frameShade: '#dccdb6', sky: '#d3eaf5', skyDetail: '#ffffff', hill: '#cfe3c3',
		curtain: '#f3cfc6', curtainShade: '#e8bcb1', leaf: '#a9cda0', leafShade: '#8fb98a', pot: '#e6b39a',
		picture: '#f6dfa8', heart: '#eba79b',
	},
	night: {
		wall: '#34333f', stripe: '#383744', skirting: '#454352', floor: '#463e45', floorLine: '#3b343b',
		frame: '#5d5a6d', frameShade: '#4a4858', sky: '#1f2740', skyDetail: '#e9e3bd', hill: '#26344a',
		curtain: '#5b4756', curtainShade: '#4e3c4a', leaf: '#4a6353', leafShade: '#3e5447', pot: '#6e5450',
		picture: '#57506a', heart: '#86606a',
	},
};

const FOREST = {
	day: {
		sky: '#eaf4e6', light: '#f4faec', farTree: '#dbead6', nearTree: '#cbdfc6', canopy: '#c2dcb9', canopyLight: '#d0e6c6',
		bush: '#bcd8b1', ground: '#cfe0b8', grass: '#b3cf9f', detail: '#f4c9c0',
	},
	night: {
		sky: '#202b30', light: '#26343a', farTree: '#263539', nearTree: '#2c3e40', canopy: '#2d433f', canopyLight: '#344d47',
		bush: '#304840', ground: '#2d3f38', grass: '#3b5548', detail: '#d9dc8c',
	},
};

type Rect = (color: string, x: number, y: number, width: number, height: number) => void;

export function drawScenery(context: CanvasRenderingContext2D, room: Room, background: Background, night: boolean): void {
	const rect: Rect = (color, x, y, width, height) => {
		context.fillStyle = color;
		context.fillRect(x, y, width, height);
	};
	const time = night ? 'night' : 'day';
	switch (background) {
		case 'home': return drawHome(rect, room, HOME[time], night);
		case 'forest': return drawForest(rect, room, FOREST[time], night);
		case 'none': return;
	}
}

/** A filled circle made of whole pixels. */
function disc(rect: Rect, color: string, centerX: number, centerY: number, radius: number): void {
	for (let dy = -radius; dy <= radius; dy++) {
		const half = Math.round(Math.sqrt(radius * radius - dy * dy));
		rect(color, centerX - half, centerY + dy, half * 2 + 1, 1);
	}
}

function drawHome(rect: Rect, room: Room, colors: typeof HOME.day, night: boolean): void {
	const { width } = room;
	const floorY = 103;

	rect(colors.wall, 0, 0, width, floorY);
	for (let x = 4; x < width; x += 12) {
		rect(colors.stripe, x, 0, 5, floorY);
	}
	rect(colors.skirting, 0, floorY - 5, width, 5);
	rect(colors.floor, 0, floorY, width, ROOM_HEIGHT - floorY);
	rect(colors.floorLine, 0, floorY, width, 1);
	for (let x = 10; x < width; x += 26) {
		rect(colors.floorLine, x, floorY + 1, 1, 4);
		rect(colors.floorLine, x + 13, floorY + 5, 1, 4);
	}
	rect(colors.floorLine, 0, floorY + 5, width, 1);

	drawWindow(rect, Math.min(50, Math.max(26, Math.round(width * 0.28))), colors, night);

	// Hanging plant
	const plantX = Math.round(width * 0.5);
	rect(colors.frameShade, plantX, 0, 1, 12);
	rect(colors.leafShade, plantX - 6, 12, 3, 12);
	rect(colors.leaf, plantX + 4, 12, 3, 15);
	disc(rect, colors.leaf, plantX, 12, 5);
	disc(rect, colors.leafShade, plantX + 2, 13, 2);
	rect(colors.pot, plantX - 4, 15, 9, 5);
	rect(colors.pot, plantX - 3, 20, 7, 1);

	// Framed picture of a heart, hung low enough to stay clear of the background button
	const pictureX = Math.round(width * 0.86) - 7;
	rect(colors.frameShade, pictureX, 22, 16, 15);
	rect(colors.frame, pictureX, 21, 16, 15);
	rect(colors.picture, pictureX + 2, 23, 12, 11);
	rect(colors.heart, pictureX + 5, 26, 2, 1);
	rect(colors.heart, pictureX + 9, 26, 2, 1);
	rect(colors.heart, pictureX + 4, 27, 8, 2);
	rect(colors.heart, pictureX + 5, 29, 6, 1);
	rect(colors.heart, pictureX + 6, 30, 4, 1);
	rect(colors.heart, pictureX + 7, 31, 2, 1);
}

function drawWindow(rect: Rect, width: number, colors: typeof HOME.day, night: boolean): void {
	const left = 6;
	const top = 14;
	const height = 40;
	rect(colors.frameShade, left - 2, top - 1, width + 4, height + 4);
	rect(colors.frame, left - 2, top - 2, width + 4, height + 4);
	rect(colors.sky, left, top, width, height);
	rect(colors.hill, left, top + height - 8, width, 8);
	rect(colors.hill, left + Math.round(width * 0.4), top + height - 11, Math.round(width * 0.4), 3);

	const middle = left + Math.floor(width / 2);
	if (night) {
		disc(rect, colors.skyDetail, middle + 5, top + 9, 3);
		disc(rect, colors.sky, middle + 7, top + 8, 2);
		rect(colors.skyDetail, middle - 4, top + 7, 1, 1);
		rect(colors.skyDetail, middle - 6, top + 15, 1, 1);
		rect(colors.skyDetail, middle + 4, top + 25, 1, 1);
	} else {
		rect(colors.skyDetail, middle + 2, top + 9, 7, 2);
		rect(colors.skyDetail, middle + 4, top + 8, 3, 1);
		rect(colors.skyDetail, middle - 7, top + 24, 5, 2);
	}
	rect(colors.frame, middle, top, 1, height);
	rect(colors.frame, left, top + 19, width, 1);

	// Curtains, tied back lower down
	for (const [edge, direction] of [[left - 3, 1], [left + width + 2, -1]]) {
		for (let y = 0; y < height + 3; y++) {
			const reach = y < 24 ? 8 - Math.floor(y / 6) : 5 + Math.floor((y - 24) / 9);
			const start = direction === 1 ? edge : edge - reach + 1;
			rect(colors.curtain, start, top - 2 + y, reach, 1);
			rect(colors.curtainShade, edge + direction * 2, top - 2 + y, 1, 1);
		}
	}
	rect(colors.frameShade, left - 5, top - 4, width + 10, 2);
}

function drawForest(rect: Rect, room: Room, colors: typeof FOREST.day, night: boolean): void {
	const { width } = room;
	const groundY = 100;
	rect(colors.sky, 0, 0, width, groundY);

	// Slanted light between the trees
	for (let x = 18; x < width + 40; x += 58) {
		for (let y = 0; y < groundY; y += 2) {
			rect(colors.light, x - Math.floor(y / 4), y, 12, 2);
		}
	}

	for (let x = 8, i = 0; x < width; x += 19, i++) {
		rect(colors.farTree, x, 0, 4 + (i % 2) * 2, groundY);
	}
	for (let x = -3, i = 0; x < width; x += 47, i++) {
		const trunk = 8 + (i % 2) * 2;
		rect(colors.nearTree, x, 0, trunk, groundY);
		rect(colors.nearTree, x - 2, groundY - 5, trunk + 4, 5);
		rect(colors.nearTree, x + trunk, 34 + (i % 3) * 7, 7, 2);
		rect(colors.nearTree, x + trunk + 5, 31 + (i % 3) * 7, 2, 3);
	}

	// Leaves above, bushes below
	for (let x = 0, i = 0; x < width + 10; x += 11, i++) {
		disc(rect, colors.canopy, x, 4 + ((i * 5) % 7), 9);
	}
	for (let x = 5, i = 0; x < width + 10; x += 15, i++) {
		disc(rect, colors.canopyLight, x, 1 + ((i * 3) % 5), 5);
	}
	for (let x = 2, i = 0; x < width + 10; x += 14, i++) {
		disc(rect, colors.bush, x, groundY, 6 + ((i * 3) % 5));
	}

	rect(colors.ground, 0, groundY, width, ROOM_HEIGHT - groundY);
	for (let x = 3, i = 0; x < width; x += 9, i++) {
		const y = groundY + 3 + ((i * 4) % 7);
		rect(colors.grass, x, y, 1, 2);
		rect(colors.grass, x + 2, y - 1, 1, 3);
	}

	// Small flowers by day, fireflies by night
	for (let x = 13, i = 0; x < width; x += 31, i++) {
		rect(colors.detail, x, night ? 30 + ((i * 23) % 50) : groundY + 7, night ? 1 : 2, night ? 1 : 2);
	}
}
