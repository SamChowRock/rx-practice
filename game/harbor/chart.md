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

## 把弧长表摊开，自己算出一次插值

如果给折线的每一段相同的时间，短段会开得慢，长段会突然加速。先在纸上看一条简化航线，采样点为 (0,0)、(30,0)、(30,40)。它的累计长度表为 0、30、70。走完全程的一半是 35 个长度单位，已经越过第一个拐点，还要沿第二段走 5。第二段应取 `(35 − 30) / (70 − 30) = 0.125`，所以坐标是 (30,5)。按点的序号取中点则会停在 (30,0)。实际游戏先沿平滑曲线采样，得到的点更多，查表方法相同。

在项目根目录新开一个 `node` 会话。下段同时取两条实际航线一半处的坐标、行进方向和左舷位置。Canvas 的 x 轴朝右，y 轴朝下。先按这个坐标系猜一猜，从屏幕右侧开向左侧时，左舷大致会落在屏幕上方还是下方。

```js
const { survey, waters } = await import('./game/harbor/waters.ts')
for (const level of [2, 7]) {
  const track = survey(waters[level - 1].waypoints)
  const [x,y] = track.position(.5)
  const [nextX,nextY] = track.position(.503)
  const [leftX,leftY] = track.lanePosition(.5,-1)
  console.log(level, '前方', Math.sign(nextX-x), Math.sign(nextY-y),
    '左舷偏移', Math.round(leftX-x), Math.round(leftY-y))
}
```

看每行最后一个数。第 2 关为负，第 7 关为正。同一个「左舷」随着船的朝向旋转。源码取前后相邻点算出切线方向 `angle`，沿法线 `(-sin(angle), cos(angle))` 平移，再用舷位的正负选边。出发和靠岸处，`taper` 逐渐把偏移量收回到零，于是三条航道能接到同一个码头。

## 一次绘制中的四个坐标

跟着 `chart(canvas)` 返回的绘制函数，从 `drawImage` 读到 `ship`。一帧里先用到航程比例 f，再用到船头 p、前采样点 fore、后采样点 aft。它们各有一个会露馅的操作。

| 试一次 | 应当观察到 | 对应的计算 |
|---|---|---|
| 在出港页从第 4 关预览第 7 关 | 港口、海岸和航标一起换位置 | 按关卡索引重建 `survey` 和底图 |
| 启航后保持居中 | 船头沿虚线推进 | `f = elapsed / duration`，取中线的 `lanePosition` |
| 打左舵，半途再打右舵 | 船在一条连续弧线上回转 | 以当前横向位置求 p，以当前横向速度估算前后约 20 毫秒的 fore、aft，两点连线决定船头角度 |
| 转弯中暂停，再继续 | 暂停处的尾迹留住，继续后逐渐消散 | 绘图闭包保存船尾采样，按局内航程每隔至少 45 毫秒取样，只留下最近 1200 毫秒 |

画布按 840 × 460 的逻辑单位作图，实际位图宽高各乘二，再用 `scale(2,2)` 设定画笔。窗口变窄时 CSS 会缩放整张画布。接人判定使用船在航道上的横向位置和过线时刻，所以在窄屏上靠左接人，仍能重放出和宽屏相同的结果。

回看一个真实的绘图故障：假设船能正确接人，但左舵时船头仍朝着中线的切线方向。前一节的 `steering` 实验能证明转舵速度确实变化了；此时到 `chart.ts` 检查 fore、aft 的横向偏移是否都误用了同一个位置。把症状拆成“状态变了吗”“坐标投影用它了吗”，就能缩小排查范围。[绘图实现](chart.ts)

## 自己画两帧，看一艘船怎样留下重影

打开试玩页但先不启航。在**浏览器开发者工具的 Console** 运行下面这段。这里需要浏览器的 Canvas 2D 环境。它在页面顶部添加一张小画布，和游戏用的海图各自独立。两张画布的尺寸都是 240 × 80，一张留作底图，一张给你看。

```js
const paper = document.createElement('canvas')
paper.width = 240
paper.height = 80
const ink = paper.getContext('2d')
ink.fillStyle = '#153e49'
ink.fillRect(0, 0, 240, 80)
ink.strokeStyle = '#97beb1'
ink.beginPath()
ink.moveTo(20, 60)
ink.lineTo(220, 20)
ink.stroke()

const practiceCanvas = paper.cloneNode(false)
document.body.prepend(practiceCanvas)
const pen = practiceCanvas.getContext('2d')
function paintBoat(x, y, angle, restoreSea = true) {
  if (restoreSea) pen.drawImage(paper, 0, 0)
  pen.save()
  pen.translate(x, y)
  pen.rotate(angle)
  pen.fillStyle = '#ffc670'
  pen.beginPath()
  pen.moveTo(10, 0)
  pen.lineTo(-7, -5)
  pen.lineTo(-7, 5)
  pen.closePath()
  pen.fill()
  pen.restore()
}
paintBoat(70, 50, 0)
paintBoat(170, 30, -.4, false)
```

此时能看到两只金色三角形。第二次调用只在新位置涂了一次，第一只船的像素仍在。现在单独执行 `paintBoat(170, 30, -.4)`，旧船才消失，底下那条线也保留下来。这样可以具体解释主画布每帧为什么要先 `drawImage(atlas.base, ...)`。若改用 `clearRect` 清屏，还需要另一步把海岸和航道重新铺回去。

再看船头。三个顶点都围绕局部原点写，尖端朝 x 正方向。`translate` 把局部原点搬到船位，`rotate` 允许三角形绕这个原点改变朝向；因此 `paintBoat(170, 30, Math.PI)` 会在相同位置掉头。`save` 和 `restore` 将本次平移和旋转限制在这艘船的绘制内。最后运行 `practiceCanvas.remove()` 收走小画布。这两帧只练绘制，真正游戏何时交付新坐标，仍由前面实验里的状态流决定。

[下一节 · 从接人到自动获得技能](campaign.md)
