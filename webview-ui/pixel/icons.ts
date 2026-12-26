/** Icons for the controls, in the same format as parts.ts: one character is one pixel, '.' is transparent. */
export interface PixelImage {
	rows: string[];
	palette: Record<string, string>;
}

const OUTLINE = '#3b3a4a';

/* Tomato */

const TOMATO_PALETTE: Record<string, string> = {
	k: OUTLINE,
	r: '#ef5b4c', // skin
	R: '#c93f3c', // skin in shadow
	h: '#ffb3a1', // shine
	G: '#5fae57', // leaves and stem
	e: '#26242e', // eye
	w: '#ffffff', // eye highlight
	p: '#ff9d94', // cheek
	m: '#8c2631', // mouth
};

/** `eyes` are the two rows that differ between the faces. */
function drawTomato(eyes: [string, string]): PixelImage {
	return {
		palette: TOMATO_PALETTE,
		rows: [
			'......kGk......',
			'..kkkkkGkkkkk..',
			'.krkGGGGGGGkrk.',
			'krrrkGGGGGkrrrk',
			'krhrrkGkGkrrrrk',
			'khhrrrkrkrrrrrk',
			'krhrrrrrrrrrrRk',
			...eyes,
			'krpprrmrmrrppRk',
			'krrrrrrmrrrrRRk',
			'.krrrrrrrrrRRk.',
			'..kRrrrrrRRRk..',
			'...kkkkkkkkk...',
		],
	};
}

export const TOMATO = {
	awake: drawTomato(['krrwerrrrrwerRk', 'krreerrrrreerRk']),
	asleep: drawTomato(['krrrrrrrrrrrrRk', 'kreeerrrrreeeRk']),
	happy: drawTomato(['krrerrrrrrrerRk', 'krererrrrrereRk']),
};

/* Pictures of the backgrounds, in a wooden frame */

const PICTURE_PALETTE: Record<string, string> = {
	k: '#6b4429', // frame outline
	f: '#d6a273', // frame
	s: '#bfe6f7', // sky
	y: '#ffd75e', // sun, window
	r: '#e7705f', // roof
	w: '#fff3dc', // wall
	d: '#a56a42', // door, trunk
	T: '#4f9a5b', // tree
	G: '#93cf76', // grass
	n: '#eceaf0', // empty picture
	N: '#b9b4c4', // empty picture, crossed out
};

/** `picture` is 10 x 10 pixels. */
function drawPicture(picture: string[]): PixelImage {
	return {
		palette: PICTURE_PALETTE,
		rows: [
			'.kkkkkkkkkkkk.',
			'kffffffffffffk',
			...picture.map((row) => `kf${row}fk`),
			'kffffffffffffk',
			'.kkkkkkkkkkkk.',
		],
	};
}

export const PICTURES = {
	home: drawPicture([
		'ssssssssss',
		'ssssrrssss',
		'sssrrrrsss',
		'ssrrrrrrss',
		'srrrrrrrrs',
		'sswwwwwwss',
		'sswywddwss',
		'sswwwddwss',
		'GGwwwddwGG',
		'GGGGGGGGGG',
	]),
	forest: drawPicture([
		'sssssssyys',
		'sssTTssyys',
		'ssTTTTssss',
		'sTTTTTTsss',
		'ssTTTTssTs',
		'sTTTTTTTTT',
		'TTTTTTTTTT',
		'sssddsssds',
		'GGGddGGGdG',
		'GGGGGGGGGG',
	]),
	none: drawPicture([
		'nnnnnnnnnn',
		'nNnnnnnnNn',
		'nnNnnnnNnn',
		'nnnNnnNnnn',
		'nnnnNNnnnn',
		'nnnnNNnnnn',
		'nnnNnnNnnn',
		'nnNnnnnNnn',
		'nNnnnnnnNn',
		'nnnnnnnnnn',
	]),
};

/* Settings */

export const GEAR: PixelImage = {
	palette: { k: OUTLINE, g: '#b9c0cd', l: '#e3e7ee', d: '#8a92a3' },
	rows: [
		'.....kkk.....',
		'..kkkklkkkk..',
		'.kllklllkggk.',
		'.klllllllggk.',
		'.kkllkkkggkk.',
		'kkllkk.kkggkk',
		'kllgk...kggdk',
		'kkggkk.kkgdkk',
		'.kkggkkkgdkk.',
		'.kggggggdddk.',
		'.kggkgddkddk.',
		'..kkkkdkkkk..',
		'.....kkk.....',
	],
};
