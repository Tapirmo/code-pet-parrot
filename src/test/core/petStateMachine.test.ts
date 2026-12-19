import * as assert from 'assert';
import { type PetContext, PetStateMachine } from '../../core/petStateMachine';
import { FakeClock, MINUTE, SECOND } from './fakes';

const FULL = { food: 100, water: 100 };
const FOCUSING: PetContext = { focusing: true, ownerIdle: false, needs: FULL };
const RELAXING: PetContext = { focusing: false, ownerIdle: false, needs: FULL };

suite('PetStateMachine', () => {
	let clock: FakeClock;
	let pet: PetStateMachine;

	setup(() => {
		clock = new FakeClock();
		pet = new PetStateMachine(clock.now, MINUTE);
	});

	/** Runs for a while, updating every second, and returns the states in order. */
	const run = (ms: number, context: PetContext) => {
		const names: string[] = [];
		for (let passed = 0; passed < ms; passed += SECOND) {
			clock.advance(SECOND);
			pet.update(context);
			if (names.at(-1) !== pet.state.name) {
				names.push(pet.state.name);
			}
		}
		return names;
	};

	test('eats, drinks and preens while focusing', () => {
		const names = run(10 * 60 * MINUTE, FOCUSING);
		assert.deepStrictEqual(new Set(names), new Set(['idle', 'eating', 'drinking', 'preening']));
	});

	test('only preens without a focus', () => {
		const names = run(5 * 60 * MINUTE, RELAXING);
		assert.deepStrictEqual(new Set(names), new Set(['idle', 'preening']));
	});

	test('prefers the emptier box', () => {
		const names = run(20 * 60 * MINUTE, { ...FOCUSING, needs: { food: 100, water: 0 } });
		const count = (name: string) => names.filter((n) => n === name).length;
		assert.ok(count('drinking') > count('eating') * 3, `${count('drinking')} / ${count('eating')}`);
	});

	test('celebrates with joy first and a flight after', () => {
		pet.celebrate();
		assert.strictEqual(pet.state.name, 'happy');
		assert.deepStrictEqual(run(15 * SECOND, RELAXING), ['happy', 'flying', 'idle']);
	});

	test('a click cheers the bird up every time, but does not cut a celebration short', () => {
		pet.cheer();
		const { id } = pet.state;
		pet.cheer();
		assert.notStrictEqual(pet.state.id, id);

		pet.celebrate();
		pet.cheer();
		assert.deepStrictEqual(run(5 * SECOND, RELAXING), ['happy', 'flying']);
		pet.cheer();
		assert.strictEqual(pet.state.name, 'flying');
	});

	test('sleeps while the owner is away, except to celebrate', () => {
		const away = { ...FOCUSING, ownerIdle: true };
		assert.deepStrictEqual(run(60 * MINUTE, away), ['sleeping']);
		assert.strictEqual(pet.nextChangeAt, null);
		pet.celebrate();
		assert.deepStrictEqual(run(20 * SECOND, away), ['happy', 'flying', 'sleeping']);
		assert.deepStrictEqual(run(SECOND, FOCUSING), ['idle']);
	});
});
