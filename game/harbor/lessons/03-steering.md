# 3 · 已经按了左舵，为什么还会错过救生圈？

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
