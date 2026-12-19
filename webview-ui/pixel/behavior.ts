import type { PoseName } from './poses';
import { type Perch, type Room, RUNG_SPACING } from './room';

type PerchName = 'low' | 'high';

/** One animation step: changes the bird, then yields how many milliseconds to hold it. */
type Action = Generator<number, void>;

const FLAP: PoseName[] = ['flyUp', 'flyMid', 'flyDown', 'flyMid'];
/** The bird stands this far left of the ladder's middle, which puts its beak and feet on the rungs. */
const CLIMB_OFFSET = 7;

/**
 * Climbing one rung the way parrots do: bite the rung, then pull the body up to the beak.
 * `risen` is how far the feet have moved. Climbing down plays the same steps backwards.
 */
const CLIMB_CYCLE: { pose: PoseName; risen: number; ms: number }[] = [
	{ pose: 'climbReach', risen: 0, ms: 240 },
	{ pose: 'climbBite', risen: 0, ms: 200 },
	{ pose: 'climbPullA', risen: 2, ms: 130 },
	{ pose: 'climbPullB', risen: 4, ms: 130 },
	{ pose: 'climbPullC', risen: RUNG_SPACING, ms: 180 },
];

const REST_MIN_MS = 500;
const REST_MAX_MS = 2200;

/** Decides what the bird does from moment to moment. It knows nothing about the DOM. */
export class BirdBehavior {
	x: number;
	y: number;
	facing: 1 | -1 = 1;
	pose: PoseName = 'stand';

	private perch: PerchName = 'low';
	private airborne = false;
	private climbing = false;
	private greetAfterMoving = false;
	private lastChoice = -1;
	private action: Action;

	constructor(
		private room: Room,
		/** Leaves out travelling, hopping and shaking. */
		private reduceMotion: boolean,
		private readonly random: () => number = Math.random,
	) {
		this.x = Math.round((room.low.minX + room.low.maxX) / 2);
		this.y = room.low.y;
		this.action = this.rest();
	}

	/** Moves on to the next animation step and returns how long to show it, in milliseconds. */
	step(): number {
		for (;;) {
			const result = this.action.next();
			if (!result.done) {
				return result.value;
			}
			this.action = this.chooseNext();
		}
	}

	setRoom(room: Room): void {
		this.room = room;
		// Any journey was planned for the old room, so settle on the perch instead.
		this.settle();
	}

	setReduceMotion(reduceMotion: boolean): void {
		this.reduceMotion = reduceMotion;
		this.settle();
	}

	/** The owner clicked the bird. */
	greet(): void {
		if (this.airborne || this.climbing) {
			this.greetAfterMoving = true;
		} else {
			this.action = this.celebrate();
		}
	}

	private get currentPerch(): Perch {
		return this.room[this.perch];
	}

	private settle(): void {
		this.airborne = false;
		this.climbing = false;
		const { minX, maxX, y } = this.currentPerch;
		this.x = Math.min(maxX, Math.max(minX, this.x));
		this.y = y;
		this.action = this.rest();
	}

	private chooseNext(): Action {
		if (this.greetAfterMoving) {
			this.greetAfterMoving = false;
			return this.celebrate();
		}
		const calm: [number, () => Action][] = [
			[3, () => this.lookAround()],
			[4, () => this.preen()],
			[3, () => this.biteFoot()],
			[3, () => this.scratch()],
			[2, () => this.yawn()],
			[2, () => this.stretch()],
		];
		const lively: [number, () => Action][] = [
			[2, () => this.shake()],
			[5, () => this.wander()],
			[3, () => this.climb()],
			[3, () => this.fly()],
		];
		const choices = this.reduceMotion ? calm : [...calm, ...lively];

		// Never do the same thing twice in a row.
		const weights = choices.map(([weight], index) => (index === this.lastChoice ? 0 : weight));
		let roll = this.random() * weights.reduce((sum, weight) => sum + weight, 0);
		let index = weights.findIndex((weight) => (roll -= weight) < 0);
		if (index < 0) {
			index = 0;
		}
		this.lastChoice = index;
		return this.thenRest(choices[index][1]());
	}

	private between(min: number, max: number): number {
		return min + this.random() * (max - min);
	}

	private times(min: number, max: number): number {
		return Math.floor(this.between(min, max + 1));
	}

	private *show(pose: PoseName, ms: number): Action {
		this.pose = pose;
		yield ms;
	}

	private *alternate(first: PoseName, second: PoseName, repeats: number, ms: number): Action {
		for (let i = 0; i < repeats; i++) {
			yield* this.show(first, ms);
			yield* this.show(second, ms * this.between(0.8, 1.3));
		}
	}

	private *thenRest(action: Action): Action {
		yield* action;
		yield* this.rest();
	}

	private *rest(): Action {
		let remaining = this.between(REST_MIN_MS, REST_MAX_MS);
		while (remaining > 0) {
			yield* this.show('stand', 600);
			yield* this.show(this.reduceMotion ? 'stand' : 'breathe', 500);
			if (this.random() < 0.4) {
				yield* this.show('blink', 130);
			}
			remaining -= 1100;
		}
	}

	private *lookAround(): Action {
		yield* this.show('lookBack', this.between(500, 1100));
		yield* this.show('stand', 250);
		yield* this.show(this.random() < 0.5 ? 'lookDown' : 'alert', this.between(500, 1000));
		if (this.random() < 0.5) {
			this.facing = this.facing === 1 ? -1 : 1;
		}
	}

	private *preen(): Action {
		const spots: [PoseName, PoseName][] = [
			['preenWingA', 'preenWingB'],
			['preenBackA', 'preenBackB'],
			['preenChestA', 'preenChestB'],
		];
		let spot = this.times(0, 2);
		for (let i = this.times(1, 3); i > 0; i--) {
			yield* this.alternate(...spots[spot], this.times(3, 7), 170);
			yield* this.show('stand', 350);
			spot = (spot + 1) % spots.length;
		}
	}

	private *biteFoot(): Action {
		yield* this.show('lookDown', 350);
		yield* this.alternate('biteFootA', 'biteFootB', this.times(5, 10), 160);
		yield* this.show('lookDown', 250);
	}

	private *scratch(): Action {
		yield* this.show('scratchLift', 220);
		for (let i = this.times(1, 2); i > 0; i--) {
			yield* this.alternate('scratchA', 'scratchB', this.times(6, 10), 80);
			yield* this.show('scratchA', 350);
		}
		yield* this.show('scratchLift', 180);
	}

	private *yawn(): Action {
		yield* this.show('yawnSmall', 260);
		yield* this.show('yawnBig', this.between(900, 1400));
		yield* this.show('yawnSmall', 220);
		yield* this.show('blink', 400);
	}

	private *stretch(): Action {
		yield* this.show('crouch', 250);
		yield* this.show('stretch', this.between(900, 1500));
		yield* this.show('crouch', 200);
	}

	private *shake(): Action {
		yield* this.alternate('shakeLeft', 'shakeRight', this.times(4, 6), 65);
		yield* this.show('alert', 400);
	}

	private *wander(): Action {
		const { minX, maxX } = this.currentPerch;
		for (let i = this.times(1, 2); i > 0; i--) {
			yield* this.walkTo(this.between(minX, maxX));
			yield* this.show('stand', this.between(200, 700));
		}
	}

	private *walkTo(target: number): Action {
		const goal = Math.round(target);
		for (let step = 0; this.x !== goal; step++) {
			this.facing = goal > this.x ? 1 : -1;
			this.x += this.facing * Math.min(2, Math.abs(goal - this.x));
			yield* this.show(step % 2 === 0 ? 'walkA' : 'walkB', 110);
		}
	}

	private *climb(): Action {
		const destination: PerchName = this.perch === 'low' ? 'high' : 'low';
		yield* this.walkTo(this.room.ladderX - CLIMB_OFFSET);
		this.facing = 1;
		yield* this.show(destination === 'high' ? 'alert' : 'lookDown', 450);

		this.climbing = true;
		const goalY = this.room[destination].y;
		const goingUp = goalY < this.y;
		const cycle = goingUp ? CLIMB_CYCLE : [...CLIMB_CYCLE].reverse();
		while (this.y !== goalY) {
			const lowerRungY = goingUp ? this.y : this.y + RUNG_SPACING;
			for (const { pose, risen, ms } of cycle) {
				this.y = lowerRungY - risen;
				yield* this.show(pose, ms * this.between(0.9, 1.2));
			}
		}
		this.perch = destination;
		this.climbing = false;
	}

	private *fly(): Action {
		yield* this.show('alert', 300);
		yield* this.show('crouch', 180);
		this.airborne = true;

		const { width } = this.room;
		for (let i = this.times(2, 4); i > 0; i--) {
			const farSide = this.x < width / 2 ? this.between(width * 0.65, width - 24) : this.between(24, width * 0.35);
			yield* this.glideTo(farSide, this.between(44, 84));
		}
		const destination: PerchName = this.random() < 0.5 ? 'low' : 'high';
		const perch = this.room[destination];
		yield* this.glideTo(this.between(perch.minX, perch.maxX), perch.y);

		this.perch = destination;
		this.x = Math.round(this.x);
		this.y = perch.y;
		this.airborne = false;
		yield* this.show('crouch', 160);
	}

	private *glideTo(targetX: number, targetY: number): Action {
		const startX = this.x;
		const startY = this.y;
		const distance = Math.hypot(targetX - startX, targetY - startY);
		const steps = Math.max(6, Math.round(distance / 3.5));
		if (Math.abs(targetX - startX) > 2) {
			this.facing = targetX > startX ? 1 : -1;
		}
		for (let step = 1; step <= steps; step++) {
			const progress = step / steps;
			const eased = progress * progress * (3 - 2 * progress);
			const arc = Math.sin(progress * Math.PI) * Math.min(8, distance / 6);
			this.x = startX + (targetX - startX) * eased;
			this.y = startY + (targetY - startY) * eased - arc;
			yield* this.show(FLAP[step % FLAP.length], 55);
		}
	}

	private *celebrate(): Action {
		const { y } = this.currentPerch;
		this.y = y;
		if (this.reduceMotion) {
			yield* this.show('happy', 1200);
			return;
		}
		for (let hop = 0; hop < 3; hop++) {
			yield* this.show('crouch', 80);
			for (const height of [3, 5, 5, 3]) {
				this.y = y - height;
				yield* this.show('happy', 50);
			}
			this.y = y;
		}
		yield* this.show('happy', 500);
	}
}
