# 2 · 暂停、恢复和放弃，分别收走什么？

先开一局，接到人后按 P。切到别的标签页再回来：船仍然暂停，在船人数还在。按「继续航行」，人数沿用之前的值。若改点「放弃本局，返回出港准备」，再启航时船舱应当清空。这两个操作都能让画面停下来，但需要保留的数据不同。

## 用两层订阅围出一局游戏

从外到内读 `voyageStates`。外层订阅启航信号，每收到一份开局状态，`switchMap` 就建立一局。该局里有一个布尔值 `active`。玩家按暂停键会翻转它，页面隐藏会将它设为 false。连续收到两次隐藏通知时，结果都是 false；`distinctUntilChanged` 保证相同结果不会再切换一次输入分支。[航行流源码](../game.ts)

```text
启航订阅
└─ 当前局：scan(advance, 本局初始状态) 保存航程、乘员、分数
   ├─ active = true：先 resume，再监听帧、点灯、舵与技能
   └─ active = false：只交付一次 pause
```

图表示订阅的寿命。看源码时，动作先经过内层 `switchMap`，随后进入保存局内状态的 `scan`。所以一次暂停可以取消帧和技能输入，外面的 `scan` 仍记得刚才那名乘员。若把这个 `scan` 写进 active 为 true 的分支，每次继续都会拿着开局状态重新累计。

## 给时钟装一个能听见的开关

在项目根目录重新运行 `node`。我们把浏览器动画帧换成一个可手动发送的源，在订阅与清理处各打印一个时刻。这样能分辨“帧没推动船”和“时钟已经退订”。

```js
const { Observable, Subject, NEVER } = await import('rxjs')
const { voyageStates } = await import('./game/harbor/game.ts')
const start = new Subject(), toggle = new Subject(), hide = new Subject(), dock = new Subject()
const pulse = new Subject()
let now = 0
const clock = new Observable(observer => {
  console.log('接通时钟', now)
  const connection = pulse.subscribe(observer)
  return () => { connection.unsubscribe(); console.log('撤掉时钟', now) }
})
const run = voyageStates(start, toggle, hide, NEVER, clock, () => now, NEVER, NEVER, dock)
  .subscribe(s => console.log('船', s.phase, s.elapsed))
start.next('rescue')
now = 2000
pulse.next()
now = 2100
toggle.next()
now = 2200
hide.next()
now = 6000
pulse.next()
now = 7100
toggle.next()
now = 7116
pulse.next()
now = 7200
dock.next()
now = 8000
start.next('rescue')
run.unsubscribe()
```

逐段对照输出：

1. 时刻 0 先收到 `sailing 0`，再看到「接通时钟 0」。这是 `concat` 先交付恢复动作的结果。
2. 时刻 2100 先撤掉时钟，然后交付 `paused 2100`。上一帧只推进到 2000，暂停动作自己补齐了最后的 100 毫秒。时刻 2200 再隐藏和时刻 6000 发帧，都没有新状态。
3. 时刻 7100 先看到 `sailing 2100`，随后重新接通时钟。`resume` 把 `last` 换成 7100，保留 `elapsed`。下一帧算出的航程是 `2100 + (7116 − 7100) = 2116`。
4. 时刻 7200 的 `dock` 触发 `takeUntil`，撤掉整局输入。最外层仍然监听启航，8000 又能开出一局，第一份状态的航程是 0。

**边界在哪里？** 改成两次 `toggle.next()` 代替 2100 的暂停和 2200 的隐藏。第二次翻转会重新接通时钟，6000 的帧也会推动航程。这就是浏览器把 `blur`、页面隐藏单独接成“请求暂停”的原因。两个事件可能先后发生，只要都是暂停请求就不会把船意外启动。

游戏自然抵港时还多一步：`takeWhile(predicate, true)` 会把第一份令条件为假的终局状态交付给界面，之后再清理。如果能在日志里看到时钟停止，但界面一直显示航行中，可以先检查这份终局状态是否发出。精确的退订时刻在第 7 节用虚拟时间断言。

[下一节 · 船为什么还能错过救生圈](03-steering.md)
