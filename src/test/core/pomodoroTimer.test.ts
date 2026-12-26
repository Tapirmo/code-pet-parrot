import * as assert from 'assert';
import { type PomodoroConfig, PomodoroTimer } from '../../core/pomodoroTimer';
import { FakeClock, MINUTE, SECOND } from './fakes';

const CONFIG: PomodoroConfig = { focusMs: 25 * MINUTE, shortBreakMs: 5 * MINUTE, longBreakMs: 15 * MINUTE, longBreakInterval: 4 };

suite('PomodoroTimer', () => {
	let clock: FakeClock;
	let timer: PomodoroTimer;

	setup(() => {
		clock = new FakeClock();
		timer = new PomodoroTimer(clock.now, CONFIG);
	});

	test('is stopped at first and shows the focus length', () => {
		assert.deepStrictEqual(timer.state, { status: 'stopped', phase: 'focus', remainingMs: 25 * MINUTE, durationMs: 25 * MINUTE });
		clock.advance(MINUTE);
		assert.deepStrictEqual(timer.advance(), []);
		assert.strictEqual(timer.state.remainingMs, 25 * MINUTE);
	});

	test('pausing keeps the remaining time, however often and long', () => {
		timer.start();
		clock.advance(10 * MINUTE);
		timer.togglePause();
		clock.advance(3 * 60 * MINUTE);
		assert.deepStrictEqual(timer.advance(), []);
		assert.deepStrictEqual(timer.state, { status: 'paused', phase: 'focus', remainingMs: 15 * MINUTE, durationMs: 25 * MINUTE });

		timer.togglePause();
		clock.advance(5 * MINUTE);
		timer.togglePause();
		clock.advance(MINUTE);
		timer.start();
		assert.deepStrictEqual(timer.state, { status: 'focus', phase: 'focus', remainingMs: 10 * MINUTE, durationMs: 25 * MINUTE });
	});

	test('starting again while running changes nothing', () => {
		timer.start();
		clock.advance(MINUTE);
		timer.start();
		assert.strictEqual(timer.state.remainingMs, 24 * MINUTE);
	});

	test('a break starts by itself, the next focus does not', () => {
		timer.start();
		clock.advance(25 * MINUTE - 1);
		assert.deepStrictEqual(timer.advance(), []);
		clock.advance(1);
		assert.deepStrictEqual(timer.advance(), ['focusCompleted']);
		assert.deepStrictEqual(timer.state, { status: 'shortBreak', phase: 'shortBreak', remainingMs: 5 * MINUTE, durationMs: 5 * MINUTE });
		clock.advance(5 * MINUTE);
		assert.deepStrictEqual(timer.advance(), ['breakCompleted']);
		assert.strictEqual(timer.state.status, 'stopped');
	});

	test('computer sleep: the break counts from the moment the focus ended', () => {
		timer.start();
		clock.advance(27 * MINUTE);
		assert.deepStrictEqual(timer.advance(), ['focusCompleted']);
		assert.strictEqual(timer.state.remainingMs, 3 * MINUTE);
	});

	test('computer sleep: a long sleep also ends the break, but never starts a focus', () => {
		timer.start();
		clock.advance(8 * 60 * MINUTE);
		assert.deepStrictEqual(timer.advance(), ['focusCompleted', 'breakCompleted']);
		assert.strictEqual(timer.state.status, 'stopped');
	});

	test('every fourth break is long, and a reset starts counting again', () => {
		const nextBreak = () => {
			timer.start();
			clock.advance(25 * MINUTE);
			timer.advance();
			const { phase } = timer.state;
			clock.advance(15 * MINUTE);
			timer.advance();
			return phase;
		};
		const round = ['shortBreak', 'shortBreak', 'shortBreak', 'longBreak'];
		assert.deepStrictEqual(Array.from({ length: 8 }, nextBreak), [...round, ...round]);

		nextBreak();
		timer.reset();
		assert.deepStrictEqual(Array.from({ length: 4 }, nextBreak), round);
	});

	test('skipping a break starts the next focus; during a focus it does nothing', () => {
		timer.start();
		clock.advance(MINUTE);
		timer.skipBreak();
		assert.strictEqual(timer.state.remainingMs, 24 * MINUTE);
		clock.advance(24 * MINUTE);
		timer.advance();
		timer.skipBreak();
		assert.deepStrictEqual(timer.state, { status: 'focus', phase: 'focus', remainingMs: 25 * MINUTE, durationMs: 25 * MINUTE });
	});

	test('a new length applies to the running phase', () => {
		timer.start();
		clock.advance(10 * MINUTE);
		timer.setConfig({ ...CONFIG, focusMs: 50 * MINUTE });
		assert.strictEqual(timer.state.remainingMs, 40 * MINUTE);

		// Already longer than the new length: the focus ends now and the whole break is still ahead.
		timer.setConfig({ ...CONFIG, focusMs: MINUTE });
		assert.deepStrictEqual(timer.advance(), ['focusCompleted']);
		assert.deepStrictEqual(timer.state, { status: 'shortBreak', phase: 'shortBreak', remainingMs: 5 * MINUTE, durationMs: 5 * MINUTE });
	});

	test('a snapshot restores a running and a paused timer', () => {
		timer.start();
		clock.advance(5 * MINUTE);
		const running = timer.snapshot;
		timer.togglePause();
		const paused = timer.snapshot;
		clock.advance(10 * MINUTE);
		assert.strictEqual(new PomodoroTimer(clock.now, CONFIG, running).state.remainingMs, 10 * MINUTE);
		assert.deepStrictEqual(
			new PomodoroTimer(clock.now, CONFIG, paused).state,
			{ status: 'paused', phase: 'focus', remainingMs: 20 * MINUTE, durationMs: 25 * MINUTE },
		);
	});

	test('never shows more than the full length when the system clock is set back', () => {
		timer.start();
		clock.advance(-60 * SECOND);
		assert.strictEqual(timer.state.remainingMs, 25 * MINUTE);
	});
});
