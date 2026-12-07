import assert from 'node:assert/strict';
import { getEventListeners } from 'node:events';
import {
  EMPTY, Subject, VirtualTimeScheduler, audit, auditTime, concat, debounce, debounceTime, defer,
  delay, delayWhen, distinctUntilChanged, filter, finalize, fromEvent, ignoreElements, interval,
  map, of, sample, sampleTime, take, takeUntil, tap, throttle, throttleTime, timeInterval,
  timer, timestamp,
} from 'rxjs';
import type { Observable, ThrottleConfig, TimeInterval, Timestamp, TimestampProvider } from 'rxjs';

type Point<T> = [number, T];
function trace<T>(label: string, build: (clock: VirtualTimeScheduler) => Observable<T>, expected: Point<T>[]) {
  const clock = new VirtualTimeScheduler();
  const log: Point<T>[] = [];
  const sub = build(clock).subscribe(value => log.push([clock.now(), value]));
  clock.flush();
  assert.equal(sub.closed, true, label);
  assert.deepEqual(log, expected, label);
  console.log(label, '→ [毫秒, 值]', log);
}

function inputs<T>(clock: VirtualTimeScheduler, points: Point<T>[], end: number) {
  const target = new EventTarget();
  for (const [at, value] of points) {
    clock.schedule(() => target.dispatchEvent(new CustomEvent('input', { detail: value })), at);
  }
  return fromEvent<CustomEvent<T>>(target, 'input').pipe(
    map(event => event.detail), takeUntil(timer(end, clock)),
  );
}
const keys = (s: VirtualTimeScheduler) => inputs(s, [[0, 'A'], [80, 'B'], [190, 'C']], 460);
const quiet: Point<string>[] = [[340, 'C']];
const head: Point<string>[] = [[0, 'A'], [190, 'C']];
const tail: Point<string>[] = [[150, 'B'], [340, 'C']];
const ticks: Point<string>[] = [[150, 'B'], [300, 'C']];
trace('停手搜索', s => keys(s).pipe(debounceTime(150, s)), quiet);
trace('每次重设释放信号', s => keys(s).pipe(debounce(() => timer(150, s))), quiet);
trace('首次点击立即刷新', s => keys(s).pipe(throttleTime(150, s)), head);
trace('首条打开禁止窗口', s => keys(s).pipe(throttle(() => timer(150, s))), head);
trace('窗口到期绘制最新值', s => keys(s).pipe(auditTime(150, s)), tail);
trace('首条决定绘制时刻', s => keys(s).pipe(audit(() => timer(150, s))), tail);
trace('定时读数', s => keys(s).pipe(sampleTime(150, s)), ticks);
trace('外部刷新时钟', s => keys(s).pipe(sample(interval(150, s))), ticks);
const both: ThrottleConfig = { leading: true, trailing: true };
trace('前沿立即发，尾沿再开窗口', s => keys(s).pipe(throttleTime(150, s, both)),
  [[0, 'A'], [150, 'B'], [300, 'C']]);
trace('每行都推迟', s => keys(s).pipe(delay(150, s)), [[150, 'A'], [230, 'B'], [340, 'C']]);
trace('逐行等待，允许乱序', s => keys(s).pipe(delayWhen(k => timer(k === 'A' ? 300 : 10, s))),
  [[90, 'B'], [200, 'C'], [300, 'A']]);
trace('空释放流不放行', () => of('A').pipe(delayWhen(() => EMPTY)), []);
trace('完成立即交防抖末值', s => inputs(s, [[0, 'A']], 10).pipe(debounceTime(150, s)), [[10, 'A']]);
trace('完成后等审核窗口', s => inputs(s, [[0, 'A']], 10).pipe(auditTime(150, s)), [[150, 'A']]);
trace('完成前未采样', s => inputs(s, [[0, 'A']], 10).pipe(sampleTime(150, s)), []);

const repeats = (s: VirtualTimeScheduler, labels = ['A', 'A', 'B', 'A']) =>
  inputs(s, [0, 80, 190, 400].map((at, i) => [at, { label: labels[i] }]), 600)
    .pipe(map(reading => reading.label));
trace('相邻去重在前', s => repeats(s).pipe(distinctUntilChanged(), debounceTime(150, s)),
  [[150, 'A'], [340, 'B'], [550, 'A']]);
trace('停手后再去重', s => repeats(s).pipe(debounceTime(150, s), distinctUntilChanged()),
  [[340, 'B'], [550, 'A']]);
trace('80 毫秒改扫 B', s => repeats(s, ['A', 'B', 'B', 'A']).pipe(distinctUntilChanged(), debounceTime(150, s)),
  [[230, 'B'], [550, 'A']]);

for (const closeAt of [25, 5]) {
  let work = 0, cleaned = 0;
  trace(closeAt + ' 毫秒关窗停止心跳', s => {
    const close = new EventTarget();
    s.schedule(() => close.dispatchEvent(new Event('click')), closeAt);
    s.schedule(() => {
      assert.equal(work, closeAt === 25 ? 2 : 0);
      assert.equal(getEventListeners(close, 'click').length, 0);
      assert.equal(cleaned, 1);
      console.log('100 毫秒核对后台', { work, listeners: getEventListeners(close, 'click').length, cleaned });
    }, 100);
    return interval(10, s).pipe(tap(() => work++), finalize(() => cleaned++),
      takeUntil(fromEvent(close, 'click')));
  }, closeAt === 25 ? [[10, 0], [20, 1]] : []);
}
trace('指定首拍，再按周期', s => timer(3, 10, s).pipe(take(3)), [[3, 0], [13, 1], [23, 2]]);
trace('旧单次计时器', s => timer(3, undefined, s), [[3, 0]]);
trace('单次计时器', s => timer(3, s), [[3, 0]]);
for (const legacy of [true, false]) {
  trace(legacy ? '旧订阅门' : '显式订阅门', s => {
    const gate = timer(50, s);
    const source = defer(() => of(s.now()));
    const wait = () => timer(10, s);
    return legacy ? source.pipe(delayWhen(wait, gate))
      : concat(gate.pipe(take(1), ignoreElements()), source.pipe(delayWhen(wait)));
  }, [[60, 50]]);
}
trace('相对订阅和前一项的间隔', s => keys(s).pipe(timeInterval(s), map((t: TimeInterval<string>) => t.interval)),
  [[0, 0], [80, 80], [190, 110]]);
trace('自定义时钟的绝对读数', s => {
  const provider: TimestampProvider = { now: () => 1000 + s.now() };
  return keys(s).pipe(timestamp(provider), map((t: Timestamp<string>) => [t.value, t.timestamp] as const));
}, [[0, ['A', 1000]], [80, ['B', 1080]], [190, ['C', 1190]]]);
// @ts-expect-error 时钟必须返回数值
const badClock: TimestampProvider = { now: () => '12:00' };
// @ts-expect-error 边沿是布尔开关
const badConfig: ThrottleConfig = { trailing: 150 };
// @ts-expect-error 间隔记录没有 timestamp 成员
const badInterval: TimeInterval<number> = { value: 0, timestamp: 10 };
// @ts-expect-error 时刻记录没有 interval 成员
const badStamp: Timestamp<number> = { value: 0, interval: 10 };
void [badClock, badConfig, badInterval, badStamp];

const clearSearch = (s: VirtualTimeScheduler) => inputs(s, [[10, 'error'], [70, '']], 300);
trace('先过滤空串会误搜旧词', s => clearSearch(s).pipe(filter(word => word.length > 0), debounceTime(150, s)),
  [[160, 'error']]);
trace('清空与普通词一起等待', s => clearSearch(s).pipe(debounceTime(150, s)), [[220, '']]);
trace('清空立即生效并撤销旧候选', s => clearSearch(s).pipe(
  debounce(word => word === '' ? of(0) : timer(150, s)),
), [[70, '']]);
trace('空等待流只能等到源完成才交末词', s => clearSearch(s).pipe(
  debounce(word => word === '' ? EMPTY : timer(150, s)),
), [[300, '']]);

function terminalTrace<T>(label: string, build: (clock: VirtualTimeScheduler) => Observable<T>,
  expected: Point<unknown>[], leaveAt = 200) {
  const clock = new VirtualTimeScheduler();
  const notices: Point<unknown>[] = [];
  const sub = build(clock).subscribe({
    next: value => notices.push([clock.now(), value]),
    complete: () => notices.push([clock.now(), '完成']),
    error: (err: Error) => notices.push([clock.now(), err.message]),
  });
  clock.schedule(() => sub.unsubscribe(), leaveAt);
  clock.flush();
  assert.deepEqual(notices, expected, label);
  console.log(label, notices);
}

function endAtTen(clock: VirtualTimeScheduler, fail = false) {
  const words = new Subject<string>();
  clock.schedule(() => words.next('A'), 0);
  clock.schedule(() => fail ? words.error(new Error('断线')) : words.complete(), 10);
  return words;
}

terminalTrace('输入完成，防抖先交待查词', s => endAtTen(s).pipe(debounceTime(150, s)),
  [[10, 'A'], [10, '完成']]);
terminalTrace('等重画后才完成', s => endAtTen(s).pipe(auditTime(150, s)), [[150, 'A'], [150, '完成']]);
terminalTrace('来源完成，拍点没到', s => endAtTen(s).pipe(sampleTime(150, s)), [[10, '完成']]);
terminalTrace('从防抖之后关闭', s => endAtTen(s).pipe(debounceTime(150, s), takeUntil(timer(5, s))), [[5, '完成']]);
terminalTrace('读者直接退出，余下的值和完成都不交', s => endAtTen(s).pipe(debounceTime(150, s)), [], 5);
for (const operator of [debounceTime, auditTime, sampleTime, delay]) {
  terminalTrace(operator.name + ' 等待中断线', s => endAtTen(s, true).pipe(operator(150, s)), [[10, '断线']]);
}
terminalTrace('输入完成，延迟等待仍能交付', s => endAtTen(s).pipe(delay(150, s)), [[150, 'A'], [150, '完成']]);
terminalTrace('空的拍点来源不提前结束数据读取', s => endAtTen(s).pipe(sample(EMPTY)), [[10, '完成']]);
terminalTrace('等待只完成，audit 没有值可发', s => endAtTen(s).pipe(audit(() => EMPTY)), [[10, '完成']]);
terminalTrace('只有空完成，不触发节流尾项', s => endAtTen(s).pipe(throttle(() => EMPTY, { leading: false, trailing: true })), [[10, '完成']]);
terminalTrace('已留待补的点击，正常完成后等信号', s => endAtTen(s).pipe(throttleTime(150, s, { leading: false, trailing: true })),
  [[150, 'A'], [150, '完成']]);

{
  const clock = new VirtualTimeScheduler();
  const target = new EventTarget();
  const levels = fromEvent<CustomEvent<string>>(target, 'level').pipe(map(event => event.detail));
  const paints = fromEvent(target, 'paint');
  function openPanel() {
    const local: Point<string>[] = [], common: Point<string>[] = [];
    const sub = levels.pipe(sampleTime(100, clock)).subscribe(value => local.push([clock.now(), value]));
    sub.add(levels.pipe(sample(paints)).subscribe(value => common.push([clock.now(), value])));
    return { local, common, sub };
  }

  const firstPanel = openPanel();
  clock.schedule(() => {
    const secondPanel = openPanel();
    firstPanel.sub.add(secondPanel.sub);
    clock.schedule(() => {
      assert.deepEqual(secondPanel.local, [[140, '高'], [240, '低']]);
      assert.deepEqual(secondPanel.common, [[100, '低'], [200, '低']]);
      console.log('晚开的图，本地节拍与公共节拍', secondPanel.local, secondPanel.common);
    }, 310);
  }, 40);
  for (const [at, value] of [[60, '低'], [110, '高'], [155, '低']] as const) {
    clock.schedule(() => target.dispatchEvent(new CustomEvent('level', { detail: value })), at);
  }
  for (const at of [100, 200, 300]) {
    clock.schedule(() => target.dispatchEvent(new Event('paint')), at);
  }
  clock.schedule(() => firstPanel.sub.unsubscribe(), 400);
  clock.flush();
  assert.deepEqual(firstPanel.local, [[100, '低'], [200, '低']]);
  assert.deepEqual(firstPanel.common, [[100, '低'], [200, '低']]);
}

