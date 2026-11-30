# 从一串按键到一条救援指令

## 动手搭建 · 成就给资格，两种输入共用一次结算

在第一关试想两种操作：先点锤头鲨按钮，再在半秒内按 ↓ → A。即使按钮变灰，键盘仍可能送来第二条释放指令。哪一层能保证只清一块礁？把招式识别当作意图，把资格、目标和冷却留给 `advance`。这样重放同一串动作也能得到同样的结果。

新建 `skills.js`。每次恢复航行都会重新订阅这条输入流，因此半个招式不会从暂停前接到暂停后。只让真实键盘进入招式窗口，舵台按钮依然可以独立操舵。

```js
import { map, scan, filter } from 'rxjs'
export function combos(keys, now) {
  return keys.pipe(
    map(code => ({ code, at: now() })),
    scan((recent, key) => [...recent.slice(-2), key], []),
    filter(r => r.length === 3 && r[2].at-r[0].at <= 800 &&
      ['ArrowLeft','ArrowDown'].includes(r[0].code) &&
      r[1].code === 'ArrowRight' && r[2].code === 'KeyA'),
    map(r => ({ type: 'cast', fish: r[0].code === 'ArrowDown' ? 'shark' : 'sail' }))
  )
}
export function cast(s, fish, events) {
  if (fish === 'shark' && s.shark && s.t >= s.sharkReady) {
    const target = events.findIndex((e,i) => i >= s.cursor && e.kind === 'reef' && !s.cleared.includes(i))
    if (target < 0) return
    s.cleared = [...s.cleared, target]
    s.sharkReady = s.t + 10000
  }
  if (fish === 'sail' && s.sail && s.t >= s.sailReady) {
    s.boostUntil = s.t + 3600
    s.sailReady = s.t + 8000
  }
}
```

### 拿四次按键检查招式窗口

设玩家在 0、200、500、1000 毫秒分别按 ←、↓、→、A。前两次扫描只存一个键、两个键。第三次得到 [←,↓,→]，长度够了，但末键不对。第四次先用 slice(-2) 取出上一轮末尾的 ↓ 和 →，再追加 A，形成 [↓,→,A]。这次首尾为 1000−200，恰好 800，应该发一条 shark。若实现用“每收到三键清空”分组，第三键到来时就把有效的开头一起丢了。把最后一键移到 1001，数组内容完全相同，此时却没有技能动作。

这次按 → 时还会发一条向右转舵的动作。它和最后按 A 时发出的 cast 是两件事。若鱼没有出现，先在 combos 最后一个 map 后记录是否有 cast，再看 s.shark、s.t、s.sharkReady 和目标索引。例如当前航时 12000、技能已获得、可用时刻 12500，这条招式已经认出，规则仍会拦住它；恰好到 12500 有目标就该成功。若没有前方礁石，findIndex 返回 −1，冷却应保留原值。只有通过最后一关检查，画面才有一块礁可擦去。

在 `rules.js` 顶部导入 `cast`，在 `initial` 返回的对象里增加下面的字段。两个布尔值记录成就，两个 Ready 值记录下次可用的**航程时刻**。暂停时这几个计时都应冻结。

```js
// rules.js 顶部
import { cast } from './skills.js'
```

```js
// initial 返回的对象内，与 score 同级（前一个字段后加逗号）
shark: false, sail: false, sharkReady: 0, sailReady: 0, boostUntil: 0, cleared: []
```

在 `cross` 里把“救生圈加一、否则扣血”的两行替换为：

```js
  if (event.kind === 'raft') {
    s.aboard = Math.min(2, s.aboard + 1)
    s.shark = true
  } else if (!s.cleared.includes(s.cursor)) s.damage++
```

在 `advance` 中，紧接 `s.delivered += s.aboard` 写入 `if (s.delivered >= 3) s.sail = true`。两条成就的触发时机不同：接起第一人时立即获得锤头鲨；已经接过三人，但还有一人没送到时，旗鱼仍锁定。在判断 `end === cfg.duration` 的那一行**之前**加入 `if (action.type === 'cast') cast(s, action.fish, water.events)`。最后把定义 `end` 的一行换成：

```js
  const boosted = Math.min(delta, Math.max(0, (s.boostUntil - old.t) / 2))
  const end = Math.min(cfg.duration, old.t + delta + boosted)
```

用一个跨过冲刺终点的长帧验算：剩 600 毫秒双倍航程，本帧现实经过 500 毫秒。前 300 毫秒走 600，后 200 毫秒走 200，总共前进 800。原来的过线循环会把这 800 毫秒中遇到的每件事依次结清。若直接用整帧乘二，这一帧会凭空多驶 200 毫秒。

给 `index.html` 的空 `fish` 容器放入两个按钮：

```html
<div id="fish"><button id="shark" disabled>锤头鲨 ↓ → A</button>
<button id="sail" disabled>旗鱼 ← → A</button></div>
```

在 `main.js` 顶部增加下面的导入和输入流，然后将传给 `sessions` 的 `moves: helm` 改为 `moves: moves`。

```js
import { map } from 'rxjs'
import { combos } from './skills.js'
const moves = merge(helm, combos(keys, () => performance.now()),
  ...['shark','sail'].map(fish => clicks(fish).pipe(map(() => ({ type: 'cast', fish })))))
```

在 `view.js` 的 `draw` 中把 `i >= s.cursor` 改为 `i >= s.cursor && !s.cleared.includes(i)`。在同一函数末尾、右花括号前补上技能状态：

```js
  for (const [fish, label] of [['shark','锤头鲨 ↓ → A'], ['sail','旗鱼 ← → A']]) {
    const left = Math.max(0, s[fish+'Ready'] - s.t)
    const button = el(fish)
    button.disabled = !s[fish] || left > 0 || s.phase !== '航行'
    button.textContent = label + (!s[fish] ? ' · 未获得' : left ? ' · '+Math.ceil(left/1000)+' 秒' : ' · 已获得')
  }
```

普通档向左接第一人，先用按钮清礁，观察最近的一块红点消失。立刻手挫一次，红点数应保持；航时走满十秒后再手挫，第二块才会消失。注意招式里的 → 也会打右舵，召唤后要为下个救生圈重新定舵。若画面清掉的礁仍然扣血，检查 `cross` 和 `draw` 是否都读取同一份索引表。

## 对照试玩版的技能记录

打开[离线试玩](play.html)，在「出港准备」选普通难度，展开「航海日志与教学」里的技能事件记录。启航后向左舷接起第一名船员，达成「首次救援」，锤头鲨会自动加入。看一眼成就记录，再盯着海图上的第一块红礁，依次按 **↓、→、字母 A**，三个键可以逐个松开。看到鲨鱼游向暗礁、礁石消失、按钮进入冷却，说明释放成功。观察区会留下「按键序列 → cast(breaker) → 清除一处暗礁」。趁冷却再输一次，比较最后一项。方向键同时可以操舵，准备接人时记得看一眼船头。

## 一个按钮和三个键，怎样召唤同一条鱼？

点击「召唤锤头鲨」就能确定玩家的意图。单独按 ↓ 却还不能确定，因为下一键可能是 →，也可能是暂停。代码先把浏览器的按键变成带时间的记录，再用 `scan` 保留最近三个。设三次记录的时刻为 0、420、800 毫秒，最后按 A 时，`filter` 同时检查按键顺序和首尾时差。这次恰好在 800 毫秒内，招式成立。把最后一次改为 801，就只会看到方向键带来的操舵动作。

在项目根目录运行 `node`，可以直接使用游戏的识别函数。下面这段会依次试 801 和 800 两个边界。

```js
const { Subject } = await import('rxjs')
const { comboSkills } = await import('./game/harbor/campaign.ts')
const keys = new Subject()
let now = 0
comboSkills(keys, () => now).subscribe(console.log)
for (const end of [801, 800]) {
  const start = now + 1000
  for (const [delay, key] of [[0,'ArrowDown'],[420,'ArrowRight'],[end,'KeyA']]) {
    now = start + delay
    keys.next(key)
  }
}
```

控制台只打印一次 `breaker`。把 `ArrowDown` 换成 `ArrowLeft`，重跑循环会得到 `sailfish`。识别出名称之后，键盘和按钮都送出同一种 `cast` 动作，由 `merge` 接进正在航行的订阅。技能是否已获得、冷却是否结束、前方还有没有礁石，都由同一份航行状态判断。在同一航程交接第三名船员后，达成「救援接力」，旗鱼会自动加入。这时，可以用鼠标召唤一次，在冷却期间立即手挫一次，观察冲刺何时结束。[招式识别](campaign.ts) · [输入接线](main.ts) · [技能结算](game.ts)

## 暂停、加速和刷新，各自保存什么？

- **暂停半招。** 输入 ↓，按 P 暂停再继续，随后按 →、A。鲨鱼不会出现。航行分支的 `switchMap` 已经退订旧的按键累计器，新订阅要从第一键开始。玩家已获得的技能放在外层航行状态中，恢复后仍能使用完整招式。
- **加速过界。** 旗鱼把接下来的 3600 毫秒航程压缩到 1800 毫秒走完。如果释放后浏览器过了 2500 毫秒才送来一帧，应前进 4300 毫秒航程，其中 3600 来自冲刺，700 来自普通航速。游戏再按经过的顺序逐个处理航标和暗礁。一次帧通知可以对应多次结算。
- **刷新续航。** 清掉一处礁石后立即刷新同一个页面。先看关卡、船位、船损和技能按钮，再点「继续航行」。处于冷却的锤头鲨仍需等待，清掉的礁石也会从海图上消失。浏览器把航程快照写入本地日志，恢复时以新页面的时钟为起点，关页期间经过的时间不会加到航程上。[本地航海日志](save.ts)

## 十关里可以观察什么？

| 关卡 | 最少交接 | 航行实验 |
|---|---:|---|
| 1 西湾首航 | 3 | 接起第一名船员，获得锤头鲨，再用一次点击清掉前方最近的红礁。 |
| 2 顺风海峡 | 3 | 用上次航程获得的旗鱼，试试点击与 ← → A 两种释放方式。 |
| 3 双礁湾 | 3 | 按 ↓ → 后插入一个其他字母再按 A，观察招式是否成立。 |
| 4 折返水道 | 4 | 输入相同的键，把最后一次按键延后，和上面的时间实验对照。 |
| 5 白浪岬 | 4 | 输入半招时暂停，恢复后补完，再试一次完整招式。 |
| 6 浮标群岛 | 4 | 靠近救生圈后观察「在船」人数，再回中线点灯交接。 |
| 7 逆流弯 | 4 | 在空旷航段召唤旗鱼，观察下一个遇险点的倒计时。 |
| 8 暮色浅滩 | 5 | 在锤头鲨进入冷却后立即再发招，数一数消失的礁石。 |
| 9 长礁走廊 | 5 | 载人时刷新，检查乘员、当前目标与交接分数。 |
| 10 东港接力 | 6 | 六人全部交接后避开最后一块暗礁，检查终局记录。 |

达到交接目标并抵港后，点「进入下一关」，在出港页确定难度后启航。出港前能从关卡菜单预览所有海图，以及重玩已经解锁的航线。试着依次预览「折返水道」和「逆流弯」，看第四座航标在哪一段弯道，两张海图的终点分别在哪一边。想知道同一关换难度时，画面怎样对齐新的点灯窗口，可以在[海图与 Canvas 2D 实验](chart.md)重放同一次点灯。本地记录跟随当前浏览器和页面位置。页面若提示存储不可用，仍可在本次打开期间连续游玩。

退出 Node 提示符（`.exit`），在项目根目录运行 `node --test game/harbor/campaign.test.ts`。第一条测试让同一艘船依次走完十张事件表，每次过关都写入并重新读取日志。读这条测试时可以追问：只检查「已抵港」，能发现末关少接一个人吗？看看它在哪一步还比较了交接人数和本关目标。

## 把一次召唤拆到最后一次写状态

清礁有三个可观察的时刻。第一名乘员上船，`crossEncounter` 更新 `aboard` 并把新状态交给 `awardSkills`。解锁锤头鲨的条件读取 `aboard + delivered`，所以把人交出去以后，这项成就仍成立。等到累计交接第三人，另一个条件单独读取 `delivered`，才授予旗鱼。若误把两个条件都写成上船人数，船上一直只有两个座位，第二项成就可能永远无法触发。

获得技能后，点按钮或按完三键才会产生召唤请求。页面用 `tap` 留下输入来源，方便教学面板展示；真正改变航程的是进入 `scan` 的动作。手挫只接受非重复的按键通知，因此按住方向键等系统自动重复，不能靠重复事件拼出整招。识别函数只检查最近三个键，掺入一个其他字母就会破坏这一串顺序。

最后看看规则怎样修改状态。在项目根目录新开 `node`。实验从已有锤头鲨的第一关开始，这样可以只研究一次释放，不用反复开船解锁。

```js
const { advance, initial } = await import('./game/harbor/game.ts')
const sailing = advance(initial('rescue',1,['breaker']), {type:'resume',now:0})
const cast = (s, now) => advance(s,{type:'cast',skill:'breaker',now})
const firstCast = cast(sailing,100)
const repeated = cast(firstCast,200)
const pastReef = advance(repeated,{type:'frame',now:9700})
for (const s of [sailing,firstCast,repeated,pastReef]) {
  console.log(s.elapsed, s.cleared, s.readyAt.breaker, s.nextEncounter, s.groundings)
}
```

沿着输出依次核对：

1. 第一次召唤从索引 0 开始寻找尚未经过的暗礁。索引 0 是救生圈，索引 1 才是礁石。结果 `cleared` 变为 `[1]`。这一步也把下次可用时刻设为 `100 + 10000 = 10100`，单位是局内航程毫秒。
2. 第 200 毫秒再次请求。航程已推进到 200，但当前航程小于 10100，暗礁清单和下次可用时刻都沿用上次的值。若每次按键都延长冷却，玩家连续尝试反而会一直无法召唤。
3. 第 9700 毫秒船已跨过第一个救生圈和第一块礁石，`nextEncounter` 到 2，船损中的触礁次数仍是 0。`cleared` 存的是事件索引；保留原事件表顺序，后来遇见同一索引便能跳过伤害。画面也用这份清单隐藏红礁。鲨鱼游向目标的短动画由 `cast.at` 驱动，动画掉帧不会改变清礁时刻。

**换一项条件。** 把 `cast(firstCast,200)` 改成 `cast(firstCast,10100)`，只打印这次释放后的状态。正好到期可以再发，索引 1 已经过，下一块侧礁在索引 4，于是清单应为 `[1,4]`。先写出你预期的冷却截止时刻，再对照 `readyAt.breaker`。继续做存档实验时，这两个索引和截止时刻都值得保存。

[下一节 · 刷新时该把哪些东西带走](lessons/06-save.md)
