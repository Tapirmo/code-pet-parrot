/**
 * Pixel art building blocks. One character is one pixel, '.' is transparent, and every part faces right.
 * Parts have no outline: poses.ts adds it around the finished bird.
 */
export const PALETTE: Record<string, string> = {
	k: '#3b3a4a', // outline
	g: '#a3aab8', // body
	l: '#c6ccd6', // belly
	d: '#7a8293', // wing and tail
	D: '#5f6678', // wing in shadow
	w: '#ffffff', // wing patch, eye highlight
	y: '#ffe27a', // face
	Y: '#f7c83f', // crest
	o: '#f5813f', // cheek
	e: '#26242e', // eye
	b: '#b3abb8', // beak
	B: '#8a8291', // beak in shadow
	m: '#c24d5a', // inside of the mouth
	p: '#e0a090', // feet
	P: '#b87768', // feet in shadow
};

export const PARTS = {
	head: [
		'...yyyyy...',
		'.yyyyyyyyy.',
		'.yyyyyyyyyy',
		'yyyyyyyyyyy',
		'yyyyyyyyyyy',
		'yyyyyyyyyyy',
		'gyyyyyyyyyy',
		'gyyooyyyyyy',
		'gyooooyyyyy',
		'ggyooyyyyy.',
		'.ggyyyyyy..',
		'..gggyyy...',
	],
	neck: ['.ggggll', '.ggggll', 'gggggll', 'gggggll', 'gggggll'],
	eyeOpen: ['ee', 'we', 'ee'],
	eyeClosed: ['...', 'eee', '...'],
	eyeHappy: ['.e.', 'e.e', '...'],
	beak: ['bb.', 'bbb', 'bbb', 'Bb.', '.b.'],
	beakOpen: ['bbb.', 'bbbb', 'mm.b', 'mm..', 'mm..', 'BB..'],
	crestRest: ['YY......', '.YYY....', '..YYYyy.', '...YYyyy'],
	crestHalf: ['Y.......', 'YY.Y....', '.YYYY...', '.YYYYyy.', '..YYyyyy'],
	crestUp: ['..Y.....', '..YY.Y..', 'Y.YY.YY.', 'YY.YYYY.', '.YYYYYy.', '..YYyyyy', '..yyyyyy'],
	body: [
		'......ggggggg...',
		'.....gggggggggl.',
		'....ggggggggggll',
		'...gggggggggglll',
		'..ggggggggggglll',
		'..ggggggggggglll',
		'.gggggggggggglll',
		'.gggggggggggllll',
		'.gggggggggggllll',
		'ggggggggggglllll',
		'gggggggggggllll.',
		'ggggggggggllll..',
		'.ggggggggllll...',
		'..gggggglll.....',
	],
	wingFolded: [
		'.....dddd.',
		'...ddddddw',
		'..dddddwww',
		'..ddddwwww',
		'.ddddwwww.',
		'.dddDwww..',
		'ddddDww...',
		'dddDd.....',
		'ddDd......',
		'dDd.......',
		'dd........',
	],
	wingUp: [
		'..ddd.........',
		'.ddddd........',
		'ddddddd.......',
		'.Dddddddd.....',
		'.ddddddddd....',
		'..Ddddddddd...',
		'..dddddddwwd..',
		'...Ddddwwwwd..',
		'...ddddwwwwdd.',
		'....Dddwwwddd.',
		'....dddwwwdddd',
		'.....Dddddddd',
		'.....dddddddd',
		'......dddddd.',
		'.......dddd..',
	],
	wingMid: [
		'......ddddddd..',
		'..dddddwwwwddd.',
		'dddddwwwwwwdddd',
		'.DdddDdddddddd.',
		'...DddDdddd....',
	],
	tail: [
		'......ddd',
		'.....dddd',
		'.....ddd.',
		'....dddd.',
		'...Dddd..',
		'...ddd...',
		'..Dddd...',
		'..ddd....',
		'.Ddd.....',
		'.dd......',
		'.d.......',
	],
	foot: ['.p.', '.p.', 'ppp', 'P.P'],
	legScratching: [
		'p.p',
		'ppp',
		'.p.',
		'.p.',
		'.p.',
		'.p.',
		'.P.',
		'.P.',
		'ggl',
		'ggl',
	],
	footRaised: ['..p.p', '..ppp', '.pp..', 'pp...'],
	flyingBody: [
		'............ggggggg....',
		'.......ggggggggggggg...',
		'Dddddddggggggggggggggl.',
		'.Ddddddddgggggggggggll.',
		'...DDddd.gggggggggllll.',
		'...........lllllllll...',
	],
} satisfies Record<string, string[]>;

export type PartName = keyof typeof PARTS;
