# 6 · 刷新时该把哪些东西带走？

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
