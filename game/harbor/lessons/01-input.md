# 1 · 点一下「启航」，谁开始接收输入？

## 动手搭建 · 先让两种输入说同一种话

这七节共用你自己的目录。最后的作品用 Canvas 2D 画十条水道，靠舵位接人、在航标交接，达成成就后能用按钮或组合键召唤鱼。先做最小的一步：按左键和点左舷按钮时，页面都显示同一条动作。此时还不需要船，也不用下载成品源码。

在终端用 Node.js 24+ 建一个空工程。后面写到的文件都放在这里。esbuild 会把浏览器读不懂的包名解析到本地安装的 RxJS，并在保存文件后重新构建。

```sh
mkdir my-harbor
cd my-harbor
npm init -y
npm pkg set type=module
npm install rxjs@7.8.2
npm install -D esbuild@0.25.1
npm pkg set 'scripts.dev=esbuild main.js --bundle --outfile=bundle.js --servedir=. --serve=127.0.0.1:8080'
```

新建 `index.html`。选择框留给出港设置，画布用固定的逻辑坐标；手机缩小时只改变显示宽度。把按钮放在画布外面，浏览器本来就支持用 Tab 键找到它们。

```html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>我的雾港</title>
<style>
  body { max-width: 50rem; margin: 2rem auto; padding: 0 1rem; font: 1rem/1.6 system-ui }
  canvas { display: block; width: 100%; background: #123b49; margin: 1rem 0 }
  button, select { font: inherit; margin: .2rem }
</style>
<h1>我的雾港</h1>
<label>航线 <select id="route"><option value="0">西湾首航</option></select></label>
<label>难度 <select id="mode"><option>简单</option><option selected>普通</option><option>困难</option></select></label>
<button id="start">启航</button><button id="pause">暂停 / 继续</button><button id="dock">放弃本局</button>
<canvas width="800" height="400" aria-label="航线与船位"></canvas>
<p id="status">待出港</p>
<div id="helm">
  <button data-code="ArrowLeft">左舷</button><button data-code="ArrowUp">中线</button>
  <button data-code="ArrowRight">右舷</button><button data-code="Space">点灯</button>
</div>
<div id="fish"></div>
<script src="./bundle.js"></script>
</html>
```

### 先用一张表决定键盘该交付什么

只看界面上的“左舷”二字，至少有两种合理规则：向左移动一个单位，或把目标设成左舷。先做一个能区分两者的实验：船现在在右舷，点一下左舷按钮，你希望目的地是中线还是左舷？动手版选择直接指定左舷。因此动作带的是目标值 −1，第二次点击同一按钮仍然得到 −1。等船平滑转弯时，再单独计算它的实际位置。如果在按钮里直接改船的画布坐标，键盘就得重新实现相同的移动逻辑。

| 输入 | 浏览器带来的信息 | 这一步应该交给舵台的动作 |
|---|---|---|
| 单击左舷 | click 的目标按钮带 data-code | steer，目标 −1 |
| 在画布区域按一下 ← | keydown 的 code 是 ArrowLeft | 同一个 steer |
| 按住 ←，系统又发了一次 keydown | code 相同，repeat 为 true | 无 |
| 难度框里按 ← | code 相同，事件来自 select | 无，保留下拉框自己的交互 |
| 按一下 ↓ | code 是 ArrowDown，今后招式要用 | 键盘流保留此键，舵台暂时无动作 |

从最后一行往回读代码会更容易：keys 是游戏接受的物理按键，helm 才是能够直接执行的操舵或点灯命令。若在 keys 里把所有不能转舵的键一律扔掉，第五节无论怎样监听都拼不出 ↓ → A。反过来，若在 helm 里保留每个字母，规则层就会收到没有定义的动作。

新建 `controls.js`。先问“哪些浏览器事件应该进入游戏”。例如按住方向键会产生重复的 keydown，选择难度时也要用方向键。入口过滤掉这两种情况。键盘和按钮各自提取一个字符串，合并以后才翻译成动作。一旦进入结算层，鼠标玩家和键盘玩家就遵循同一条规则。

```js
import { fromEvent, merge, filter, map, share } from 'rxjs'
export const el = id => document.getElementById(id)
export const clicks = id => fromEvent(el(id), 'click')
const lanes = { ArrowLeft: -1, ArrowUp: 0, ArrowRight: 1 }
const accepted = [...Object.keys(lanes), 'ArrowDown', 'KeyA', 'KeyP', 'Space']
export const keys = fromEvent(document, 'keydown').pipe(
  filter(e => !e.repeat && !e.target.closest?.('select,input,textarea')),
  filter(e => accepted.includes(e.code)),
  filter(e => !(e.code === 'Space' && e.target.closest?.('button'))),
  map(e => { e.preventDefault(); return e.code }),
  share()
)
const buttons = clicks('helm').pipe(map(e => e.target.closest('button')?.dataset.code))
export const helm = merge(keys, buttons).pipe(
  filter(code => code in lanes || code === 'Space'),
  map(code => code === 'Space' ? { type: 'flash' } : { type: 'steer', lane: lanes[code] })
)
```

新建 `main.js`。这是本节完整的入口文件。

```js
import { el, helm } from './controls.js'
helm.subscribe(action => { el('status').textContent = JSON.stringify(action) })
```

运行 `npm run dev`，打开终端显示的本机地址。点「左舷」，再点画布并按 ←，两次都应显示 `{"type":"steer","lane":-1}`。按 ↓ 此时不会给舵，它留给第五节的招式。若方向键移动了下拉框，先把焦点移回画布区域。后续每节保存后刷新同一地址；中断学习后回到这个目录再运行同一条命令。

### 页面没反应时，沿一条左舵指令查三站

页面显示的是最后一条动作。连点两次左舷，两次字符串相同，肉眼无法分辨是按钮失效，还是已经收到两次。先在 `main.js` 的订阅回调里临时加入 `console.count('收到动作')`。单击一次再按一次 ←，控制台应从 1 变成 2。切到难度框再按 ←，计数应保持 2。这样“输入被过滤”也有了可检查的结果。

如果计数始终为零，在开发者工具的网络面板刷新页面，先确认 bundle.js 加载成功。接着在控制台执行 `document.querySelector('[data-code="ArrowLeft"]').click()`。能看到计数，说明从按钮、merge、动作翻译到 subscribe 的公共路径是通的；问题范围已经缩到键盘分支。把光标移出难度框，在 `filter(e => accepted.includes(e.code))` 那一行设断点再按键，检查当前 e.code 和 e.repeat。若程序连断点也没到，往前看焦点过滤；若断点到了却不显示，往后看 lanes 的键名和最终的 map。

给自己留一个不用看答案的改动：在舵台加一枚“回中线”按钮，让它与 ↑ 有同样效果。只给新按钮写一个与现有中线相同的 data-code，再用计数确认一次点击只交付一次动作。它之所以自动生效，是因为 click 在按钮上发生后冒泡到 helm 容器，容器上的监听会用 closest 找到实际按钮；这里无需为每个子按钮单独订阅。

## 对照试玩版的输入

下面的实验可在另一个终端进入教程仓库运行。后续标有“对照试玩版”的段落也使用仓库里的 TypeScript，自己的小游戏只需跟做每节开头的“动手搭建”。

在[离线游戏](../play.html)选择第 1 关、普通难度。先点「启航」，马上按一下左方向键。注意两个反馈发生的先后：舵台先选中「左舷」，随后船才逐渐靠向左边。前一个变化只需要一次按键，后一个变化需要时间经过。我们先搭出能表达这两件事的输入流，第 3 节再让船真正转弯。

## 从浏览器事件提取游戏需要的东西

点击事件携带目标元素、鼠标坐标等信息。游戏按钮却有三种含义：待出港时开始一局，航行时点灯，暂停时继续。打开浏览器入口，先读 `primary()` 的三个分支，再往上读 `start()`。第一次点击会把初始状态送进 `start$`；进入航行后再次点击，会给 `flash$` 送一个通知。按钮仍是页面上同一个按钮，含义取决于当时的 `phase`。[浏览器接线](../main.ts)

这里的 `Subject` 可以从两边看：事件回调拿着它调用 `next`，把通知送进去；游戏订阅它，取得从订阅时刻起发生的通知。普通的 `Subject` 不保存以前的按键。方向键处理还有一步，将当前目标航道加一或减一，限制在 -1、0、1，再发给 `helm$`。直接点击「左舷」则发出 -1。这样下游处理的是目标航道，鼠标和键盘都能驱动它。

## 先接一条线，再把时钟接进来

在项目根目录使用 Node.js 24+，安装过依赖后运行 `node`。每节从一个新的 Node 会话开始，本节内按顺序粘贴。下面的 `now` 代替浏览器的 `performance.now()`，可以让一个按键恰好发生在两帧之间。

```js
const { Subject, merge, map, scan } = await import('rxjs')
const { advance, initial } = await import('./game/harbor/game.ts')
const frame = new Subject()
const helm = new Subject()
let now = 0
const actions = merge(
  frame.pipe(map(() => ({ type: 'frame', now }))),
  helm.pipe(map(lane => ({ type: 'helm', lane, now })))
)
const audit = actions.subscribe(a => console.log(a.type, a.now))
now = 16
frame.next()
now = 21
helm.next(-1)
now = 32
frame.next()
audit.unsubscribe()
```

输出依次是 `frame 16`、`helm 21`、`frame 32`。读一遍 `merge` 里面的两条支路：两者都可以主动发出动作。倘若改为只在每次绘图时读取“最新方向”，第 21 毫秒就不会有独立的动作可供规则结算。一个按下又反向的过程甚至可能被压缩成最后一个目标。

现在给动作流接上 `scan`。它把上次返回的状态交给下一次调用；多个动作靠这个返回值前后衔接。下面重新从时刻 0 启航，故意将浏览器时钟拨回 0，代表一场独立实验。

```js
now = 0
const seed = advance(initial('rescue'), { type: 'resume', now })
const game = actions.pipe(scan(advance, seed)).subscribe(s => {
  console.log(s.phase, s.elapsed, s.lane, s.turn.at)
})
now = 16
frame.next()
now = 21
helm.next(-1)
now = 32
frame.next()
game.unsubscribe()
```

| 收到动作 | 局内航程 elapsed | 目标 lane | 这次转舵的起点 turn.at |
|---|---:|---:|---:|
| 第一帧 | 16 | 0 | 0 |
| 左舵 | 21 | -1 | 21 |
| 下一帧 | 32 | -1 | 21 |

这里有两个容易在实现时碰到的细节。首先，给 `scan` 提供初始值，并不会单独输出这个初始值。页面开航时就需要显示「航行中」，因此真实实现用 `concat` 先交付一个带当前时刻的 `resume` 动作，再订阅帧、点灯、操舵和技能。其次，动作发生时要先算到该时刻，再安装新的舵向。否则 16 到 21 毫秒之间的一段旧航程，会被误算进新转弯。[航行流与状态更新](../game.ts)

## 自己补上 `scan` 里面的三行

先只支持帧和舵，自己实现一个最小的累计函数。它需要记住上一个时刻和目标航道。若你写成每收到一次通知就让航程加 16，连续两次同步按键也会把船凭空往前推 32 毫秒。下面用同一时刻连续打两次舵来挑出这个错误。

```js
function steerOnly(previous, action) {
  const delta = action.now - previous.last
  const lane = action.type === 'helm' ? action.lane : previous.lane
  return { last: action.now, elapsed: previous.elapsed + delta, lane }
}
const minimal = actions.pipe(scan(steerOnly, {last:0,elapsed:0,lane:0}))
  .subscribe(s => console.log(s.elapsed,s.lane))
now = 21
helm.next(-1)
helm.next(1)
now = 32
frame.next()
minimal.unsubscribe()
```

三行应为 `21 -1`、`21 1`、`32 1`。第二次打舵时，时间差为零，目标仍可以改变；下一个帧动作没带航道，沿用上次的 1。这个小函数假定时钟单调向前，只有一种航速。翻回真实的 `advance`，就能给多出来的代码找到出处：它先将负时间差限制为零，按冲刺剩余量算本次能走多远，再限制船不会越过终点。读者可以从这三行开始，一条规则一条规则地往回加。

**自己改一次。** 重跑使用 `advance` 的那段，把 `helm.next(-1)` 移到第 32 毫秒的 `frame.next()` 后面。你应看到第 32 毫秒先产生一份居中状态，随后同一时刻再产生一份左舵状态。时间戳相同，两个同步调用仍有先后。这一点也会决定压在救生圈边缘换道时能不能接到人。

[下一节 · 暂停和重开分别收走什么](02-lifetime.md)
