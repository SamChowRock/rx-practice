# 3 · 已经按了左舵，为什么还会错过救生圈？

## 动手搭建 · 用一份过线记录做出第一关

这一节先在文字仪表上玩通第一关。把海面想成一条展开的纸带：船从 0 走到 1，救生圈在 0.075，航标在 0.15。普通难度全程 45000 毫秒，第一次接人的时刻就是 3375。把地图坐标留给下一节，结算只问“何时过线、当时在哪条航道”。

新建 `routes.js`。在每关的表里用负百分数表示左边、正百分数表示右边，中线礁石单独列一组。提前排序让一帧跨过两个物件时，先接人再触礁的顺序仍然明确。

```js
export function route(name, goal, rafts, reefs, middle, gates) {
  function sides(values, kind) {
    return values.map(n => ({ at: Math.abs(n) / 100, lane: Math.sign(n), kind }))
  }
  const events = [...sides(rafts, 'raft'), ...sides(reefs, 'reef'),
    ...middle.map(n => ({ at: n / 100, lane: 0, kind: 'reef' }))]
  return { name, goal, events: events.sort((a, b) => a.at - b.at), gates }
}
export const routes = [
  route('西湾首航', 3, [-7.5,25.5,-39,56,-61,76], [-44.5,80.5], [21.5,64,94.5], [.15,.32,.5,.69,.87])
]
```

先在纸上算一次转舵。设船从中线 0 去左舷 −1，离目标的距离每 180 毫秒变为原来的约 37%。那么提前 50 毫秒转舵，到过线时距离左舷还有约 0.76，超出 0.32 的救援范围；提前一秒则只剩约 0.004。相同的公式既能询问“现在画在哪”，也能回到“救生圈刚好经过船头时在哪”。如果只比较 `lane === event.lane`，晚到的指令会像瞬移一样救到人。

替换 `rules.js`。先写文件的前半段：

```js
import { routes } from './routes.js'
export const modes = {
  简单: { duration: 54000, window: 1200, perfect: 460, limit: 4 },
  普通: { duration: 45000, window: 1100, perfect: 360, limit: 3 },
  困难: { duration: 36000, window: 650, perfect: 210, limit: 2 }
}
export function initial(level, mode) {
  return { level, mode, phase: '暂停', last: 0, t: 0, lane: 0, from: 0, turned: 0,
    cursor: 0, gate: 0, aboard: 0, delivered: 0, damage: 0, score: 0 }
}
export function position(s, t) {
  return s.lane + (s.from - s.lane) * Math.exp(-(t - s.turned) / 180)
}
function cross(s, event, time) {
  if (Math.abs(position(s, time) - event.lane) > .32) return
  if (event.kind === 'raft') s.aboard = Math.min(2, s.aboard + 1)
  else s.damage++
}
```

还差一个容易漏的对象：一盏灯的**最后期限**。例如同一帧跨过灯的期限和一块暗礁，若错过灯已经导致失败，就应当停在灯那里。分别看下一件物品和下一盏灯的期限，取较早的来结算，直到它们都在本次航程之外。灯窗右端允许点亮，故期限只在严格越过时算错过。物件正好在船头时就要结算，用小于等于。

把下面这段接在同一个 `rules.js` 末尾：

```js
export function advance(old, action) {
  if (action.type === 'resume') return { ...old, phase: '航行', last: action.now }
  if (old.phase !== '航行') return old
  const s = { ...old, last: action.now }
  const cfg = modes[s.mode], water = routes[s.level]
  const delta = Math.max(0, action.now - old.last)
  const end = Math.min(cfg.duration, old.t + delta)
  while (true) {
    const event = water.events[s.cursor]
    const at = event ? event.at * cfg.duration : Infinity
    const center = water.gates[s.gate] * cfg.duration
    const deadline = Number.isFinite(center) ? center + cfg.window : Infinity
    if (at <= end && at <= deadline) {
      cross(s, event, at)
      s.cursor++
      s.t = at
    } else if (deadline < end) {
      s.damage++
      s.gate++
      s.t = deadline
    } else break
    if (s.damage >= cfg.limit) return { ...s, phase: '失航' }
  }
  s.t = end
  if (action.type === 'steer') {
    s.from = position(s, end)
    s.turned = end
    s.lane = action.lane
  }
  if (action.type === 'flash') {
    const error = Math.abs(end - water.gates[s.gate] * cfg.duration)
    if (error <= cfg.window && Math.abs(position(s, end)) <= .32) {
      s.score += (error <= cfg.perfect ? 150 : 100) + 200 * s.aboard
      s.delivered += s.aboard
      s.aboard = 0
      s.gate++
    }
  }
  if (end === cfg.duration) s.phase = s.delivered >= water.goal ? '抵港' : '失航'
  else if (action.type === 'pause') s.phase = '暂停'
  return s
}
```

### 手算一次掉帧，检查 while 为什么需要两个游标

开普通档，全程保持中线，先不点灯。假设浏览器在航时 3000 后一直忙到 10000，期间没有按键。下一次 tick 只有一个终点，循环却要处理三件事。用第一关的数据逐轮比较下面两个候选时刻：

| 进入这一轮时的 cursor、gate | 下一物件的时刻 | 下一盏灯的最后期限 | 这次结算 |
|---|---:|---:|---|
| 0、0 | 3375，左舷救生圈 | 7850 | 船在中线，没接到；物件仍已通过，cursor 变 1 |
| 1、0 | 9675，中线礁 | 7850 | 灯窗关闭，damage 变 1，gate 变 1 |
| 1、1 | 9675，中线礁 | 15500 | 撞礁，damage 变 2，cursor 变 2 |
| 2、1 | 11475，右舷救生圈 | 15500 | 两者都在 10000 之后，退出循环 |

在你自己的 my-harbor 目录运行下面这条命令，比对输出。它使用本节刚写完的规则，无需开网页。

```sh
node --input-type=module - <<'JS'
import { initial, advance } from './rules.js'
const start = advance(initial(0,'普通'), {type:'resume', now:0})
for (const ticks of [[3000,10000], [3000,3375,7850,7851,9675,10000]]) {
  let s = start
  for (const now of ticks) s = advance(s, {type:'tick', now})
  console.log(s.cursor, s.gate, s.damage, s.aboard, s.t)
}
JS
```

两行都应是 `2 1 2 0 10000`。若只得到一个物件，用 if 一次取一个的实现就暴露出来了。再把最后的 10000 改成 7850，单独从 start 直接发这一帧：应已过第一个救生圈，损伤仍为零。在相同时刻再发 flash，还能在窗口右端点亮第一盏灯；若把 deadline 的判断改为小于等于，这次合法操作就会先被判作漏标。

在简单档先给左舵，等 `aboard` 变成 1 就回中线。第一座灯在 8100 毫秒，约第八秒点「点灯」，看到 `delivered:1`、`aboard:0`；正中得 350 分。先点灯后才回中线会怎样？`flash` 当场检查实际位置，按钮不会替你保留一次待执行的交接。试着故意错过一盏灯，观察 `gate` 和 `damage` 同时加一。等到画面里出现红礁后，用同一条规则就能解释撞礁和错过灯为什么都会缩短航程。

## 对照试玩版的转舵轨迹

下面分析试玩版采用的带横向速度的转向模型。你刚写的指数趋近已经能平滑移动，但反向打舵的瞬间速度会改变；试玩版再保留转舵瞬间的速度，让船身回摆也连续。

第一关普通难度全程 45000 毫秒，第一个救生圈在全程 7.5% 的左舷，也就是第 3375 毫秒。设两名玩家都按了左键，一人在 2375 毫秒按，另一人在 3325 毫秒按。下一帧如果都在 4000 才到，此时两艘船都已靠左。只检查这一帧的船位，会给谁多救一人？

## 舵台上的三个位置，其实有两种读法

`lane` 表示玩家选定的目标，左、中、右分别是 -1、0、1。给舵之后，船的**实际横向位置**可以是 -0.3；此时它正从中线往左移动。游戏记着上次打舵的时刻、当时的横向位置和横向速度，用 `steering(state, t)` 求任意后续航程时刻的实际位置。横向位置的单位是航道间距，速度单位是航道间距每秒。[操舵和判定](../game.ts)

第一次由静止的中线打到左舷时，源码的公式可以简化成 `-1 + (1 + 4.5t) × exp(-4.5t)`，这里的 t 是打舵后经过的秒数。代入 0 得 0，一秒后约为 -0.939。游戏把距目标航道中心不超过 0.32 视为进入该道，因此接左舷救生圈要达到 -0.68 或更靠左。读公式时可以抓住这两个边界，无需先学微分方程。

在项目根目录开启新的 `node`，重放两次打舵。每次都直接跳到 4000 毫秒才交第一帧。

```js
const { advance, initial, steering } = await import('./game/harbor/game.ts')
const start = advance(initial('rescue'), { type: 'resume', now: 0 })
for (const when of [2375, 3325]) {
  const turn = advance(start, { type: 'helm', lane: -1, now: when })
  const next = advance(turn, { type: 'frame', now: 4000 })
  console.log(when, steering(turn, 3375).position.toFixed(3),
    steering(next).position.toFixed(3), next.nextEncounter, next.aboard)
}
```

比较最后两列。两人都消耗了第一个遇险点，游标 `nextEncounter` 都变成 1，乘员却分别为 1、0。晚打舵的人到救生圈时只转了 50 毫秒，距离左舷还很远。代码里的 `crossEncounter` 特意把 `event.at × duration` 传给 `inLane`。将它换成帧到达时的 `elapsed`，这组输入就会错误地让两人都接到乘员。

## 中途反向，怎样避免船头突然掉过去？

让船向左转 250 毫秒，立刻改打右舵。新目标会变，但同一瞬间的船位和速度应当连续。如果直接把横向速度清零，反向时就像撞到一道无形的墙。

```js
const left = advance(start, { type: 'helm', lane: -1, now: 1000 })
const right = advance(left, { type: 'helm', lane: 1, now: 1250 })
for (const [s, time] of [[left,1250],[right,1250],[right,1300],[right,1800]]) {
  const m = steering(s, time)
  console.log(s.lane, time, m.position.toFixed(3), m.velocity.toFixed(3))
}
```

前两行目标航道不同，后两列相同。看 1300 那一行的位置：反打舵后，船还会向原方向带出一小段。到 1800，速度和位移都已朝右。画面里的船首也要使用这个横向速度；若只看中心航线的方向，会出现船身向侧面滑、船头始终朝前的观感。

## 长帧怎样同时清算救生圈、漏标和暗礁？

从上面的 `start` 再开一个分支，一直居中，把一帧直接推进到 15000 毫秒。事件表给出遇险点，另一张表给出航标。游戏需要按时间把这两列合起来。

| 局内时刻 | 经过什么 | 居中且没有点灯的结果 |
|---:|---|---|
| 3375 | 左舷救生圈 | 经过，乘员仍为 0 |
| 超过 7850 | 第一座的有效窗口关闭 | 第一座记 `miss` |
| 9675 | 中线暗礁 | 触礁一次 |
| 11475 | 右舷救生圈 | 经过，乘员仍为 0 |
| 15000 | 这次帧动作结算完 | 第二座窗口尚未关闭 |

```js
const jump = advance(start, { type: 'frame', now: 15000 })
console.log(jump.phase, jump.nextEncounter, jump.marks, jump.groundings)
```

预期得到 `sailing 3 ['miss'] 1`。在 `advance` 的循环里，`nextEncounter` 指向下一处遇险点，`marks.length` 指向下一座航标。比较下一遇险点和当前航标截止时刻，哪个先到就推进对应游标，再重新看两边。刚好等于截止时刻仍能点灯，所以上表用“超过”。若只在一帧里处理一件事，低帧率玩家便能穿过本该结算的暗礁。

**自己判一帧。** 把 15000 改成 15501。第二座标心在 14400，窗口到 15500。此前已有一次漏标、一次触礁，这次漏标会令船损达到普通难度上限。检查输出中哪列变了，哪一列仍是 3。

[下一节 · 难度、曲线和 Canvas](../chart.md)
