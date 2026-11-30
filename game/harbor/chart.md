# 同一座航标，换个难度该几点灯？

打开[雾港引航](play.html)，在「出港准备」预览第 4 关「折返水道」。北汊口和回湾渡都在海图左侧，船要绕过右边的半岛才能抵达。切换简单和困难，注意第一座航标仍在原处，绿色光圈的大小却变了。还没解锁这一关也能做这个观察。

假设你给普通难度录了一条指令：“启航后第 6750 毫秒点灯”。把这条指令原样交给简单难度，会提前、正中，还是迟到？我们用游戏自己的函数算一遍，再看看 RxJS 怎样驱动画面。

## 海图上的位置如何变成时间

第 4 关的第一座航标在航线全长的 15%。简单难度走完全程需要 54000 毫秒，船到达标心的航程时刻是 `54000 × 0.15 = 8100` 毫秒。6750 毫秒点灯，距标心还差 1350 毫秒。这个距离甚至超过了游戏的 1250 毫秒接近范围，游戏只提示「航标还远」，航标仍待通过。以下实验都从静止的中线启航，全程使用普通航速。

在项目根目录打开 Node.js 24+ 的 `node` 提示符，依次粘贴本页代码。先让三艘船在同一时刻点灯。

```js
const { initial, advance, voyageGates, voyageRules } = await import('./game/harbor/game.ts')
const depart = difficulty => advance(initial('rescue', 4, [], difficulty), { type: 'resume', now: 0 })
for (const difficulty of ['easy', 'normal', 'hard']) {
  const boat = depart(difficulty)
  const center = voyageGates(boat)[0] * voyageRules(boat).duration
  const after = advance(boat, { type: 'flash', now: 6750 })
  console.log(difficulty, center, after.marks[0] ?? '待通过', after.score)
}
```

| 难度 | 到达第一座标心 | 第 6750 毫秒能看到什么 |
|---|---:|---|
| 简单 | 8100 | 待通过，0 分 |
| 普通 | 6750 | 正中，150 分 |
| 困难 | 5400 | 第一座已漏标，0 分 |

困难档有效窗口只延伸到 `5400 + 650 = 6050` 毫秒。即使启航后一直没有动画帧，点灯动作也会先把航程推进到 6750，补记第一座漏标，然后才尝试对当前目标点灯。试着把循环里的 `now: 6750` 换成 `now: center`。三条船这次都应得 150 分。如果换难度后连标心都对不上，可以先检查判分和绘图用的是否是同一关的 `voyageGates` 和同一难度的 `duration`。[航行规则](game.ts)

## RxJS 的一次通知，怎样落到一个像素上？

在同一个 Node 会话继续。这里把浏览器的动画帧和按钮都换成手动发送的动作，用和游戏相同的 `scan(advance, ...)` 累计状态。观察者打印船头坐标和分数，浏览器里的观察者会把它们画出来。

```js
const { Subject, scan } = await import('rxjs')
const { waters, survey } = await import('./game/harbor/waters.ts')
const track = survey(waters[3].waypoints)
const actions = new Subject()
const sub = actions.pipe(scan(advance, depart('normal'))).subscribe(s => {
  const fraction = s.elapsed / voyageRules(s).duration
  const [x, y] = track.position(fraction)
  console.log(s.elapsed, [Math.round(x), Math.round(y)], s.score)
})
actions.next({ type: 'frame', now: 6749 })
actions.next({ type: 'flash', now: 6750 })
actions.next({ type: 'frame', now: 6751 })
sub.unsubscribe()
```

看最后一列：依次是 0、150、150。三行的船头坐标取整后都是 `[283, 98]`，这三次通知却有一次改变了分数。如果你用“船有没有移到下一个整数像素”来决定是否刷新整个界面，计分牌就可能错过这次点灯。游戏用 `merge` 接入动画帧和玩家动作，`scan` 产出每次动作之后的状态，渲染函数从该状态分别读取船位和分数。[订阅和渲染入口](main.ts)

`track.position(0.15)` 怎样找到弯道上的点？`survey` 把相邻航路点之间的曲线各取 24 段，算出从起点走到每个采样点的累计长度。查询 15% 时，先算目标距离，再找到夹住它的两个采样点，在两者之间插值。这样，长直道占用的航行时间会比短弯道更多。上面的船一直居中，所以直接用中线坐标即可。换舷时，实际画面还会把 `steering(s).position` 交给 `lanePosition`，沿当前曲线的侧方向偏移。即使船头在折返段朝西，左舷也跟着船头转。[海图测量](waters.ts)

## 切关、换难度和推进一帧，分别要重画什么？

Canvas 2D 的主画布每帧先用 `drawImage` 贴回底图，再画待处理的救生圈、暗礁、航标、船和尾迹。底图保存在另一张内存画布里，包含海岸、港口和虚线航道。这样船开过后，旧船位会被底图覆盖，海岸也无需逐帧重新描边。

回到「出港准备」做两次对照。先从第 4 关切到第 7 关「逆流弯」，港口换成回流渡和上游埠，曲线和底图都会重新生成。然后保持第 7 关，来回切换简单和困难。两次预览共用底图，但活动航标的光圈要按当次规则重画。它的半径是 `点灯窗口 ÷ 全程时长 × 航线总长度`，单位从毫秒换成了海图上的逻辑像素。如果把绿色光圈也烘进底图，哪一次操作最容易露出问题？就是同关换难度：判分窗口已经变了，画面却还在提示旧范围。[Canvas 2D 绘制](chart.ts)

输入 `.exit` 退出 Node。在根目录运行 `node --test game/harbor/campaign.test.ts`，前三条测试分别用简单、普通和困难走完十关，并核对通关分数与保存的难度。还想试试玩家输入在什么时候会失效，可以接着做[手挫技能与存档实验](campaign.md)。
