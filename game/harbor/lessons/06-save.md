# 6 · 刷新时该把哪些东西带走？

## 动手搭建 · 给当前一局和长期进度分别存档

做一个刷新实验：船上有一人，刚打过右舵，下一块红礁已被清掉。新页面要接回船的位置、乘员、过线游标和已经清掉的礁，还要沿用冷却。浏览器的 `performance.now()` 却从新的时间原点开始；恢复时该填入新 `last`。另一个问题只在通关后出现：下一关可以选了，旧乘员和旧冷却应该清零，已取得的两种鱼仍应随船出港。这是两种不同寿命的数据。

新建 `log.js`。给自己做的游戏用独立键名。一次写入同时记录进度和当前一局，避免解锁新关后又恢复到旧关的终点。本地记录损坏时退回出港页。这个单人版本面向一个标签页；同时开两页共用同一键，最后一次写入会覆盖前一次。

```js
import { modes, initial } from './rules.js'
import { routes } from './routes.js'
const key = 'my-harbor-v1'
export function load() {
  const fresh = { highest: 0, shark: false, sail: false, mode: '普通', trip: null }
  try {
    const data = JSON.parse(localStorage.getItem(key))
    if (!data || !Number.isInteger(data.highest) || !routes[data.highest] ||
        !Object.hasOwn(modes, data.mode)) return fresh
    const book = { ...fresh, highest: data.highest, mode: data.mode,
      shark: data.shark === true, sail: data.sail === true }
    const s = data.trip
    if (!s || !Number.isInteger(s.level) || !routes[s.level] || s.level > book.highest ||
        !Object.hasOwn(modes, s.mode) || !['暂停','航行'].includes(s.phase)) return book
    const seed = initial(s.level, s.mode)
    for (const [name, value] of Object.entries(seed)) {
      if (typeof value === 'number' && !Number.isFinite(s[name])) return book
    }
    if (!Array.isArray(s.cleared) || !s.cleared.every(Number.isInteger) ||
        !Number.isInteger(s.cursor) || s.cursor < 0 || s.cursor > routes[s.level].events.length ||
        !Number.isInteger(s.gate) || s.gate < 0 || s.gate > routes[s.level].gates.length ||
        s.t < 0 || s.t > modes[s.mode].duration) return book
    book.trip = { ...s, phase: '暂停', last: 0, shark: book.shark, sail: book.sail }
    return book
  } catch { return fresh }
}
export function store(book) {
  try { localStorage.setItem(key, JSON.stringify(book)); return true }
  catch { return false }
}
```

### 用刷新前后的两只钟验算一次恢复

假设刷新前船已走到 t=12000，锤头鲨下次可用时刻为 18000。玩家关页十分钟，新页面的 performance.now() 刚到 250。先在纸上写出“还要航行多久才能再召唤”：答案是 6000 毫秒。若把冷却写成某个旧页面的 performance.now() 截止时间，新页面的 250 与它没有共同起点；若按挂钟直接减掉十分钟，鱼又会在停船时提前恢复。

| 操作 | 取哪份数据 | 期望的下一份状态 |
|---|---|---|
| load 读到旧 trip | 恢复 t、游标、船员、技能截止时刻 | 暂停，t=12000，暂不计入页面加载时间 |
| 新页面时刻 250 按继续 | resume 把 last 改成 250 | t 仍为 12000 |
| 新页面时刻 266 到第一帧 | 只加 266−250，假设没在冲刺 | t=12016，冷却还剩 5984 |
| 放弃后重新启航 | 从 book 取资格，重新调用 initial | 有锤头鲨，舱位为零，冷却从初值开始 |

想看自己存下的究竟是什么，可在这款动手版的浏览器控制台执行 `JSON.parse(localStorage.getItem('my-harbor-v1'))`。先暂停再观察，暂停动作会立即写入。对照 trip.cursor 和 trip.aboard，逐项预测刷新后的值；继续后再停一次，应只有确实发生过的航行改变这些值。若开新局还背着旧乘员，查开局的 seed；若刷新回来会再接一次同一人，查游标；若两者都正确但冷却突然消失，沿着技能的截止时刻查。三个症状分别指向不同字段。

把 `main.js` 整个替换为下面的收尾版。沿着“首次救援 → 放弃 → 再启航”跟读：第一次救援把两份资格之一写进日志；放弃只把 `trip` 清空；下次 `initial` 创建一艘空船，再从日志领回资格。沿着“点击别的标签页 → 刷新”再跟读一次：页面隐藏会先暂停，重开时用 `active:false` 建立会话，只有点击继续才会订阅帧。

```js
import { animationFrames, filter, fromEvent, map, merge, Subject } from 'rxjs'
import { el, clicks, helm, keys } from './controls.js'
import { sessions } from './session.js'
import { initial, advance } from './rules.js'
import { routes } from './routes.js'
import { combos } from './skills.js'
import { draw } from './view.js'
import { load, store } from './log.js'

const book = load(), starts = new Subject(), docks = clicks('dock')
const moves = merge(helm, combos(keys, () => performance.now()),
  ...['shark','sail'].map(fish => clicks(fish).pipe(map(() => ({ type: 'cast', fish })))))
const route = el('route'), mode = el('mode')
route.replaceChildren(...routes.map((r,i) => new Option(r.name, String(i))))
route.value = String(book.trip?.level ?? book.highest)
mode.value = book.trip?.mode ?? book.mode
let written = -Infinity
function persist() {
  if (!store(book)) el('status').append(' ｜ 本机写入失败')
  written = performance.now()
}
function ready() {
  route.disabled = mode.disabled = false
  el('start').disabled = Number(route.value) > book.highest
  const seed = initial(Number(route.value), mode.value)
  draw({ ...seed, phase: el('start').disabled ? '尚未解锁' : '待出港', shark: book.shark, sail: book.sail })
}
sessions({
  starts, docks, moves, frames: animationFrames(),
  toggles: merge(clicks('pause'), keys.pipe(filter(k => k === 'KeyP'))),
  hides: fromEvent(document, 'visibilitychange').pipe(filter(() => document.hidden)),
  now: () => performance.now(), step: advance
}).subscribe(s => {
  const live = ['暂停','航行'].includes(s.phase)
  route.disabled = mode.disabled = live
  book.shark ||= s.shark
  book.sail ||= s.sail
  book.mode = s.mode
  book.trip = live ? s : null
  if (s.phase === '抵港') {
    book.highest = Math.max(book.highest, Math.min(routes.length-1, s.level+1))
    route.value = String(Math.min(routes.length-1, s.level+1))
  }
  el('start').disabled = live || Number(route.value) > book.highest
  draw(s)
  if (!live || s.phase === '暂停' || performance.now()-written >= 500) persist()
})
clicks('start').subscribe(() => {
  const level = Number(route.value)
  if (level > book.highest) return
  const seed = { ...initial(level, mode.value), shark: book.shark, sail: book.sail }
  starts.next({ seed, active: true })
})
docks.subscribe(() => { book.trip = null; ready(); persist() })
fromEvent(route, 'change').subscribe(ready)
fromEvent(mode, 'change').subscribe(ready)
fromEvent(window, 'pagehide').subscribe(persist)
if (book.trip) starts.next({ seed: book.trip, active: false })
else ready()
```

在第十关预览页确认「启航」禁用，再选回第一关接人、清礁、刷新。页面应显示暂停，点继续时刚清掉的礁仍然消失。整段运行中内存里的 `trip` 每帧更新，磁盘大约每半秒写一次；正常离页会立即写，进程突然被杀掉可能回退到最近一次写入。若刷新后出现第二次救到同一个人的情况，比较刷新前后的 `cursor`；只保存时间和分数不足以说明哪些物件已经结算。

## 对照试玩版的存档边界

普通难度第一关接起一人，召唤锤头鲨，等红礁消失再刷新。你希望重新看见同一名乘员和同一条安全航道，也希望船停下来等你按继续。把所有东西原样序列化，会碰到两个问题：浏览器刚换了计时起点，上一页的事件订阅也随它一起消失了。

## 先给正在发生的事分配归属

| 想恢复的行为 | 在存档里找什么 | 若遗漏会出现什么 |
|---|---|---|
| 在同一片水域、同一难度继续 | level、difficulty、elapsed | 航程数字一样，海图或标心时间却变了 |
| 接着结算下一件事 | nextEncounter、marks、aboard、delivered、groundings | 已过的礁石可能重复结算，或船上乘员凭空消失 |
| 转弯中途继续 | lane，以及 turn 的起点时刻、位置、速度 | 恢复后船突然贴到目标航道 |
| 技能效果延续 | learned、cleared、readyAt、boostUntil | 刷新就能跳过冷却，或者清掉的礁石重新出现 |
| 下次选关还能进第二关 | best 中每一关的通关成绩 | 可以看到第 1 关的分数，却无法在出港菜单选择第 2 关 |

翻开 `Logbook` 会看到最外层只有 `version`、`best` 和 `voyage`。上表中前四行随本局快照走，最后一行跨局保留。到港时还要检查交接人数达到目标，才用 `Math.max` 更新该关纪录。菜单能预览未解锁地图，`storeVoyage` 也检查是否已解锁，否则一次预览就会覆盖真正的续关位置。[日志格式](../save.ts) · [页面读写](../main.ts)

## 做一次真正的 JSON 往返

在项目根目录新开 `node`。使用 `JSON.stringify` 再读回，才能覆盖本地存储只保存字符串这个边界。这里用第二关、困难难度和已获得的两项技能作为实验起点。

```js
const { initial, advance } = await import('./game/harbor/game.ts')
const { newLogbook, readLogbook, recordVoyage } = await import('./game/harbor/save.ts')
let before = advance(initial('rescue',2,['breaker','sailfish'],'hard'),{type:'resume',now:0})
before = advance(before,{type:'cast',skill:'breaker',now:100})
before = advance(before,{type:'cast',skill:'sailfish',now:300})
const previous = newLogbook()
previous.best[0] = 900  // 曾在第一关完成交接，这次从第二关出港。
const logbook = recordVoyage(previous,before)
const json = JSON.stringify(logbook)
const after = readLogbook(json).voyage
for (const s of [before,after]) {
  console.log(s.phase,s.elapsed,s.last,s.cleared,s.readyAt.sailfish,s.boostUntil,s.cast?.skill)
}
```

第一行应为航行中，航程 300，`last` 是 300，最后的鱼是旗鱼。第二行应为暂停，航程仍是 300，`last` 变成 0，最后一个字段为 `undefined`。两行的清礁清单同为 `[1]`，旗鱼冷却到 8300，冲刺到 3900。读档时放下正在播放的短暂释放动画，保留所有已经生效的规则。旗鱼是否继续领航可以由 `elapsed < boostUntil` 得出。

## 从新页面的第一帧算起

```js
const resumed = advance(after,{type:'resume',now:90000})
const short = advance(resumed,{type:'frame',now:90100})
const long = advance(resumed,{type:'frame',now:92500})
console.log(resumed.elapsed, short.elapsed, long.elapsed)
```

三个数是 300、500、4600。`resume` 更新的是浏览器时钟基准，局内航程从 300 起算。第一条分支只过了 100 毫秒，处于双倍速，多走 200。第二条分支从同一份 `resumed` 出发，一帧跨过 2500 毫秒。还剩 3600 毫秒冲刺航程，需要 1800 毫秒真实时间走完，余下 700 毫秒恢复普通速度，因此结果是 `300 + 3600 + 700`。如果你算出 5300，检查是否把整帧都当成双倍速。

## 哪一份快照真的写进浏览器？

`render` 会被许多动画帧调用。页面比较前后状态，在阶段、关卡、难度、技能获得或释放变化时保存，也在航程跨过 500 毫秒分段时保存。`pagehide` 再尝试保存最新状态。这样正常刷新能在最近位置续航，不需要每次绘制尾迹都同步写一次存储。只有运行中的内存状态是逐次动作更新的；不能把意外终止前的每一帧都当成已经落盘。

**兼容性实验。** 老存档可能没有难度字段，或通关时还没有自动发放鱼类技能。下面只改内存中的实验数据，不会覆盖试玩存档。

```js
const old = newLogbook()
old.voyage = initial('rescue',2)
old.best[0] = 900
const legacy = JSON.stringify(old,(key,value) => key === 'difficulty' ? undefined : value)
const migrated = readLogbook(legacy)
console.log(migrated.voyage.difficulty,migrated.voyage.learned,migrated.best[0])
console.log(readLogbook('{').voyage.phase)
```

应看到普通难度、两项技能和原成绩 900。第 1 关已有通关记录，意味着至少交接过三人，因此有依据补发成就。最后一行得到 `idle`，因为无效 JSON 会回退到新日志。排查“刷新后回到第一关”时，可以先看页面是否提示存储不可用，再检查读取到了空值、解析失败，还是某个字段超出了校验范围。[存档读取](../save.ts)

[下一节 · 把一局游戏压进几十个虚拟时刻](07-tests.md)
