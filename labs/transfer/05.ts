import assert from 'node:assert/strict';
import {
  Observable, Subject, VirtualTimeScheduler, debounceTime, sample, scan, tap, timestamp,
} from 'rxjs';

type Point<T> = [number, T];

const turns: Point<number>[] = [[1, 40], [3, 30], [7, -20], [14, -90], [17, 10], [25, 0]];
const move = (level: number, delta: number) => Math.max(0, Math.min(100, level + delta));
type StageRule = (wheel: Observable<number>, beat: Observable<void>) => Observable<number>;

function playStage(rule: StageRule, moves = turns) {
  const clock = new VirtualTimeScheduler();
  const wheel = new Subject<number>();
  const beat = new Subject<void>();
  const sent: Point<number>[] = [];
  const lights = rule(wheel, beat).subscribe(level => sent.push([clock.now(), level]));
  for (const [at, delta] of moves) clock.schedule(() => wheel.next(delta), at);
  for (const at of [10, 20, 30, 40]) clock.schedule(() => beat.next(), at);
  clock.schedule(() => {
    wheel.complete();
    beat.complete();
  }, 42);
  clock.flush();
  assert.equal(lights.closed, true);
  return sent;
}

const stageRule: StageRule = (wheel, beat) => wheel.pipe(scan(move, 50), sample(beat));
const frames = playStage(stageRule);
assert.deepEqual(frames, [[10, 80], [20, 10], [30, 10]]);
assert.deepEqual(playStage(stageRule, turns.slice(0, -1)), [[10, 80], [20, 10]]);
const sampledFirst = playStage((wheel, beat) => wheel.pipe(sample(beat), scan(move, 50)));
assert.deepEqual(sampledFirst, [[10, 30], [20, 40], [30, 40]]);
assert.equal(move(50, 40 + 30 - 20), 100);
const levels: Point<number>[] = [[1, 90], [3, 100], [7, 80], [14, 0], [17, 10], [25, 10]];
assert.deepEqual(playStage((slider, beat) => slider.pipe(sample(beat)), levels), frames);
console.log('灯具收到的指令', frames, '先取位移再累计', sampledFirst);

type Mark = '确认' | '截断';
type Phrase = [first: number, last: number, count: number, submitted: number, mark: Mark];
const recording: Point<string>[] = [[2, '低'], [4, '低'], [8, '高'], [16, '高'], [23, '低']];

function listen(
  heard: Observable<string>, clock: VirtualTimeScheduler,
  submit: (phrase: Phrase) => void, keepTail: boolean,
) {
  let times: number[] = [];
  function write(mark: Mark) {
    if (times.length === 0) return;
    submit([times[0], times[times.length - 1], times.length, clock.now(), mark]);
    times = [];
  }
  const ear = heard.pipe(
    timestamp(clock),
    tap(call => times.push(call.timestamp)),
    debounceTime(5, clock),
  ).subscribe(() => write('确认'));
  return () => {
    ear.unsubscribe();
    if (keepTail) write('截断');
  };
}

function playBirds(stopAt: number, keepTail: boolean, notes = recording) {
  const clock = new VirtualTimeScheduler();
  const heard = new Subject<string>();
  const phrases: Phrase[] = [];
  const stop = listen(heard, clock, phrase => phrases.push(phrase), keepTail);
  for (const [at, pitch] of notes) clock.schedule(() => heard.next(pitch), at);
  clock.schedule(stop, stopAt);
  clock.schedule(() => heard.next('高'), stopAt + 1);
  clock.flush();
  return phrases;
}

const firstTwo: Phrase[] = [[2, 8, 3, 13, '确认'], [16, 16, 1, 21, '确认']];
assert.deepEqual(playBirds(32, false), [...firstTwo, [23, 23, 1, 28, '确认']]);
assert.deepEqual(playBirds(26, false), firstTwo);
assert.deepEqual(playBirds(26, true), [...firstTwo, [23, 23, 1, 26, '截断']]);
assert.deepEqual(playBirds(12, false, [[1, '低'], [3, '低']]), [[1, 3, 2, 8, '确认']]);
assert.deepEqual(playBirds(1, true, []), []);
console.log('32 格收纸', playBirds(32, false), '26 格收半句', playBirds(26, true));
