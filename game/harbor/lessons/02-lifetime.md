# 2 · 暂停、恢复和放弃，分别收走什么？

## 动手搭建 · 做一只可以暂停的航行钟

接着用第一节的页面。给一次操作记录两个时间：浏览器的时刻 `now` 可能在暂停期间走过五秒，玩家的有效航时 `t` 只在航行期间增加。假设最后一帧是 980，按暂停是 1000，按恢复是 6000。暂停动作也得结清 20 毫秒；恢复只换采样起点。否则会丢掉按暂停前的航程，或一继续就跳过整个海湾。

新建 `rules.js`。以后同一套规则要能重放，函数内部因此只使用传进来的时刻。启航之前先用暂停态作种子。

```js
export function initial(level, mode) {
  return { level, mode, phase: '暂停', last: 0, t: 0, lane: 0 }
}
export function advance(old, action) {
  if (action.type === 'resume') return { ...old, phase: '航行', last: action.now }
  if (old.phase !== '航行') return old
  const t = old.t + Math.max(0, action.now - old.last)
  return { ...old, t, last: action.now,
    phase: action.type === 'pause' ? '暂停' : '航行',
    lane: action.type === 'steer' ? action.lane : old.lane }
}
```

新建 `session.js`。这里有两层不同寿命的订阅。外层每次收到一艘待出港的船，就创建全新的计分本；内层按暂停只收起帧和舵台监听，继续时仍用原来的计分本。沿着代码找到两个 `scan`，分别想想它们记的是什么。

```js
import { merge, of, switchMap, scan, map, startWith, distinctUntilChanged,
  takeUntil, takeWhile } from 'rxjs'

export function sessions({ starts, toggles, hides, docks, frames, moves, now, step }) {
  return starts.pipe(switchMap(({ seed, active }) => {
    const running = merge(toggles.pipe(map(() => 'toggle')), hides.pipe(map(() => 'hide'))).pipe(
      scan((on, change) => change === 'toggle' ? !on : false, active),
      startWith(active), distinctUntilChanged()
    )
    return running.pipe(
      switchMap(on => on
        ? merge(frames.pipe(map(() => ({ type: 'tick' }))), moves).pipe(startWith({ type: 'resume' }))
        : of({ type: 'pause' })),
      map(action => ({ ...action, now: now() })),
      scan(step, seed),
      takeWhile(s => ['航行', '暂停'].includes(s.phase), true),
      takeUntil(docks)
    )
  }))
}
```

### 跟一遍从暂停到下一帧的调用顺序

假定在浏览器时刻 500 启航。先只看 running：它刚被订阅，尚无人按 P，startWith(active) 就发出 true。内层因此接入帧和舵台，并先交付 resume。外面的 scan 调用 step，把 last 写成 500。若省掉这个 resume，种子仍在暂停态，第一帧会被 advance 的守卫原样退回。现在沿着同一局填写下面三列，时间单位均为毫秒。

| 浏览器时刻及原因 | 送进 step 的动作 | 计算后的 t、last |
|---|---|---|
| 516，第一帧 | tick | 16、516 |
| 530，按 P | pause | 30、530，最后 14 毫秒已经结清 |
| 800，暂停中按右舷 | 无，moves 已退订 | 30、530 |
| 2000，再按 P | resume | 30、2000 |
| 2016，恢复后的第一帧 | tick | 46、2016 |

暂停分支用 `of({ type:'pause' })` 的原因可以从第二行看到。若改成 NEVER，帧确实停了，可是没有动作通知 step 结清那 14 毫秒，界面连“暂停”也看不到。与之相对，结束整局时要收走的是拥有 scan 的订阅。把 takeUntil(docks) 挪到帧流里面试想一下：放弃能让眼前的帧消失，外面的暂停开关却还听着，下次切换仍可能把旧船叫回来。检查寿命时，要问每个开关能撤到哪一层。

新建 `view.js`。先用文字观察毫秒和目标舵位；下一节即使海图还没画好，也能从这里看清状态。

```js
import { el } from './controls.js'
export function draw(s) {
  el('status').textContent = JSON.stringify(s)
}
```

用下面的内容替换 `main.js`。启航时读取选择；游戏中再切难度会使已排定的救援时刻失效，因此要到下次出港才允许改。页面隐藏发的是强制暂停指令，回到标签页由玩家继续。

```js
import { animationFrames, filter, fromEvent, merge, Subject } from 'rxjs'
import { el, clicks, helm, keys } from './controls.js'
import { sessions } from './session.js'
import { advance, initial } from './rules.js'
import { draw } from './view.js'

const starts = new Subject()
const docks = clicks('dock')
function busy(on) {
  for (const id of ['route', 'mode', 'start']) el(id).disabled = on
}
sessions({
  starts, docks, moves: helm, frames: animationFrames(),
  toggles: merge(clicks('pause'), keys.pipe(filter(k => k === 'KeyP'))),
  hides: fromEvent(document, 'visibilitychange').pipe(filter(() => document.hidden)),
  now: () => performance.now(), step: advance
}).subscribe(s => {
  busy(['暂停', '航行'].includes(s.phase))
  draw(s)
})
clicks('start').subscribe(() => {
  starts.next({ seed: initial(Number(el('route').value), el('mode').value), active: true })
})
docks.subscribe(() => { busy(false); el('status').textContent = '待出港' })
```

刷新后启航，按 P，记下 `t`，等几秒再按 P。数值应从刚才的位置往上走。暂停期间点右舷，恢复后 `lane` 应保留暂停前的值；放弃再开时 `t` 会重新从零起算。若恢复后回零，把保存船状态的 `scan(step, seed)` 和内层 `switchMap` 的括号位置对照一遍。

## 对照试玩版的订阅寿命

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
