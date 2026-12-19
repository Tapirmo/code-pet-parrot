import * as assert from 'assert';
import { type CoreSettings, PetController } from '../../core/petController';
import { SPEECH } from '../../core/speechTexts';
import { PetStorage } from '../../core/storage';
import { FakeClock, FakeStore, MINUTE, SECOND } from './fakes';

const SETTINGS: CoreSettings = {
	focusMinutes: 25, shortBreakMinutes: 5, longBreakMinutes: 15, longBreakInterval: 4, idleThresholdMinutes: 5,
};

suite('PetController', () => {
	let clock: FakeClock;
	let store: FakeStore;
	let controller: PetController;
	let changes: number;

	const create = () => new PetController({
		clock: clock.now,
		storage: new PetStorage(store),
		settings: SETTINGS,
		onChange: () => changes++,
	});

	setup(() => {
		clock = new FakeClock();
		store = new FakeStore();
		changes = 0;
		controller = create();
	});

	const speech = () => controller.state.speech;

	/** Does what the extension does: calls refresh whenever the controller asks for it. */
	const run = (ms: number, keepBusy = false) => {
		const end = clock.time + ms;
		for (;;) {
			const delay = controller.msUntilRefresh;
			if (delay === null || clock.time + delay > end) {
				break;
			}
			clock.advance(delay);
			if (keepBusy) {
				controller.recordDevelopment();
			}
			controller.refresh();
		}
		clock.advance(end - clock.time);
	};

	test('offers to start once, on the first development', () => {
		assert.strictEqual(speech(), null);
		controller.recordDevelopment();
		assert.strictEqual(speech()?.text, SPEECH.offerStart);
		assert.strictEqual(speech()?.offerStart, true);
		assert.strictEqual(controller.state.timer.status, 'stopped');

		run(2 * MINUTE);
		assert.strictEqual(speech(), null);
		controller.recordDevelopment();
		assert.strictEqual(speech(), null);
	});

	test('does not offer to start while the timer runs', () => {
		controller.timerAction('start');
		controller.recordDevelopment();
		assert.strictEqual(speech(), null);
	});

	test('the offer comes back after a chirp', () => {
		controller.recordDevelopment();
		controller.petClicked();
		assert.strictEqual(speech()?.text, SPEECH.chirp);
		assert.strictEqual(controller.state.pet.name, 'happy');
		run(2 * SECOND);
		assert.strictEqual(speech()?.text, SPEECH.offerStart);
	});

	test('typing does not cause updates of its own', () => {
		controller.recordDevelopment();
		const before = changes;
		for (let i = 0; i < 100; i++) {
			clock.advance(10);
			controller.recordDevelopment();
		}
		assert.strictEqual(changes, before);
	});

	test('a complete round: focus, celebration, break, and waiting for the owner', () => {
		controller.timerAction('start');
		run(25 * MINUTE + SECOND, true);
		assert.strictEqual(controller.state.timer.status, 'shortBreak');
		assert.strictEqual(controller.state.pet.name, 'happy');
		assert.strictEqual(speech()?.text, SPEECH.focusCompleted);
		run(4 * SECOND, true);
		assert.strictEqual(controller.state.pet.name, 'flying');

		run(5 * MINUTE, true);
		assert.strictEqual(controller.state.timer.status, 'stopped');
		assert.strictEqual(speech()?.text, SPEECH.breakCompleted);
		run(30 * MINUTE);
		assert.strictEqual(speech()?.text, SPEECH.breakCompleted);
		controller.timerAction('start');
		assert.strictEqual(speech(), null);
		assert.strictEqual(controller.state.timer.status, 'focus');
	});

	test('refreshes about once a second while running, right after the display changes', () => {
		controller.timerAction('start');
		const before = changes;
		run(MINUTE, true);
		assert.ok(changes - before <= 61, `${changes - before} updates`);
		const { remainingMs } = controller.state.timer;
		assert.ok(remainingMs % 1000 > 900 || remainingMs % 1000 === 0, `${remainingMs}`);
	});

	test('falls asleep after the threshold, needs no more refreshes, and wakes up on activity', () => {
		run(5 * MINUTE - SECOND);
		assert.notStrictEqual(controller.state.pet.name, 'sleeping');
		run(15 * SECOND);
		assert.strictEqual(controller.state.pet.name, 'sleeping');
		assert.strictEqual(controller.msUntilRefresh, null);
		controller.recordDevelopment();
		assert.strictEqual(controller.state.pet.name, 'idle');
	});

	test('food and water fall while focusing, and feeding fills the food', () => {
		controller.timerAction('start');
		run(MINUTE + SECOND, true);
		assert.ok(controller.state.needs.food < 100);
		assert.ok(controller.state.needs.water < 100);
		controller.feed();
		assert.strictEqual(controller.state.needs.food, 100);
		assert.ok(controller.state.needs.water < 100);
		assert.strictEqual(controller.state.pet.name, 'happy');
	});

	test('eating and drinking keep the levels up over a long focus', () => {
		controller.setSettings({ ...SETTINGS, focusMinutes: 600 });
		controller.timerAction('start');
		run(540 * MINUTE, true);
		const { food, water } = controller.state.needs;
		assert.ok(food > 20 && water > 20, `${food} / ${water}`);
	});

	test('settings apply to the running timer at once', () => {
		controller.timerAction('start');
		clock.advance(10 * MINUTE);
		controller.setSettings({ ...SETTINGS, focusMinutes: 30 });
		assert.strictEqual(controller.state.timer.remainingMs, 20 * MINUTE);
	});

	test('fast time turns minutes into seconds', () => {
		controller.setFast(true);
		controller.timerAction('start');
		assert.strictEqual(controller.state.timer.remainingMs, 25 * SECOND);
		run(26 * SECOND, true);
		assert.strictEqual(controller.state.timer.status, 'shortBreak');
	});

	test('a restart continues the pomodoro and keeps the levels', () => {
		controller.timerAction('start');
		run(10 * MINUTE, true);
		controller.petClicked(); // Any change of the bird's state saves the levels.
		const { needs } = controller.state;
		clock.advance(5 * MINUTE);

		controller = create();
		assert.strictEqual(controller.state.timer.status, 'focus');
		assert.ok(Math.abs(controller.state.timer.remainingMs - 10 * MINUTE) < SECOND);
		assert.deepStrictEqual(controller.state.needs, needs);
	});

	test('a restart celebrates a focus that just ended, but not an old one', () => {
		controller.timerAction('start');
		clock.advance(26 * MINUTE);
		controller = create();
		assert.strictEqual(speech()?.text, SPEECH.focusCompleted);
		assert.strictEqual(controller.state.timer.status, 'shortBreak');

		clock.advance(24 * 60 * MINUTE);
		controller = create();
		assert.strictEqual(speech(), null);
		assert.strictEqual(controller.state.timer.status, 'stopped');
	});

	test('only writes the timer when it changed', () => {
		controller.timerAction('start');
		run(10 * MINUTE, true);
		assert.strictEqual(store.writes.filter((key) => key === 'pomodoro').length, 1);
	});

	test('ignores damaged saved data', () => {
		const broken: unknown[] = [
			'text', 5, {}, { run: 3, completedFocuses: 0 }, { run: { phase: 'nap', startedAt: 1, pausedAt: null }, completedFocuses: 0 },
			{ run: { phase: 'focus', startedAt: 'x', pausedAt: null }, completedFocuses: 0 }, { run: null, completedFocuses: null },
		];
		for (const value of broken) {
			store.data.set('pomodoro', value);
			store.data.set('needs', value);
			controller = create();
			assert.strictEqual(controller.state.timer.status, 'stopped');
			assert.deepStrictEqual(controller.state.needs, { food: 100, water: 100 });
		}
	});
});
