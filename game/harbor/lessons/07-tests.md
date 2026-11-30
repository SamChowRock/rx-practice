# 7 · 把一局游戏压进几十个虚拟时刻

## 动手搭建 · 用你自己写的模块验收十关

先不要开浏览器。要证明第十关困难档也能送够人，只需给出一条合法的输入记录。所有实际按键仍然交给自己的 `advance`；测试可以决定玩家何时转向或点灯，却不能直接改乘员数。另一个问题是“暂停时有没有继续监听时钟”，它需要真的订阅 `sessions` 才能发现。

新建 `harbor.test.js`。先把边界钉住。给完左舵以后，故意不在救生圈处发帧，直接把下一帧跳到 4000。若实现偷偷用帧结束的位置，晚打舵的玩家也会接到人，这条测试就会红。

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { NEVER } from 'rxjs'
import { TestScheduler } from 'rxjs/testing'
import { initial, advance, modes } from './rules.js'
import { routes } from './routes.js'
import { combos } from './skills.js'
import { sessions } from './session.js'

function launch(level = 0, mode = '普通') {
  return advance(initial(level, mode), { type: 'resume', now: 0 })
}
test('同一帧越过救生圈，按过线时的位置接人', () => {
  function arrive(turn) {
    const s = advance(launch(), { type: 'steer', lane: -1, now: turn })
    return advance(s, { type: 'tick', now: 4000 })
  }
  assert.equal(arrive(2375).aboard, 1)
  assert.equal(arrive(3325).aboard, 0)
  const fish = advance(arrive(2375), { type: 'cast', fish: 'shark', now: 4000 })
  assert.equal(fish.cleared.length, 1)
  assert.deepEqual(advance(fish, { type: 'cast', fish: 'shark', now: 4010 }).cleared, fish.cleared)
})
test('800 毫秒的招式成功，801 毫秒超时', () => {
  for (const [gap, ok] of [[800,true],[801,false]]) {
    const ts = new TestScheduler((a,b) => assert.deepEqual(a,b))
    ts.run(({ hot, flush }) => {
      const keys = hot('a b '+(gap-2)+'ms c|', { a:'ArrowDown', b:'ArrowRight', c:'KeyA' })
      const got = []
      combos(keys, () => ts.now()).subscribe(v => got.push(v.fish))
      flush()
      assert.deepEqual(got, ok ? ['shark'] : [])
    })
  }
})
test('暂停与放弃都会释放帧来源', () => {
  const ts = new TestScheduler((a,b) => assert.deepEqual(a,b))
  ts.run(({ hot, cold, expectSubscriptions, flush }) => {
    const frames = cold('-x-x-x-x-x')
    const got = []
    sessions({ starts: hot('s', { s:{ seed:initial(0,'普通'), active:true } }),
      toggles: hot('---p---p'), docks: hot('----------d'), hides: NEVER,
      frames, moves: NEVER, now: () => ts.now(), step: advance
    }).subscribe(s => got.push([s.phase, s.t]))
    expectSubscriptions(frames.subscriptions).toBe(['^--!', '-------^--!'])
    flush()
    assert.deepEqual(got.find(v => v[0] === '暂停'), ['暂停',3])
    assert.deepEqual(got.at(-1), ['航行',4])
  })
})
```

### 把断言还原成玩家能观察到的故障

组合键测试里的 `gap-2` 很容易被误读成“允许的误差”。在 run 模式的热流图里，空格用来分隔记号，值字符本身占一帧。a 在 0，b 在 1，读完 b 时游标已在 2；要让 c 出现在 800，显式的时间段只应前进 798。若写成 800ms，实际时差是 802。这样一来，看到边界用例失败时，你可以先核对模拟输入的真实时差，再考虑修改技能规则。

再检查暂停用例的两行订阅图。第一只冷时钟在第 0 帧接通，第 1 帧送出第一拍，第 3 帧暂停结算到 3。第二只在第 7 帧重新接通，第 8 帧交付它的第一拍，所以航时为 4；第 10 帧放弃，随后的拍都不应送到游戏。试着只把第二个 ^ 移到第 6 帧，保留代码和其余断言重跑。失败信息应该指向订阅起点，航程计算没有因此改变。再把断言还原。以后如果画面数字全对却发现后台耗电，可以先重放这份寿命记录。

再把下面一段接在 `harbor.test.js` 末尾。给自动舵手的约束与人类相同：船必须花时间从上一条航道靠向下一条。策略是刚经过上一物件就给下一物件打舵，在过线的瞬间只允许发一次点灯或帧。侧礁走中线，中礁靠右，每一枚救生圈都尝试接。若以后把某两处物件排得太近，这个航行记录可能失败；此时先打印关名、难度和失败位置，区分关卡设计与结算错误。

```js
for (const [level, water] of routes.entries()) {
  for (const [mode, cfg] of Object.entries(modes)) {
    test(water.name+' / '+mode, () => {
      const points = [...water.events, ...water.gates.map(at => ({ at, lane: 0, kind: 'gate' }))]
        .sort((a,b) => a.at-b.at)
      let s = launch(level, mode)
      for (const p of points) {
        const lane = p.kind === 'reef' ? (p.lane === 0 ? 1 : 0) : p.lane
        s = advance(s, { type:'steer', lane, now:s.last })
        s = advance(s, { type:p.kind === 'gate' ? 'flash' : 'tick', now:p.at*cfg.duration })
      }
      s = advance(s, { type:'tick', now:cfg.duration })
      assert.equal(s.phase, '抵港')
      assert.ok(s.delivered >= water.goal)
      assert.equal(s.damage, 0)
    })
  }
}
```

在自己的目录运行 `node --test harbor.test.js`，应通过 33 项。做一次有意的破坏：把窗口的 `<= 800` 改成 `< 800`，确认只有招式边界那项失败，再还原。即使这 33 项全绿，也请在浏览器实际按一次键、点一次按钮、带着乘员刷新一次；前两项经过浏览器事件翻译，后一项要跨一次页面卸载。

**合上答案自己改一关。** 把第四关的第一名乘员从右舷 8% 改到左舷 10%，保持原来的回湾地形。先写出普通档的新过线时刻和新坐标应落在哪一舷，再打开页面验证。然后让“只用键盘”和“只用鼠标”的两名玩家完成同一次召唤。若你的改动需要分别修改两份清礁代码，回到第五节找出两条输入本应汇合的位置。

## 对照试玩版的整局验收

测试游戏时有三种不同的问题。第 3375 毫秒是否接到人，可以直接调用 `advance`。暂停以后时钟还有没有订阅，要观察 RxJS。玩家能否用键盘开船、刷新后按钮写的是不是「继续航行」，则要在页面上操作。本节给它们各写一条验收，让一个通过的断言只承担它能证明的事情。

## 先把一次转换钉死

在项目根目录开启新的 `node`。拿“过线前 50 毫秒才打左舵”做回归用例。这个例子不关心浏览器一秒画多少帧，直接把两次动作交给规则即可。

```js
const assert = (await import('node:assert/strict')).default
const { initial, advance, voyageStates } = await import('./game/harbor/game.ts')
const base = advance(initial('rescue'), {type:'resume',now:0})
const late = advance(base,{type:'helm',lane:-1,now:3325})
const seen = advance(late,{type:'frame',now:4800})
assert.equal(seen.nextEncounter,1)
assert.equal(seen.aboard,0)
```

断言正常返回即可。单验 `aboard === 0` 还不够：如果误删整段遇险点结算，乘员也会是 0。第一条断言要求游戏确实经过并消费了这个事件。把 3325 改为 2375 后重跑，乘员断言应该失败，实际值会变成 1。这说明这组输入能区分“提前操舵”和“来不及”的两种实现结果。

## 用虚拟时间证明时钟真的停了

在上面的例子里增加 100 个 `frame` 动作，仍不能证明暂停时取消了时钟订阅，因为那些动作是你自己造的。接下来用 `TestScheduler` 排好所有输入，让它同时记录每个源被接通和撤掉的时刻。每个横线占一个虚拟时间单位，`run` 中默认对应 1 毫秒。`hot` 给操作指定全局时刻；`cold` 在每次被订阅后才开始自己的时间线。

```js
const { NEVER } = await import('rxjs')
const { TestScheduler } = await import('rxjs/testing')
const time = new TestScheduler((actual,expected) => assert.deepEqual(actual,expected))
time.run(({hot,cold,expectSubscriptions,flush}) => {
  const frames = cold('--f---f---f')
  const start = hot('s', {s:'rescue'})
  const hide = hot('----h-h')
  const resume = hot('----------p')
  const dock = hot('---------------d')
  const events = []
  const reader = voyageStates(start,resume,hide,NEVER,frames,()=>time.now(),NEVER,NEVER,dock)
    .subscribe(s => events.push([time.now(),s.phase,s.elapsed]))
  expectSubscriptions(frames.subscriptions).toBe(['^---!', '----------^----!'])
  flush()
  console.log(events)
  assert.deepEqual(events, [
    [0,'sailing',0], [2,'sailing',2], [4,'paused',4],
    [10,'sailing',4], [12,'sailing',6]
  ])
  reader.unsubscribe()
})
```

顺着时间线读两遍。第一遍只看输出：第 4 毫秒隐藏后航程冻结在 4，第二次隐藏没有让船启动；第 10 毫秒按继续，第 12 毫秒航程为 6。第二遍看带 `^` 和 `!` 的断言：第一段订阅从 0 至 4，第二段从 10 至 15。哪怕有人在下游过滤所有暂停帧，让输出看起来完全正确，只要时钟仍一直连着，订阅区间就会失败。

**移动一个输入做预测。** 将返回出港的 `d` 提前到第 11 毫秒。第 12 毫秒那条输出应该消失，第二段订阅应该变成 `----------^!`。只改输入跑一次，读断言失败时的实际结果；再把两处预期一起改好。调试时，状态不对就查动作和累计函数，输出全对而订阅区间不对就查切换、完成和退订。

## 验收一条关卡，为什么要合并两张事件表？

退出提示符，在根目录运行：

```sh
node --test game/harbor/game.test.ts game/harbor/campaign.test.ts
```

打开关卡测试的第一组用例，任选一种难度。它为每一关准备一名能按时操舵的玩家，做法如下。[关卡测试源码](../campaign.test.ts)

1. 从 `stage.route` 取救生圈和暗礁。遇见救生圈就选它所在的航道；遇见中线暗礁就去左舷，侧礁则回中线。
2. 从 `voyageGates(s)` 取**这一张海图**的航标，给每座添加“去中线并点灯”的动作。两种事件的 `at` 都是 0 到 1 的航程比例，合并后用同一个排序即可。如果先做完所有救援再批量点灯，前几座窗口早就关了。
3. 上一步结束后的下一毫秒下舵，到目标时刻 `at × duration` 再推进或点灯。这个时间差给了船转弯的机会。最后送到港帧，同时断言 `phase === 'arrived'` 和 `delivered >= goal`。到港还能欠交乘员，第一条无法替代第二条。
4. 逐关做一次日志往返，核对成绩和难度。重复三种难度，能覆盖同一地理位置在不同时间被经过的情况。这项测试模拟的是已知所有事件的玩家，操作舒适度仍需试玩观察。

## 最后一段留给浏览器

打开[试玩页](../play.html)，从出港页预览一张尚未解锁的地图，按空格后刷新。应仍是原来的可玩关卡。若你已经解锁全部关卡，直接从下面的救援开始即可。这个操作同时经过下拉框、键盘监听和本地写入条件；直接调用 `initial('rescue', 10)` 跑不出这种页面问题。

选首关启航，接到第一名乘员，在新获得的锤头鲨按钮上点击一次。海图应移除一块红礁，舵台应显示冷却，展开「航海日志与教学」应看到来自按钮的召唤记录。接着刷新，检查恢复在暂停态，点击继续后还有乘员，礁石继续保持清除。只有最后这个操作涉及真实页面重新加载。若纯规则断言通过、按钮却仍显示「未获得」，沿 `subscribe(render) → learned → button.disabled` 读下去；若解锁当场正确、刷新后才消失，则回看 `storeVoyage → readLogbook`。

**迁移题。** 在自己的练习版本调整第四关一处救生圈的航程比例，先用纸笔写出普通难度下的新过线时刻，再用上述关卡测试确认三种难度都可通关。运行 `node game/build.mjs` 后刷新试玩页，核对第 4 关预览中的救生圈位置。若只改源码、忘了重新打包，Node 的结果会更新，独立 HTML 仍然展示旧位置。[遇险点配置](../campaign.ts) · [打包入口](../../build.mjs)

[返回雾港引航课程目录](../../README.md#雾港引航)
