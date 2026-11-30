# 7 · 把一局游戏压进几十个虚拟时刻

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
