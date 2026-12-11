# RxJS 学习问答

可以从眼前的问题读起。刚接触 RxJS，可以先看[一项读数怎样送来](#question-1)。写过管道后，试试[两种功能该在哪里分开](#question-3)。遇到选型或参数，可以直接看[怎样找到操作符](#question-11)和[为什么这里要传函数](#question-12)。初次跑例子，请在项目根目录用 Node.js 24 或更高版本执行 `npm ci`，再输入 `node`。

<a id="question-1"></a>

## 第一问 · 什么是流？RxJS 怎么处理流和普通值？

**问**　在编程里，什么是「流」？哪些东西被设计成流，哪些东西可以看成流？RxJS 怎样看待这些流，又怎样处理本来不是流的东西？

**答**　温度计连续测了三次，读数依次是 `20°C → 20°C → 23°C`。问「现在几度」，答案是 `23°C`。如果要求「每测一次就记一笔」，就该记三笔。两个 `20°C` 来自两次测量，各算一笔。这些读数按先后一笔笔交给记录程序，就构成了一条温度读数流。

**流是一种逐项交付数据或事件的方式。** 拿到一项就可以处理一项。箭头只表示先后，三项可以隔几秒到来，也可以在同一次调用里连续交付。

- **被设计成流，看接口怎样给你数据。** 比如用 Node.js 的 `fs.createReadStream` 读温度日志，程序可以拿到一块文件内容就开始处理。一项是一块内容，一块里可能有好几条读数。
- **可以看成流，看你想观察什么。** 比如按钮提供点击监听。你把「发生了一次点击」当作一项，监听期间的一次次点击就可以看成一条事件流。没人点的时候，这条流可以一直开着。

**RxJS 用 `Observable`（可观察对象）表示一个可以订阅的来源。** 你调用 `subscribe(fn)`，每收到一项，RxJS 就拿这一项调用一次 `fn`。接上 Node.js 文件读取流可以用 `from(fileStream)`，收到的是文件块。接上按钮可以用 `fromEvent(button, 'click')`，收到的是订阅后的点击事件。已有的 Promise 也可以用 `from(promise)` 接入，成功时送出一次结果并结束，失败时发出错误通知。

普通值也可以作为一项。比如 `of(23)` 只发一次数字 `23` 就结束了。手里有一批历史读数时，你还可以决定「一项」有多大。在项目根目录运行 `node`，粘贴下面的代码，留意标着「单次读数」和「一批读数」的行。

```js
const { from, of } = require('rxjs');
const readings = [20, 20, 23];

from(readings).subscribe(value => console.log('单次读数', value));
of(readings).subscribe(value => console.log('一批读数', value));
```

`from(readings)` 按顺序发出数组里的每个元素。`of(readings)` 把传给它的整个数组作为一项发出。两次订阅都在发完后结束。`console.log` 共打印四行。

```text
单次读数 20
单次读数 20
单次读数 23
一批读数 [ 20, 20, 23 ]
```

如果想继续收到温度计下一次测出的值，就需要接上温度计报告新测量的事件。

**留给你判断**　如果把 `readings` 换成空数组 `[]`，`from(readings)` 和 `of(readings)` 各会让打印函数执行几次？

[接着动手 · 用历史和新日志做提醒](book/00.md)

<a id="question-2"></a>

## 第二问 · 一条流的不同状态也能变成不同的流吗？

**问**　在 reactive 设计思路中，很多东西都被「流」化了。甚至一个「流」的不同状态都可以演变成不同的「流」。对吗？

**答**　对。**一个状态可以是流里的一项。你也可以根据状态或状态的变化，从原来的流派生出新的流。** 「派生」就是给已有的流指定规则，得到另一条可以订阅的流。规则取决于接收者想在什么时候收到什么。

沿用温度计，假设达到 `30°C` 就算高温。记录器要保存每一笔高温读数，报警器只在从正常进入高温时响一次。表中从左到右是五次测量，`—` 表示这一次没有给相应的接收者发通知。

| 温度计读数 | 20°C | 31°C | 32°C | 25°C | 33°C |
| --- | --- | --- | --- | --- | --- |
| 每次测量的状态 | 正常 | 高温 | 高温 | 正常 | 高温 |
| 高温记录器收到的读数 | — | 31°C | 32°C | — | 33°C |
| 报警器收到的提醒 | — | 响一次 | — | — | 响一次 |

看 `32°C` 这一列。这次仍是高温，记录器要再添一笔。上一笔 `31°C` 已经是高温，所以报警器保持安静。到 `33°C` 那一列，上一笔是正常的 `25°C`，报警器就又响一次。

在 RxJS 里，用 `map` 把每笔读数换成「正常」或「高温」，就得到一条状态流，两个状态都可以留在里面。给记录器的流可以直接用 `filter` 从原始读数里挑出高温。给报警器的流则要比较相邻两笔，只在上一笔低于 `30°C`、这一笔达到或超过 `30°C` 时发出提醒。

如果你说的「状态」指流本身的完成或报错，RxJS 用 `complete` 或 `error` 通知订阅者，这次订阅随之结束。需要把这些通知也当作数据来分类时，可以用 `materialize()` 把通知转换成下游能收到的值。

**留给你判断**　假如报警器打开后收到的第一笔就是 `32°C`，你还需要知道什么，才能断定「刚从正常进入高温」？

[接着动手 · 把日志解码，再决定哪一行应显示](book/03.md)

<a id="question-3"></a>

## 第三问 · 怎么看出哪一段值得提取成公共 Observable？

**问**　我知道 Observable 像变量一样可以重复使用，但很难形成这种抽象思维。怎样理解得更深一些，以后遇到需求时能想到提取公共部分？

**答**　你已经会给一个中间结果起名字。在 RxJS 里，可以再往前想一步。「这一次测量算高温吗？」有一个答案。「每测一次，都告诉我温度和它算不算高温」也可以有一个名字。后者可以命名成 `readingsWithStatus$`。这句话说清了订阅者什么时候会收到一项，以及每一项里有什么。

沿用记录器和报警器。先假设有人替你准备数据，分别替两个功能说一句「我需要什么」。

- 记录器要保存每一笔高温。它需要知道这次是否高温，还要拿到具体温度。
- 报警器要在从正常进入高温时响一次。它需要知道相邻两笔各自是否高温，恢复正常的那一笔也得保留。

两者都要判断「这笔是否高温」。把每笔温度和判定一起交出来，就能让两个功能从这里分开。记录器挑出高温的项。报警器用 `pairwise()` 从第二笔起把上一笔和当前这笔配成一对，再挑出从正常进入高温的那一对。在项目根目录新开 `node` 可以跑下面的例子。

```js
const { from, map, filter, pairwise } = require('rxjs');

const readingsWithStatus$ = from([20, 31, 32, 25, 33]).pipe(
  map(temperature => ({ temperature, hot: temperature >= 30 }))
);

const hotReadings$ = readingsWithStatus$.pipe(filter(reading => reading.hot));
const highTempAlerts$ = readingsWithStatus$.pipe(
  pairwise(),
  filter(([previous, current]) => !previous.hot && current.hot)
);

hotReadings$.subscribe(reading => console.log('记录', reading.temperature));
highTempAlerts$.subscribe(([, current]) => console.log('报警', current.temperature));
```

```text
记录 31
记录 32
记录 33
报警 31
报警 33
```

**练习找分叉点时，遮住上游，只看你准备提取的那条流实际会发什么。** 假如把「只发高温读数」提给两个功能共用，两边就只看见 `31、32、33`。现在从原始输入里删掉 `25`，这条高温流仍然发 `31、32、33`，报警器却应该从响两次变成只响一次。公共流把报警器需要区分的两种情况变得一模一样，所以这次应当在过滤之前分开。换成两支独立的温度计，如果重复的只有「达到 30°C 算高温」这一条判断，提取一个 `isHot(temperature)` 函数就够了。

**复用定义和共享一次执行也要分清。** 上面两个功能都拿 `readingsWithStatus$` 接着写自己的 `pipe`。写到这里，两条处理规则已经定义好了。两个功能各自调用 `subscribe` 时，`from(数组)` 会各读一遍五笔数据，所以 `map` 的回调执行十次。若换成实时采集，要求两个同时在线的功能只启动一次设备监听，这时就要让它们共享同一次上游订阅。

**留给你判断**　搜索框有两个功能。一个显示去掉首尾空格后的字数，一个用去掉首尾空格的词搜索，至少两个字才发请求。用户先输入 `' 猫 '`，再输入 `' 猫粮 '`。你会把公共流提取到哪一步，让两个功能都拿得到自己需要的信息？

[接着动手 · 只让两个面板共用一份上游工作](book/08.md)

<a id="question-4"></a>

## 第四问 · 什么是冷 Observable 和热 Observable？不同场景怎么选？

**问**　RxJS 中的「冷」和「热」是什么意思？如何在不同场景中应用？

**答**　上一问里，两个功能订阅了同一个变量，五笔读数却被遍历了两遍。区分冷和热，可以看**第二次订阅会启动一份独立的工作，还是接入同一份正在进行的工作**。

- **冷 Observable** 为每次订阅独立产生数据。比如 `from(数组)` 会为每位订阅者重新遍历数组，`interval(1000)` 会为每位订阅者启动自己的计时器。每个人都有自己的起点。如果每次订阅都重新查询当前温度，两次查询还可能得到不同的读数。
- **热 Observable** 让订阅者接入同一个产生数据的过程。比如同一支温度计持续上报读数，两块屏幕可以同时收到同一次测量。这个过程可以早已在运行，也可以等第一位订阅者来了才启动。

主窗口和预览窗都要显示计数。主窗口先打开，收到第一个 `0` 后，预览窗才打开。如果两个窗口各自计时，预览窗的第一项会是多少？如果共用主窗口已经启动的计时器呢？

在项目根目录新开 `node`，一次粘贴下面整段代码。两组同时运行，输出按「冷流」「共享流」和窗口名称标记。`interval(1000)` 每隔一秒发一个数，从 `0` 开始。`take(3)` 让计数器发满三项就结束。`share()` 创建共享流，两个想共用计时器的窗口都订阅它返回的同一个 `sharedCounter$`。

```js
const { interval, take, share } = require('rxjs');

const coldCounter$ = interval(1000).pipe(take(3));
const sharedCounter$ = coldCounter$.pipe(share());

coldCounter$.subscribe(n => console.log('冷流 主窗口', n));
sharedCounter$.subscribe(n => console.log('共享流 主窗口', n));

setTimeout(() => {
  coldCounter$.subscribe(n => console.log('冷流 预览窗', n));
  sharedCounter$.subscribe(n => console.log('共享流 预览窗', n));
}, 1500);
```

| 两个窗口订阅的流 | 这一组启动的计时器数 | 主窗口依次收到 | 预览窗依次收到 |
| --- | --- | --- | --- |
| 冷流 `coldCounter$` | 2 | 0、1、2 | 0、1、2 |
| 共享流 `sharedCounter$` | 1 | 0、1、2 | 1、2 |

给冷流换一个变量名，两次订阅仍会各自启动计时器。冷流组的预览窗在第 1.5 秒打开，再过一秒才收到自己的 `0`。共享组的预览窗加入时，主窗口已经收到过 `0`。到第 2 秒，共享组的两个窗口一起收到同一个计时器发出的 `1`。

按实际需求选时，先说清楚「新来的人应该从哪里开始」。

- **每个窗口有自己的倒计时。** 用户打开哪个窗口，哪个窗口才开始倒数十秒。用冷计时器，各自计时，关闭一个窗口时可以退订它自己的倒计时。
- **两块屏看同一支温度计。** 如果值班室屏打开时就要显示上一笔读数，可以用 `ReplaySubject` 保存读数。构造时传入 `1`，让它为晚来的订阅者保留最近一笔。

  ```js
  const { ReplaySubject } = require('rxjs');
  const latestReading$ = new ReplaySubject(1);

  latestReading$.next(31);
  latestReading$.subscribe(t => console.log('值班室屏', t));
  latestReading$.next(32);
  ```

  值班室屏订阅时先显示 `31`，温度计上报下一笔时再显示 `32`。

- **两个窗口看同一场构建的进度。** 如果每次订阅都启动一套轮询，可以把轮询流经过一次 `share()`，将得到的同一个 Observable 交给两个窗口。第一个窗口打开时启动轮询，有窗口还在看就继续。最后一个窗口在轮询期间退出时，默认的 `share()` 会退订上游，由轮询的清理函数停掉定时器。

默认的 `share()` 共享的是正在运行的这一轮。上游正常完成以后，下一位订阅者会让它重新订阅上游，例子里的冷计时器会重新从 `0` 开始。上一问的 `from(数组)` 会同步发完，所以先后写两次 `subscribe`，即使订阅的是同一个经过 `share()` 的流，数组仍会遍历两遍。

**留给你判断**　一个下载任务刚报告了 `60%`，详情窗这时才打开。它要立刻显示 `60%`，之后还要跟着同一次下载更新。除了让详情窗接入正在进行的下载，还需要为它保留什么？

[接着动手 · 核对两次订阅实际打开了几次来源](book/02.md)

<a id="question-5"></a>

## 第五问 · RxJS 操作符按功能大体可以分成哪几类？

**问**　你觉得 RxJS 的操作符根据功能大体可以分成哪几大类？列举一下。

**答**　按「我想对已有的流做什么」来找，我会把常用的 `pipe(...)` 操作符粗分为九类。

| 类别 | 想解决什么问题 | 代表操作符 |
| --- | --- | --- |
| 1. 转换数据 | 把温度换成「正常」或「高温」，或把相邻两笔读数配成一对 | `map`、`pairwise` |
| 2. 筛选与截取 | 只保留高温，只取前两笔，或跳过连续重复的值 | `filter`、`take`、`distinctUntilChanged` |
| 3. 控制时间与频率 | 等用户停下输入再搜索，或限制连续事件的发送频率 | `debounceTime`、`throttleTime` |
| 4. 组合已有的流 | 把多个来源的消息汇入一条流，或在温度、湿度都有读数后取两者的最新值 | `mergeWith`、`combineLatestWith` |
| 5. 管理输入触发的新流（高阶映射） | 每个搜索词都可能触发查询，决定切到最新查询、并行处理、排队处理，或在忙时忽略新输入 | `switchMap`、`mergeMap`、`concatMap`、`exhaustMap` |
| 6. 累计、汇总与判断 | 每笔更新累计值，读完给出汇总或总数，或判断是否每一笔都达标 | `scan`、`reduce`、`count`、`every` |
| 7. 处理错误 | 出错后改用备用来源，或重新订阅上游再试 | `catchError`、`retry` |
| 8. 共享与重放 | 让多个窗口共用同一次上游订阅，或给晚开的窗口补发最近的值 | `share`、`shareReplay` |
| 9. 观察与收尾 | 观察通知、打印日志，或在完成、报错、主动退订时做清理 | `tap`、`finalize` |

另一个常见问题是「流从哪里来」。`of`、`from`、`interval`、`fromEvent` 都是**创建函数**，通常写在管道开头。例如在 `from([20, 31]).pipe(filter(t => t >= 30))` 中，`from` 提供读数，`filter` 保留达到或超过 30 的读数。

[接着动手 · 用订单和搜索框试十个常用 API](RxJS%20操作符学习问答.md#question-1)

<a id="question-6"></a>

## 第六问 · 为什么一条流会发出另一条流？怎样理解和应用高阶 Observable？

**问**　什么是高阶 Observable？为什么一个流会产生另一个流？怎样转换思路，在不同场景中想到并用好它？

**答**　想象你点开「家庭群」。这一刻，程序能给你群名，也能给你这个群的消息流。群名可以立刻显示。消息流则可以订阅，接下来每当家人发言，你就收到一条文字。你再点开「项目群」，程序就可以把项目群的消息流交给你。

**如果一条流发出的每一项本身都是 Observable，这条外层流就叫高阶 Observable。** 在这个例子里，外层的一项是「这次选中的群的消息流」，内层的一项是「这个群里的一条消息」。写成类型就是 `Observable<Observable<string>>`。

### 同一个房间，取群名还是取消息流？

`selectedRoom$` 每次发出一个房间对象。你写 `map(room => room.name)`，回调返回群名，下游就收到字符串。你写 `map(room => room.messages$)`，回调返回这个群已有的消息流，下游就收到那条流。**是你写的回调选中了这个值，`map` 把回调的返回值原样发下去。** 创建管道时先定好这条规则，订阅后每选一次房间，规则就执行一次。

房间的消息流可以提前存在。回忆第一问的 `of` 也能看出这一点。若 `readings$ = of(20, 31)`，那么 `of(readings$)` 只发一项，就是原来的 `readings$` 对象。整个例子可以同步执行。

页面还需要从选中的群里取到消息文字。`switchAll()` 会订阅外层刚交给它的消息流，把里面的文字转发给页面。选中另一个群时，它会退订旧群，改订阅新群。这种替下游订阅内层并转发其值的操作叫**展平**。

在项目根目录新开 `node`，粘贴下面的代码。`Subject` 让我们用 `next` 手动安排切群和发消息的先后。先猜一下，切到项目群之后，家庭群发的「牛奶买好了」会显示在页面上吗？

```js
const { Subject, map, switchAll } = require('rxjs');
const family = { name: '家庭群', messages$: new Subject() };
const project = { name: '项目群', messages$: new Subject() };
const selectedRoom$ = new Subject();

const names$ = selectedRoom$.pipe(map(room => room.name));
const feeds$ = selectedRoom$.pipe(map(room => room.messages$));
names$.subscribe(name => console.log('打开', name));
feeds$.pipe(switchAll()).subscribe(text => console.log('消息', text));

selectedRoom$.next(family);
family.messages$.next('晚饭七点');
selectedRoom$.next(project);
family.messages$.next('牛奶买好了');
project.messages$.next('构建完成');
```

```text
打开 家庭群
消息 晚饭七点
打开 项目群
消息 构建完成
```

家庭群照常发出了「牛奶买好了」。此时页面订阅着项目群，所以屏幕上下一条是「构建完成」。把一个群的消息保留为一条内层流，页面切群时就能退订整个旧群，转而接收新群的消息。

### 内层也可以是这次输入才创建的工作

用户先输入「猫」，紧接着输入「猫粮」。这次需要为每个词查询一次。`search(term)` 会创建并返回本次查询的结果流。于是 `terms$.pipe(map(search))` 每项是一条查询流。如果页面只关心最新的词，可以写 `switchMap(search)`，让它对每个词调用 `search`，再订阅最新的那条内层流。

再新开一个 `node` 运行这个例子。`of` 连续送出两个词。每次调用 `search(term)` 都会构造本次查询的结果流，内层的 `timer` 在订阅时才开始计时。「猫」需要 200 毫秒，「猫粮」只需要 50 毫秒。

```js
const { of, timer, map, switchMap } = require('rxjs');

function search(term) {
  const waitMs = term === '猫' ? 200 : 50;
  return timer(waitMs).pipe(map(() => term + '的结果'));
}

const terms$ = of('猫', '猫粮');
const results$ = terms$.pipe(switchMap(search));
results$.subscribe(result => console.log('页面显示', result));
```

```text
页面显示 猫粮的结果
```

两个词都发完后，`switchMap` 仍会等当前「猫粮」的查询流完成。它在切换时退订了旧流。这个例子里的旧定时器会被清理，实际网络请求能否中止取决于来源怎样处理退订。

用同样的输入还可以验证其他策略。想让两笔同时查，用 `mergeMap`，本例依次得到「猫粮、猫」。想让上一笔完成再开始下一笔，用 `concatMap`，依次得到「猫、猫粮」。想在第一笔处理期间忽略新输入，用 `exhaustMap`，只得到「猫」。

### 还有哪些事情天然分成两层？

| 场景和触发 | 高阶流交出的一项 | 订阅这条内层流会得到什么？业务要怎么处理它？ |
| --- | --- | --- |
| 多文件上传，每选中一份文件 | 这份文件的上传进度流 | 例如「照片 20%、照片 70%、照片 100%」。用 `mergeMap` 让多份同时上传，每笔进度带文件名，页面就能更新对应的进度条。 |
| 画板画线，每按下一次画笔 | 这一次笔画的移动流 | 内层每项是一个坐标，抬笔或取消时结束。这一段坐标画成一笔，下一次按下开始另一笔。 |
| 自动保存，每出现一个待保存版本 | 保存这一版的请求流 | 内层交出这一版的保存回执。若要按版本顺序提交，用 `concatMap` 在前一版保存完成后才开始下一版。 |
| 导出报表，空闲时点击「导出」 | 这次导出的任务流 | 内层报告进度，最后给出下载地址。用 `exhaustMap` 可以在这次导出完成前忽略后续点击。 |
| 多台设备上报，首次遇到某个设备 ID | 这台设备的分组流 | 用 `groupBy` 按 ID 分组。每个组收到本设备的读数，可以在组内单独累计或报警。 |
| 统计日志，从订阅起每 10 秒开一段 | 这 10 秒的日志流 | `windowTime(10000)` 发出窗口流，每条日志进入当时开着的窗口，可以在窗口完成时汇总该段。 |

设备分组还能说明另一种「产生」。输入依次是「门口 20°C、值班室 25°C、门口 21°C」。`groupBy` 首次遇到「门口」时创建并发出门口组，首次遇到「值班室」时再发出值班室组。第三笔直接进入已有的门口组。外层一共发出两条分组流，门口组收到两笔读数。

**以后遇到需求，先把两种「一次」说清楚。** 每当什么发生，我就拿到哪一段过程？订阅这一段，每来一项具体代表什么？如果每次测温只要算出「高温／正常」，普通 `map` 就够了。如果一次选文件对应一整段上传进度，再问「第二份文件来了，第一份还没完，我要切换、并行、排队，还是忽略新触发？」这个答案决定怎样展平。

**留给你判断**　图上正在画第一笔，已经收到了三个坐标。现在同一支笔又移动了一下，仍然没有抬起。增加的会是一条新的笔画流，还是当前内层流里的一项？

[接着动手 · 对照两次切换分别何时退出旧任务](book/06.md#op-switchmap)

<a id="question-7"></a>

## 第七问 · RxJS 有什么生产级的应用？

**问**　RxJS 有什么生产级的应用？

**答**　从四个已发布的实现里，可以看到 RxJS 分别负责自动填充候选、监控面板数据、页面导航和服务器推送。

**1. Bitwarden 浏览器扩展 · 当前网站该推荐哪些账号？** 在邮箱网站打开扩展，想看到的是能填在邮箱登录框里的账号。换到另一个网站，即使密码库一项都没变，候选列表也应该重算。Bitwarden 的 `autoFillCiphers$` 用 `combineLatest` 组合筛选过的密码库条目、可参与填充的其他条目类型和当前标签页，再用 `switchMap` 按最新网址筛选。三份输入都有值后，其中任何一份更新，都能用其余两份的最近值重新计算候选。[Bitwarden 浏览器扩展 2026.11.0 自动填充源码](https://github.com/bitwarden/clients/blob/browser-v2026.11.0/apps/browser/src/vault/popup/services/vault-popup-items.service.ts#L235-L254)

**2. Grafana 监控面板 · 晚订阅的视图先画什么？** 假设面板刚收到一份 CPU 曲线数据，同一面板的另一个视图这时才订阅。Grafana 的 `PanelQueryRunner` 用 `new ReplaySubject(1)` 保存最近发出的一份 `PanelData`。晚来的订阅者可以先用这份数据画图，再接后续更新。这里的 `1` 指一份面板数据，一份里可以包含整条曲线的许多个时间点。面板销毁时，查询器会结束这条数据流，并退订当前查询。[Grafana 11.6.0 面板数据流](https://github.com/grafana/grafana/blob/v11.6.0/public/app/features/query/state/PanelQueryRunner.ts#L79-L95) · [面板关闭时的清理](https://github.com/grafana/grafana/blob/v11.6.0/public/app/features/query/state/PanelQueryRunner.ts#L445-L457)

**3. Angular Router · 连点两个页面，哪一次跳转生效？** 假设用户先点「订单」，还在等页面数据，又点了「设置」。用户最后选择的是「设置」。Angular 路由器把导航请求交给 `switchMap`，新导航到来时退订上一段导航流程，还会检查导航编号，识别已经被取代的跳转。用第六问的读法，外层的一项是「有人请求去这个地址」，内层是「完成这一次导航所需的整段工作」。[Angular 20.0.0 路由导航源码](https://github.com/angular/angular/blob/20.0.0/packages/router/src/navigation_transition.ts#L419-L459)

**4. NestJS 服务端 · 怎样按顺序向浏览器推送事件？** 例如一个构建日志页面通过 SSE（服务器发送事件）依次接收「构建开始」「编译完成」。NestJS 的 SSE 实现用 `concatMap` 处理每条消息，等上一条在服务端的写入回调触发，才开始写下一条。客户端连接关闭时，服务端调用 `unsubscribe()`，释放这条连接对事件源的订阅。[NestJS 11.0.0 SSE 写入与断开处理](https://github.com/nestjs/nest/blob/v11.0.0/packages/core/router/router-response-controller.ts#L122-L159)

**留给你判断**　回到 Bitwarden。你一直停在同一个网站，这时密码库同步来一个与该网站匹配的新账号。如果候选列表只在切换标签页时计算，它会漏掉哪一次更新？

[接着动手 · 运行实时控制台，观察服务端连接数](README.md#第一次打开)

<a id="question-8"></a>

## 第八问 · Subject 怎样工作？它的三种常用变体怎么选？

**问**　能再详细讲讲 RxJS 的 Subject 吗？谁给它发值，谁能收到？BehaviorSubject、ReplaySubject 和 AsyncSubject 分别适合什么情况？

**答**　同一份文件只下载一次，主窗口和详情窗都想显示进度。主窗口从头就开着，详情窗到下载了 60% 才打开。先看下载服务报告下一笔进度时谁会收到，再看详情窗打开的瞬间要不要补一笔。弄清这两个时刻，你就能为按钮点击、当前进度和最近几行日志分别选出合适的 Subject。

<a id="op-subject"></a>

### `Subject` 的基本用法 · 把一次上报交给所有正在订阅的窗口

`Subject` 是一个类。它既是可订阅的 Observable，也能作为观察者接收 `next`、`error` 和 `complete` 通知。下载由下载服务启动。服务在进度回调里调用一次 `progress.next(60)`，RxJS 就会用 `60` 调用每位当前订阅者的 `next` 回调。这叫**多播**。即使下载是在后台异步进行的，下面示例中的 `progress.next(60)` 也会在这次调用里把值交给当前的窗口。

从左到右只看先后。数字是进度，`^` 是开始订阅，`!` 是这个窗口主动退订，`|` 是下载服务发出完成通知。

```text
来源      ----20----60---------100----|
主窗口    ^---20----60---------100--!
详情窗    ----------------^----100----|
```

沿 `60` 往下看，那一刻只有主窗口订阅着。再沿 `100` 往下看，一次上报交给了两个窗口。假如详情窗改在 `20` 和 `60` 之间打开，它会多看到哪一笔？

在项目根目录新开 `node`，粘贴整段。用 `progress.asObservable()` 把订阅入口交给窗口，下载服务保留写入用的 `progress`。通过 `progress$` 订阅的窗口都连到同一个 Subject。函数 `openWindow` 返回的是某一个窗口这一次订阅的句柄。

```js
const { Subject } = require('rxjs');
const progress = new Subject();
const progress$ = progress.asObservable();

function openWindow(name) {
  return progress$.subscribe({
    next: percent => console.log(name, percent + '%'),
    error: err => console.log(name, err.message),
    complete: () => console.log(name, '完成')
  });
}

const main = openWindow('主窗口');
progress.next(20);
progress.next(60);
openWindow('详情窗');
progress.next(100);
main.unsubscribe();
progress.complete();
openWindow('复查窗');
```

```text
主窗口 20%
主窗口 60%
主窗口 100%
详情窗 100%
详情窗 完成
复查窗 完成
```

`next(100)` 只是报告了一个数字。下载服务另外调用 `complete()`，详情窗才收到「完成」。主窗口在这一刻之前已经退订，所以它最后看见的是 `100%`。复查窗到结束后才订阅普通 Subject，立即收到完成通知，拿不到先前的进度。

回想第四问的「热」。这里的进度由同一个下载服务产生，窗口的 `subscribe()` 只会把自己加到接收名单。假如服务在所有窗口都关闭时上报 `60`，普通 Subject 当时没有人可以通知。随后打开窗口也不会让下载从头开始。两个窗口要听同一组上报，就要订阅同一个实例。如果每个窗口各自 `new Subject()`，两份接收名单就互不相通。

### 固定打开窗口的时刻，看四种 Subject 各发什么

下面沿用同一组输入。详情窗在 `20、60` 都已上报后订阅，复查窗在正常完成后订阅。「—」表示此时没有通知，「完成」表示调用订阅者的 `complete` 回调。

| 创建方式 | 详情窗刚订阅 | 再上报 `100` | 来源调用 `complete()` 时，详情窗收到 | 结束后复查窗刚订阅 |
| --- | --- | --- | --- | --- |
| `new Subject()` | — | 100 | 完成 | 完成 |
| `new BehaviorSubject(0)` | 60 | 100 | 完成 | 完成 |
| `new ReplaySubject(2)` | 20、60 | 100 | 完成 | 60、100、完成 |
| `new AsyncSubject()` | — | — | 100、完成 | 100、完成 |

<a id="op-behaviorsubject"></a>

### `BehaviorSubject` 的基本用法 · 新订阅的人先拿到当前状态

新建下载任务时已知进度是 0%，可以把 `0` 作为构造参数。只要来源仍在运行，窗口每次订阅都会立刻收到当前值。最早来的窗口拿到初始的 `0`，晚来的拿到最近一次 `next` 写入的值。适合表达当前进度、当前选中的房间、当前筛选条件。若业务代码只想在这一刻读一次当前值，也可以读 `progress.value`。

从左往右读，来源一行画服务发出的通知，`·` 表示这一格没有通知，`|` 表示完成。主窗口的 `^0` 表示一订阅就收到初始值 `0`。

```text
来源      · ----- 20 ---- 60 ---- · ----- |
主窗口    ^0 ---- 20 ---- 60 ---- · ----- |
详情窗    · ----- · ----- · ----- ^60 --- |
```

看详情窗的 `^60`。下载服务在这一格没有再次上报，详情窗一订阅就能画出 60% 的进度条。若把初始值改成 `5`，猜猜两个窗口各自看到的第一笔会怎样变。

在新的 `node` 提示符里运行。留意是哪一个调用让详情窗打印了 `60`。

```js
const { BehaviorSubject } = require('rxjs');
const progress = new BehaviorSubject(0);
progress.subscribe(v => console.log('主窗口', v));
progress.next(20);
progress.next(60);
progress.subscribe(v => console.log('详情窗', v));
progress.complete();
```

```text
主窗口 0
主窗口 20
主窗口 60
详情窗 60
```

详情窗调用 `subscribe` 时就拿到了 `60`。把初始值改成 `5`，只有主窗口的第一行会从 `0` 变成 `5`。若把详情窗的订阅移到 `complete()` 之后，详情窗只会收到完成通知，这个只处理 `next` 的打印函数会执行零次。

<a id="op-replaysubject"></a>

### `ReplaySubject` 的基本用法 · 先补最近几笔，再接实时上报

构造参数 `2` 表示为新订阅者保留最近两项。第一项到来前可以保持空白。订阅时按照原来的先后顺序补发，随后再传递实时更新。这适合让新开的日志窗先显示最后几行，也适合第七问里 Grafana 用 `new ReplaySubject(1)` 保留最近一份面板数据的做法。

`^` 表示开始订阅，括号内的通知在同一次调用中依次送达，`·` 表示这一格没有通知，`|` 表示完成。

```text
来源      20 ---- 60 ---- · -------- 100 ---- | ---- ·
详情窗    · ----- · ----- ^(20,60) - 100 ---- | ---- ·
复查窗    · ----- · ----- · -------- · ------ · ---- ^(60,100,|)
```

沿 `20` 往右读。详情窗订阅时它还在最近两项里，会被补发。等 `100` 到达，保留的两项就变成了 `60、100`。如果容量改成 `1`，两个窗口刚订阅时各能补到哪一项？

在新的 `node` 提示符里运行，先核对容量为 `2` 时两个窗口的输出。

```js
const { ReplaySubject } = require('rxjs');
const progress = new ReplaySubject(2);
progress.next(20);
progress.next(60);
progress.subscribe(v => console.log('详情窗', v));
progress.next(100);
progress.complete();
progress.subscribe({
  next: v => console.log('复查窗', v),
  complete: () => console.log('复查窗 完成')
});
```

```text
详情窗 20
详情窗 60
详情窗 100
复查窗 60
复查窗 100
复查窗 完成
```

把容量改为 `1`，详情窗打开时只补 `60`，复查窗打开时只补 `100` 再完成。也可以同时限制时间，例如 `new ReplaySubject(2, 5000)` 只补最近五秒内最多两项。在仓库使用的 RxJS 7.8.2 里，`new ReplaySubject()` 默认保留全部历史，长期运行的日志流尤其需要明确保留范围。

<a id="op-asyncsubject"></a>

### `AsyncSubject` 的基本用法 · 正常完成时才交出最后一项

如果页面要等报表成功生成才显示最终下载地址，可以用 `AsyncSubject`。它暂存最近一项，等来源调用 `complete()`，再把这项和完成通知依次交出去。正常完成前一项都没写过，就只发完成通知。

`^` 是订阅，`·` 是这一格没有通知，`|` 是完成。括号表示先收到最终值，紧接着收到完成通知。

```text
来源      · ---- 20 ---- 60 ---- 100 ---- |
订阅者    ^ ---- · ----- · ----- · ------ (100,|)
```

沿 `100` 向下看，接收方此时仍然没有输出。再往右一格，来源调用 `complete()`，接收方才收到 `100`。如果删掉 `complete()`，猜猜下一段代码还会打印哪一行。

在新的 `node` 提示符里运行。为了和前面的例子比较，仍用进度当作输入。注意哪一句打印在 `100` 前面。

```js
const { AsyncSubject } = require('rxjs');
const result = new AsyncSubject();
result.subscribe({
  next: v => console.log('最终值', v),
  error: err => console.log('失败', err.message),
  complete: () => console.log('完成')
});
result.next(20);
result.next(60);
result.next(100);
console.log('准备结束');
result.complete();
```

```text
准备结束
最终值 100
完成
```

示例中，最后两行输出由 `complete()` 同步触发。删掉这次调用，只会打印「准备结束」。把最后一行改为 `result.error(new Error('下载中断'))` 再运行，输出就变成「准备结束」「失败 下载中断」。暂存的 `100` 只有在正常完成时才会作为最终值交付。

### 窗口退出、任务完成和下载失败，分别由谁处理？

- **窗口关闭。** 调用这个窗口的 `subscription.unsubscribe()`，只撤掉这一次订阅。其余窗口可以继续看，这个窗口的 `complete` 回调也不会因为主动退出而执行。
- **任务已经结束。** 下载成功时，生产者调用 `progress.complete()`。本次下载以失败告终时，可以调用 `progress.error(err)`。两者都会结束这条流。若在 `20、60` 之后出错，后来订阅普通 Subject、BehaviorSubject 或 AsyncSubject 的窗口会直接收到错误。订阅 `ReplaySubject(2)` 的窗口会先收到 `20、60`，再收到错误。若同一条界面状态流还要继续报告重试进度，也可以把「本次失败」作为一项状态用 `next` 送出，让这条状态流保持打开。
- **外部工作需要停止。** 窗口退订解决的是「这个窗口还要不要听」。若下载服务用 `const upstream = source$.subscribe(progress)` 接入已有来源，服务要断开这次连接时调用 `upstream.unsubscribe()`。底层下载能否停止，取决于来源有没有在清理时取消下载。若已有一个每次订阅都会启动新工作的冷流，需求只是让同时在线的窗口共用一次执行，也可以让它们订阅同一个 `source$.pipe(share())` 的返回值。

**留给你判断**　面板里有一个「刷新」按钮，也有一个初始为「全部」的筛选条件。晚开的窗口需要立刻知道当前筛选条件，但上周的一次点击不该让它再刷新。你会分别用哪种 Subject 表示点击和筛选条件？

<details>
<summary>提示</summary>

假设主窗口已经选了「未完成」，也已经点过一次刷新。现在打开详情窗，先判断它的筛选栏该显示什么，再数打开这个动作应该引发几次刷新。

</details>

<details>
<summary>参考答案</summary>

点击用 `new Subject()`。详情窗打开时刷新零次，之后用户再点一次，详情窗才刷新一次。筛选条件用 `new BehaviorSubject('全部')`。主窗口选中「未完成」时把它写入，详情窗一订阅就能显示「未完成」。

</details>

**声明**　查看 RxJS 7.8.2 的构造签名及实现。[Subject](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/Subject.ts) · [BehaviorSubject](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/BehaviorSubject.ts) · [ReplaySubject](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/ReplaySubject.ts) · [AsyncSubject](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/AsyncSubject.ts)

[接着动手 · 用错误计数器试一次晚加入](book/08.md)

<a id="question-9"></a>

## 第九问 · 我可以怎样主动用 Subject 解决具体问题？

**问**　我已经知道 Subject 可以多播。写业务代码时，哪些地方值得我自己建一个 Subject？我该在哪里调用 `next()`？

**答**　假设你在写订单列表。用户改下拉框时只想选条件，点「刷新」或「重试」时才想查订单。另一个下载面板则要在关闭的一刻撤掉进度和速度监听。这两个需求都能指出一个确切的时刻，由你写的回调主动发出一条通知。做完两个例子，你可以自己判断谁来发、发什么，以及哪段程序应该对它作出反应。

### 从订单页的两个动作找出谁来发值

- **有人要求刷新。** 工具栏按钮和重试按钮都会发起这个动作。给两个按钮同一个函数 `requestRefresh(origin)`，函数里调用 `refresh.next(origin)`。一项表示一次请求，选普通 Subject，两次点击就算两次。
- **用户选了一个筛选条件。** 下拉框的回调调用 `selectedStatus.next('已发货')`。一项表示现在选中了什么。初始条件是「全部」，用 `new BehaviorSubject('全部')`，这样第一次点刷新就有条件可用。[第八问的 Subject](#op-subject) · [第八问的 BehaviorSubject](#op-behaviorsubject)

查询要把这两项合在一起。你可以先决定，应该是哪一侧的新值触发一次查询？

<a id="op-withlatestfrom"></a>

### `withLatestFrom` 的基本用法 · 动作发生时取另一条流的最近值

`actions.pipe(withLatestFrom(choices))` 里，`actions` 是发起动作的流，`choices` 是提供参考值的流。订阅这条管道之后，每当 `actions` 发一项，操作符就取出 `choices` 最近发过的值，把两者作为一个数组送下去。只有 `choices` 改变时，它先记住这个值。两条流都要至少发过一次，才能拼出第一组。

从左往右读，字母是动作，数字是选择，`·` 表示这一格没有通知。先看 `a` 这一格，当时还没有任何选择，所以这次动作过去了。等 `b` 到来，最近的选择已经是 `2`。

```text
动作      a----·----·----b
选择      ·----1----2----·
输出      ·----·----·----(b,2)
```

在项目根目录新开 `node`，粘贴下面的代码。再试着把 `choices.next(1)` 挪到 `actions.next('a')` 的正上方，先猜会多打印哪一行。

```js
const { Subject, withLatestFrom } = require('rxjs');
const actions = new Subject();
const choices = new Subject();
actions.pipe(withLatestFrom(choices)).subscribe(([action, choice]) => {
  console.log(action, choice);
});
actions.next('a');
choices.next(1);
choices.next(2);
actions.next('b');
```

```text
b 2
```

移动之后会先打印 `a 1`，最后仍是 `b 2`。这也解释了为什么订单页要给筛选条件一个初始值。

### 回到订单页 · 改两次条件，点一次只查一次

上次查订单失败了，用户先点「重试」，随后把条件从「全部」改成「待发货」，再改成「已发货」，最后点工具栏的「刷新」。预期只有两次查询。下面用两笔本地订单代替服务器，这样既能数查询次数，也能看清每次查到了哪一笔。在新的 `node` 提示符里运行。

```js
const { Subject, BehaviorSubject, withLatestFrom } = require('rxjs');
const refresh = new Subject();
const selectedStatus = new BehaviorSubject('全部');
const orders = [
  { id: '17', status: '待发货' },
  { id: '28', status: '已发货' }
];

function requestRefresh(origin) {
  refresh.next(origin);
}

const panel = refresh.pipe(
  withLatestFrom(selectedStatus)
).subscribe(([origin, status]) => {
  const ids = orders.filter(order => status === '全部' || order.status === status)
    .map(order => order.id);
  console.log('查询订单', origin, status, ids.join('、'));
});

requestRefresh('重试按钮');
selectedStatus.next('待发货');
selectedStatus.next('已发货');
requestRefresh('工具栏');
panel.unsubscribe();
```

```text
查询订单 重试按钮 全部 17、28
查询订单 工具栏 已发货 28
```

只看 `requestRefresh('工具栏')` 这一行。按钮提供的是「谁要求刷新」，操作符补上「此刻选了什么」，订阅中的查询逻辑才拿这两项去工作。以后加一个键盘快捷键，它的回调只要调用 `requestRefresh('快捷键')`。在 `panel.unsubscribe()` 前再点一次工具栏，即使筛选条件没变，也会再查一次。

如果页面只有一个按钮，而且点它只需调用现成的查询函数，直接调用就够了。按钮点击本身也可以用 `fromEvent(button, 'click')` 接入。这里保留 `requestRefresh`，是为了让几个不同入口都能主动发出同一种业务动作，并一起遵守「只在请求刷新时读取条件」这条规则。

### 下载面板还需要一种通知 · 这个窗口关了

下载任务运行在后台。进度条听百分比，速度栏听每秒下载量，它们有两份独立的监听。用户关闭面板时，两份监听都该撤掉，后台任务仍可继续。若只有一份订阅，保存句柄并在关窗时调用 `unsubscribe()` 就够了。现在两份订阅都可以听同一个关窗通知。

<a id="op-takeuntil"></a>

### `takeUntil` 的基本用法 · 收到停止通知就结束这次订阅

给 `values.pipe(takeUntil(stop))` 传入一条通知流 `stop`。订阅后，`values` 的值照常通过。一旦 `stop` 发出第一项，输出就会完成，并退订它连接的来源。通知项可以不带数据，发生的时刻已经足够。

图中 `x` 代表一次 `stop.next()`，`|` 代表完成，`·` 代表这一格没有通知。沿着 `x` 向下看，输出就在这一格完成。再往右，来源仍可以发 `b`。

```text
来源      a----·----b----|
停止      ·----x----·----·
输出      a----|
```

在新的 `node` 提示符里运行。然后把 `stop.next()` 换成 `stop.complete()`，猜猜输出里会不会出现 `b`。

```js
const { Subject, takeUntil } = require('rxjs');
const values = new Subject();
const stop = new Subject();
values.pipe(takeUntil(stop)).subscribe({
  next: value => console.log(value),
  complete: () => console.log('完成')
});
values.next('a');
stop.next();
values.next('b');
values.complete();
```

```text
a
完成
```

换成 `stop.complete()` 后会依次打印 `a`、`b`、`完成`。这次让输出完成的是最后的 `values.complete()`。通知流单独完成不会触发 `takeUntil`。

### 回到下载面板 · 亲自数一次监听

在新的 `node` 提示符里运行。用 Node 自带的事件源代替下载服务，`fromEvent` 在订阅时向它登记监听，在退订时撤掉监听。我们可以直接问事件源「进度和速度还各有几个监听」，核对关窗是否生效。

```js
const { EventEmitter } = require('node:events');
const { Subject, fromEvent, takeUntil } = require('rxjs');
const download = new EventEmitter();
const panelClosed = new Subject();

fromEvent(download, 'progress').pipe(takeUntil(panelClosed)).subscribe(percent => {
  console.log('进度', percent + '%');
});
fromEvent(download, 'speed').pipe(takeUntil(panelClosed)).subscribe(speed => {
  console.log('速度', speed);
});

function countListeners() {
  console.log('监听数', download.listenerCount('progress'), download.listenerCount('speed'));
}

countListeners();
download.emit('progress', 20);
download.emit('speed', '2 MB/s');
panelClosed.next();
panelClosed.complete();
countListeners();
download.emit('progress', 60);
download.emit('speed', '3 MB/s');
```

```text
监听数 1 1
进度 20%
速度 2 MB/s
监听数 0 0
```

关窗回调只需发一次 `panelClosed.next()`，两条订阅就各自撤掉自己的监听。下一行 `panelClosed.complete()` 收尾。后台后来上报了 `60` 和 `3 MB/s`，面板没有再打印。每次新开面板时为它新建一个 `panelClosed`，这样关闭其中一个面板只会影响这次打开时接上的监听。

### 练习 · 谁能要求导出报表？

报表格式初始为 CSV。用户改成 PDF，按快捷键导出，又改回 CSV，点工具栏导出，关闭面板后快捷键又触发一次。先只记录导出请求，验收时应该正好两行，依次为「快捷键 PDF」「工具栏 CSV」。试着指出哪几个回调需要 `next`，每次要不要带值，然后再写管道。

<details>
<summary>提示</summary>

把「请求导出」「当前格式」「面板已关闭」分别写在纸上。先选出哪一个动作应该产生一行记录，再决定另外两项哪个提供数据，哪个结束订阅。

</details>

<details>
<summary>参考解法</summary>

在新的 `node` 提示符里运行。两个入口只负责请求导出，格式选择器只更新状态，关窗回调只发出停止通知。

```js
const { Subject, BehaviorSubject, withLatestFrom, takeUntil } = require('rxjs');
const exportRequests = new Subject();
const format = new BehaviorSubject('CSV');
const panelClosed = new Subject();

exportRequests.pipe(
  withLatestFrom(format),
  takeUntil(panelClosed)
).subscribe(([origin, type]) => console.log(origin, type));

format.next('PDF');
exportRequests.next('快捷键');
format.next('CSV');
exportRequests.next('工具栏');
panelClosed.next();
panelClosed.complete();
exportRequests.next('快捷键');
```

```text
快捷键 PDF
工具栏 CSV
```

</details>

**声明**　查看 RxJS 7.8.2 操作符的签名与实现。[withLatestFrom](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/withLatestFrom.ts) · [takeUntil](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/takeUntil.ts)

[接着动手 · 用点击和筛选条件验证谁触发导出](book/07.md)

<a id="question-10"></a>

## 第十问 · 哪些 API 像 share 一样用 Subject 做多播？分别怎么用？

**问**　Subject 可以用来实现 `share`。同一类操作符还有哪些？面对具体需求时该怎么选、怎么写？

**答**　主窗口和详情窗都想看同一份下载进度。你要决定下载服务接几份监听、详情窗打开时要不要补上一笔，以及最后一个窗口关掉后要不要继续听。掌握这三个决定，就能为实时进度、已完成的查询和手动启动的任务选出合适的多播 API。以下用项目里的 RxJS 7.8.2。

把第八问的 Subject 接到已有来源上，可以先让两个窗口订阅同一个 Subject，再用一次 `source$.subscribe(subject)` 把上游通知交给它。上游每发一项，Subject 就把它分给窗口。多播 API 把这段接线以及连接的开始、结束交给 RxJS。[第八问的 Subject](#op-subject)

| 你的需求 | 从哪句写起 |
| --- | --- |
| 独立打开的窗口共用一份实时监听，晚来只看接下来的进度 | `const progress$ = source$.pipe(share())` |
| 共用一份监听，晚来要立刻补最近一笔 | `const progress$ = source$.pipe(shareReplay({ bufferSize: 1, refCount: true }))` |
| 在同一次订阅里把一份数据交给两条处理分支，连同步发出的第一笔都要看到 | `source$.pipe(connect(shared$ => merge(shared$, shared$.pipe(map(toLog)))))` |
| 允许窗口先就位，由「开始」按钮统一接通上游 | `const feed$ = connectable(source$)`，按钮里调 `feed$.connect()` |

前三个是放进 `pipe` 的操作符。`connectable` 是创建函数，直接接收来源。表里的 `toLog` 代表你写的日志格式化函数。下面的例子都可以分别在项目根目录新开的 `node` 提示符里运行，对照的是 `console.log` 打印的行。

<a id="op-share"></a>

### `share` 的基本用法 · 几个窗口共用正在进行的一次上游订阅

把 `source$.pipe(share())` 的**同一个返回值**交给两个窗口。第一个窗口订阅时，`share` 建立一个普通 Subject 并订阅上游。第二个窗口在这轮运行期间加入，接下来两人一起收。两边各自写一次 `source$.pipe(share())` 会创建两个共享流，仍会各自向上游订阅。

从左到右只看先后。`^` 是开始订阅，`·` 是当时没有收到值，`!` 是该窗口退出。沿 `20` 向下看，详情窗还没有打开。沿 `60` 向下看，两个窗口都在。

```text
服务      · ---- 20 ---- · ---- 60 ---- · ---- ·
主窗口    ^ ---- 20 ---- · ---- 60 ---- !
详情窗    · ---- · ----- ^ ---- 60 ---- · ---- !
```

沿用第九问的下载服务。先猜两个窗口都开着时，下载服务上登记的监听数是 1 还是 2。再看最后一个窗口退出后的数目。

```js
const { EventEmitter } = require('node:events');
const { fromEvent, share } = require('rxjs');
const download = new EventEmitter();
const progress$ = fromEvent(download, 'progress').pipe(share());

const main = progress$.subscribe(n => console.log('主窗口', n));
download.emit('progress', 20);
const detail = progress$.subscribe(n => console.log('详情窗', n));
console.log('上游监听', download.listenerCount('progress'));
download.emit('progress', 60);
main.unsubscribe();
detail.unsubscribe();
console.log('关窗后监听', download.listenerCount('progress'));
```

```text
主窗口 20
上游监听 1
主窗口 60
详情窗 60
关窗后监听 0
```

去掉 `.pipe(share())` 再运行，两份画面仍然正确，「上游监听」却从 1 变成 2。若每笔进度还要经过一次昂贵的计算，把计算写在 `share()` 之前，两个窗口就能共用算出的结果。默认的 `share()` 还会在上游完成、上游报错或上游仍在运行但最后一人退出时重置。下一位订阅者会建立新的上游订阅。已经收到完成或错误的窗口，这次订阅到此结束。

<a id="op-sharereplay"></a>

### `shareReplay` 的基本用法 · 共用上游，还给晚来的人补最近几笔

写 `shareReplay({ bufferSize: 1, refCount: true })`。内部的 ReplaySubject 留住最近一项。窗口订阅时先收到这一项，之后跟上实时值。`bufferSize` 管补几笔，`refCount` 管上游还没结束而订阅人数降到零时要不要断开。这两个决定彼此独立。[第八问的 ReplaySubject](#op-replaysubject)

仍然从左向右读。`^20` 表示窗口一订阅就补到 20，`|` 是完成，括号里的通知紧接着送达。留意最后一列，复查窗比上游的完成通知还晚到。

```text
服务      · ---- 20 ---- · ----- 60 ---- | ---- ·
主窗口    ^ ---- 20 ---- · ----- 60 ---- |
详情窗    · ---- · ----- ^20 --- 60 ---- |
复查窗    · ---- · ----- · ----- · ----- · ---- ^(60,|)
```

这次用一个 Subject 扮演下载服务，方便主动送进度和完成通知。在 `service.complete()` 之后，复查窗还会不会收到数值？

```js
const { Subject, shareReplay } = require('rxjs');
const service = new Subject();
const progress$ = service.pipe(shareReplay({ bufferSize: 1, refCount: true }));
progress$.subscribe(n => console.log('主窗口', n));
service.next(20);
progress$.subscribe(n => console.log('详情窗', n));
service.next(60);
service.complete();
progress$.subscribe({
  next: n => console.log('复查窗', n),
  complete: () => console.log('复查窗 完成')
});
```

```text
主窗口 20
详情窗 20
主窗口 60
详情窗 60
复查窗 60
复查窗 完成
```

把 `bufferSize` 改成 `2`，复查窗会依次得到 `20、60、完成`。换成持续运行的轮询，若所有窗口在轮询完成前退出，`refCount: true` 会退订上游并清掉这一轮的缓冲。下次再有人来就重新连接。简写 `shareReplay(1)` 在 7.8.2 里默认 `refCount: false`，启动后，即使没人看也继续订阅仍在运行的上游。上游若报错，两种写法都会把错误通知当前窗口，后来的订阅可以重新连接。

### 回到查询结果 · 窗口在查询完成后才打开，会再查一次吗？

让一次冷查询返回它是第几次读取，然后立即正常完成。两个窗口先后订阅同一个结果流。改为 `share()` 时，留意详情窗读到了第几次的结果。

```js
const { Observable, share, shareReplay } = require('rxjs');
function openWindows(operator) {
  let reads = 0;
  const source$ = new Observable(reader => {
    reader.next(++reads);
    reader.complete();
  });
  const result$ = source$.pipe(operator);
  result$.subscribe(n => console.log('主窗口', n));
  result$.subscribe(n => console.log('详情窗', n));
  console.log('读取次数', reads);
}
openWindows(share());
openWindows(shareReplay({ bufferSize: 1, refCount: true }));
```

```text
主窗口 1
详情窗 2
读取次数 2
主窗口 1
详情窗 1
读取次数 1
```

同一个 `result$`，两次订阅的执行时间并没有重叠。第一次已经完成，默认 `share()` 就重置了。用上述 `shareReplay` 时，成功结果留在同一个共享流里，详情窗取到缓存并收到完成通知。`refCount: true` 仍然允许保留这份成功结果。

### 想自己定规则时，把 Subject 工厂交给 `share`

在 7.8.2 里，上一节的 `shareReplay({ bufferSize: 1, refCount: true })` 可以写成下面的 `share` 配置。RxJS 需要建立新一轮共享时会调用 `connector`，所以函数里要创建新的 Subject 实例。

```js
const { Observable, ReplaySubject, share } = require('rxjs');
const replayLatest = share({
  connector: () => new ReplaySubject(1),
  resetOnError: true,
  resetOnComplete: false,
  resetOnRefCountZero: true
});
let reads = 0;
const snapshots$ = new Observable(reader => {
  reader.next(++reads);
  reader.complete();
}).pipe(replayLatest);
snapshots$.subscribe(n => console.log('主窗口', n));
snapshots$.subscribe(n => console.log('详情窗', n));
```

```text
主窗口 1
详情窗 1
```

如果业务要求「进行中补最近一笔，成功完成后再打开就重新查」，把 `resetOnComplete` 改成 `true`，第二行就变成「详情窗 2」。若需要初始进度，用 `connector: () => new BehaviorSubject(0)`。若只交付正常完成时的最后一项，可以选 `connector: () => new AsyncSubject()`。连接何时重置仍由 `share` 的选项决定。[四种 Subject 的订阅行为](#op-subject)

<a id="op-connect"></a>

### `connect` 的基本用法 · 让一条管道里的两个分支看见同一次同步读取

同一份下载历史有 `20、60` 两笔。进度栏要显示百分比，日志栏要记每笔进度。历史一订阅就会同步读完。用 `connect(shared$ => …)`，自己在回调里用 `shared$` 组合分支并返回结果流。有人订阅最终结果时，RxJS 调用这个回调，先订阅它返回的流，再把上游接到内部 Subject。例子里的 `merge` 让两个分支都在上游启动前准备好。

图中每列对应一次上游送值，`|` 是完成。沿 `20` 看，两种格式的第一行都来自同一次读取。

```text
历史      20         60         |
进度栏    进度 20%   进度 60%   |
日志栏    日志 20%   日志 60%   |
```

```js
const { Observable, connect, map, merge } = require('rxjs');
let reads = 0;
const history$ = new Observable(reader => {
  reads++;
  reader.next(20);
  reader.next(60);
  reader.complete();
});
const lines$ = history$.pipe(
  connect(shared$ => merge(
    shared$.pipe(map(n => '进度 ' + n + '%')),
    shared$.pipe(map(n => '日志 ' + n + '%'))
  ))
);
lines$.subscribe(line => console.log(line));
console.log('读取次数', reads);
```

```text
进度 20%
日志 20%
进度 60%
日志 60%
读取次数 1
```

试着在打印读取次数前再加一句 `lines$.subscribe()`。这次读数变成 2，因为每次对最终结果的外部订阅都会建立自己的一组分支。若改用 `share()` 然后分两句先后订阅这个同步来源，第一句返回时历史已经读完，第二句会触发新一轮读取。

<a id="op-connectable"></a>

### `connectable` 的基本用法 · 由业务按钮决定何时连接和断开

`const feed$ = connectable(source$)` 得到一个带 `.connect()` 方法的 Observable。窗口的 `subscribe()` 先登记接收者。「开始监听」按钮调用 `const connection = feed$.connect()` 才接入上游。「停止监听」按钮调用 `connection.unsubscribe()` 断开这份上游订阅。窗口自己的订阅句柄只管那个窗口。

图中 `^` 是窗口订阅，`C` 是主动连接，`!` 是主动断开连接，`·` 表示该格没有值。沿 `20` 向下看，窗口已经打开，上游还没接通。

```text
服务      · ---- 20 ---- · ---- 60 ---- ·
连接      · ---- · ----- C ----------- !
窗口      ^ ---- · ----- · ---- 60 ---- ·
```

```js
const { EventEmitter } = require('node:events');
const { connectable, fromEvent } = require('rxjs');
const download = new EventEmitter();
const feed$ = connectable(fromEvent(download, 'progress'));
const main = feed$.subscribe(n => console.log('主窗口', n));
const detail = feed$.subscribe(n => console.log('详情窗', n));
download.emit('progress', 20);
console.log('连接前监听', download.listenerCount('progress'));
const connection = feed$.connect();
download.emit('progress', 60);
main.unsubscribe();
detail.unsubscribe();
console.log('关窗后监听', download.listenerCount('progress'));
connection.unsubscribe();
console.log('断开后监听', download.listenerCount('progress'));
```

```text
连接前监听 0
主窗口 60
详情窗 60
关窗后监听 1
断开后监听 0
```

把 `download.emit('progress', 20)` 移到 `feed$.connect()` 之后，两个窗口就都能收到 20。即使窗口全关了，连接也可以继续。这是服务主动管理的资源。上游自己完成或报错也会结束这份连接。

### 旧项目里的多播操作符怎样读？

RxJS 7.8.2 已将以下六个操作符标为弃用。读旧代码时，先看哪种 Subject 在分发，再看谁接通上游。下面的 `publish*` 对照采用不带选择函数的写法。窗口先订阅，随后调用 `.connect()`，来源同步送出 `20、60` 并完成，复查窗最后才订阅。[RxJS 多播迁移说明](https://rxjs.dev/deprecations/multicasting)

<a id="publish-timeline"></a>

| 操作符 | 提前订阅的主窗口依次收到 | 完成后才订阅的复查窗依次收到 |
| --- | --- | --- |
| `publish()` | 20、60、完成 | 完成 |
| `publishBehavior(0)` | 0（连接前）、20、60、完成 | 完成 |
| `publishReplay(1)` | 20、60、完成 | 60、完成 |
| `publishLast()` | 完成时才收到 60，紧接着完成 | 60、完成 |

<a id="op-multicast"></a>

#### `multicast` 的基本用法 · 在旧代码中指定分发用的 Subject

`multicast(() => new Subject())` 接受一个返回 Subject 的工厂。省略第二个参数时，返回的流要由 `.connect()` 启动。最短的时序是「两个窗口都订阅 → 连接 → 同一个 20 交给两窗」。先猜删掉最后一行后能看到几行。

```js
const { Subject, multicast, of } = require('rxjs');
const feed$ = of(20).pipe(multicast(() => new Subject()));
feed$.subscribe(n => console.log('主窗口', n));
feed$.subscribe(n => console.log('详情窗', n));
feed$.connect();
```

```text
主窗口 20
详情窗 20
```

删掉 `.connect()` 后两窗都没有值。旧代码也可以传入一个已建好的 Subject 实例。看到带第二个参数的 `multicast(factory, selector)`，表示用选择函数组织分支，今天对应 `connect(selector, { connector: factory })`。

<a id="op-publish"></a>

#### `publish` 的基本用法 · 在旧代码中让已登记的窗口一起接收实时值

`source$.pipe(publish())` 使用普通 Subject。看全图的第一行，主窗口早到能听到两项，复查窗晚到只能收到完成。试着把主窗口订阅也移到 `.connect()` 之后，预先判断会少哪两行。[四种 publish 的时序对照](#publish-timeline)

```js
const { of, publish } = require('rxjs');
const feed$ = of(20, 60).pipe(publish());
feed$.subscribe(n => console.log('主窗口', n));
feed$.connect();
feed$.subscribe({
  next: n => console.log('复查窗', n),
  complete: () => console.log('复查窗 完成')
});
```

```text
主窗口 20
主窗口 60
复查窗 完成
```

移动后主窗口的打印函数不会执行。旧重载 `publish(selector)` 会在订阅结果时自动接好选择函数的分支，新代码可写 `connect(selector)`。

<a id="op-publishbehavior"></a>

#### `publishBehavior` 的基本用法 · 在旧代码中先发一个已知的初始值

`publishBehavior(0)` 采用 BehaviorSubject，参数是初始值。看全图第二行，主窗口刚订阅就有 0，上游要等连接后才送来 20。先猜删掉 `.connect()` 时哪一行会留下。[四种 publish 的时序对照](#publish-timeline)

```js
const { of, publishBehavior } = require('rxjs');
const feed$ = of(20, 60).pipe(publishBehavior(0));
feed$.subscribe(n => console.log('主窗口', n));
feed$.connect();
```

```text
主窗口 0
主窗口 20
主窗口 60
```

删掉连接后仍打印「主窗口 0」。在手动管理连接的新写法里，可以把 `() => new BehaviorSubject(0)` 作为 `connectable` 的 `connector`。

<a id="op-publishreplay"></a>

#### `publishReplay` 的基本用法 · 在旧代码中给晚开的窗口补历史

`publishReplay(1)` 使用容量为 1 的 ReplaySubject。看全图第三行，20 被 60 替换，复查窗在结束后仍能补到 60。把参数改成 2，猜第一行会变成什么。[四种 publish 的时序对照](#publish-timeline)

```js
const { of, publishReplay } = require('rxjs');
const feed$ = of(20, 60).pipe(publishReplay(1));
feed$.connect();
feed$.subscribe({
  next: n => console.log('复查窗', n),
  complete: () => console.log('复查窗 完成')
});
```

```text
复查窗 60
复查窗 完成
```

改成 2 会在最前面多一行「复查窗 20」。如果用 `connectable` 重写这一例，要保留完成后的缓冲，应同时给出 `connector: () => new ReplaySubject(1)` 和 `resetOnDisconnect: false`。默认的 `connectable` 在连接结束时会换一个新 Subject。

<a id="op-publishlast"></a>

#### `publishLast` 的基本用法 · 在旧代码中把最后一项留到正常完成时

`publishLast()` 使用 AsyncSubject。看全图第四行，20 和 60 到达时先暂存，等完成才发出 60。把来源改成 `of()`，猜还有没有最终值。[四种 publish 的时序对照](#publish-timeline)

```js
const { of, publishLast } = require('rxjs');
const feed$ = of(20, 60).pipe(publishLast());
feed$.subscribe({
  next: n => console.log('最终值', n),
  complete: () => console.log('完成')
});
feed$.connect();
```

```text
最终值 60
完成
```

空来源只会打印「完成」。若结果必须等任务成功结束才交付，今天也可以选用 AsyncSubject 作为连接器。

<a id="op-refcount"></a>

#### `refCount` 的基本用法 · 在旧代码中按订阅人数自动连接和断开

老项目里常见 `source$.pipe(publish(), refCount())`。前者提供多播能力，后者管理连接。人数从 `0 → 1 → 2 → 1 → 0`，上游在第一次从 0 到 1 时接通，在最后一次从 1 到 0 时断开。这里的 `refCount()` 是旧操作符，`shareReplay({ refCount: true, bufferSize: 1 })` 中的同名字段是配置项。

```js
const { Observable, publish, refCount } = require('rxjs');
const feed$ = new Observable(() => {
  console.log('接通');
  return () => console.log('断开');
}).pipe(publish(), refCount());
const main = feed$.subscribe();
const detail = feed$.subscribe();
main.unsubscribe();
console.log('主窗口已关');
detail.unsubscribe();
```

```text
接通
主窗口已关
断开
```

让详情窗再晚一点退出，连接就会多留那一段时间。迁移时也要核对完成、出错、人数归零后重新订阅的表现。例如上游还活着，两窗退出前最后一笔为 20。旧 `publishReplay(1), refCount()` 会断开上游却保留 20，后来的人先补到 20 再重连。现代 `shareReplay({ bufferSize: 1, refCount: true })` 此时会清掉旧缓冲，新来的窗口等待下一笔。

### 练习 · 一个窗口也不在时发生了什么？

两个窗口看同一项尚未结束的下载。主窗口先打开，服务报告 20，详情窗打开时要立刻显示 20。两个窗口全部关掉后，服务在原地继续运行并报告 40。需求是零个窗口时撤掉监听，复查窗重开时先留白，等服务下一次主动上报 60 再显示。你会在 `share()`、`shareReplay(1)` 和带配置的 `shareReplay` 之间怎么选？

<details>
<summary>提示</summary>

先判断详情窗能不能补到 20，再判断订阅人数降为零时谁仍在听 40。两次判断都要成立。

</details>

<details>
<summary>参考解法</summary>

用 `shareReplay({ bufferSize: 1, refCount: true })`。下面还数了接入与撤掉监听的次数，三次开窗只接入两次。把配置换成 `shareReplay(1)`，观察复查窗打开时会先看到哪笔。

```js
const { Observable, Subject, shareReplay } = require('rxjs');
const service = new Subject();
let starts = 0;
let stops = 0;
const progress$ = new Observable(reader => {
  starts++;
  const listener = service.subscribe({
    next: n => reader.next(n),
    error: err => reader.error(err),
    complete: () => reader.complete()
  });
  return () => {
    listener.unsubscribe();
    stops++;
  };
}).pipe(shareReplay({ bufferSize: 1, refCount: true }));

const main = progress$.subscribe(n => console.log('主窗口', n));
service.next(20);
const detail = progress$.subscribe(n => console.log('详情窗', n));
main.unsubscribe();
detail.unsubscribe();
console.log('全关时', starts, stops);
service.next(40);
const review = progress$.subscribe(n => console.log('复查窗', n));
service.next(60);
review.unsubscribe();
console.log('结束时', starts, stops);
```

```text
主窗口 20
详情窗 20
全关时 1 1
复查窗 60
结束时 2 2
```

换成 `shareReplay(1)` 时，复查窗会先收到 40，再收到 60，结束时接入和撤掉的次数为 1 和 0。换成默认 `share()`，监听按时撤掉，但详情窗打开时缺少 20。

</details>

**声明**　RxJS 7.8.2 的签名和实现。[share](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/share.ts) · [shareReplay](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/shareReplay.ts) · [connect](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/connect.ts) · [connectable](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/connectable.ts) · [旧多播 API 迁移说明](https://rxjs.dev/deprecations/multicasting)

[接着动手 · 诊断归档读完以后重开还会不会请求](book/20.md)

<a id="question-11"></a>

## 第十一问 · 遇到需求却想不起操作符，怎么找？

**问**　操作符太多，我在具体问题里想不到该用哪个。怎样练到能够自己找到、选对并验证？

**答**　假设订单页要求「防止重复导出」。光凭这几个字，有人会想到等待用户停一会儿再处理，有人会想到让两次点击排队。先把一句需求写成几次具体操作，尤其要写出**哪一刻最容易做错**。有了这组输入，你就能按行为查找，即使忘了操作符名字，也能判断查到的答案合不合适。

下次卡住时，可以在草稿上写三行。第一行写「谁发来一项，这一项是什么」。第二行写「如果这时候又发生了什么，我的程序得作出选择」。第三行写「这个选择做对了，我会看到什么，后台实际做几次」。第二行能帮你缩小查找范围，第三行用来验收候选写法。

### 先写出能区分两种做法的输入

用户希望点一下就开始导出。导出期间再点算误触，任务完成后可以再导出。一次点击相当于一项输入，一次被接受的点击会启动一个持续一段时间的任务。

| 用户怎么操作 | 这时应该发生什么 |
| --- | --- |
| 点第 1 次 | 立刻启动第 1 次导出 |
| 第 1 次仍在进行，又点第 2 次 | 继续做第 1 次。第 2 次丢掉，之后也不用补做 |
| 第 1 次完成，用户点第 3 次 | 立刻启动第 3 次导出 |

**只点一次，排队和忽略都会通过。** 要区分两者，就让第 2 次恰好落在第 1 次还没完成的时候，再数到底启动了几次导出。即使页面最后只显示一个下载链接，后台也可能已经生成了两份文件，所以要数实际启动的任务。

### 把决定说成一句可以搜索的话

本题真正要决定的是「前一个任务没完成，又来一项怎么办」。可以翻到第五问的「管理输入触发的新流」，也可以直接搜 `RxJS 忽略新点击 直到上一个请求完成` 或 `rxjs ignore new emissions while previous request is active`。如果连类别也叫不出，用官方决策树按想得到的行为查找。[RxJS 操作符决策树](https://rxjs.dev/operator-decision-tree)

「重复」这个词在另一道题里会指向完全不同的地方。用户只点了一次，主窗口和详情窗却各自请求了同一份数据，这时要数的是**上游订阅次数**，搜索词就该换成 `rxjs share one subscription between subscribers`。决定搜索方向的，是第二次工作究竟从哪儿来。[第十问的共享订阅](#op-share)

<a id="op-exhaustmap"></a>

### `exhaustMap` 的基本用法 · 任务未完成时忽略新输入

查到的候选里，`exhaustMap(startExport)` 符合导出规则。空闲时来一次点击，RxJS 把这次点击的值传给 `startExport`，订阅它返回的任务流，并把任务流的值转给下游。任务流还没完成时，新点击会被忽略，连 `startExport` 都不会被调用。任务流正常完成后，下次点击才有机会启动新任务。

从左到右读。数字是第几次点击，`·` 是这一格没有动作，`|` 是第 1 个任务完成。第 3 次导出在例子里会立刻返回文件。沿着第 2 次点击向下看，「启动任务」这一行应当是空的。

```text
点击        1      2      ·       ·      3
第1个任务   开始   ·      文件1   |
启动任务    1      ·      ·       ·      3
收到文件    ·      ·      文件1   ·      文件3
```

在项目根目录新开 `node`，粘贴下面的代码。用第八问的 Subject 手动决定第一份文件何时就绪、任务何时完成。后面获准启动的导出用 `of` 立刻送出文件并完成。先猜如果只收到第一份文件，任务一直没发完成通知，第 3 次点击还能不能启动。[Subject 的基本用法](#op-subject)

```js
const { Subject, of, exhaustMap } = require('rxjs');
const clicks = new Subject();
const firstFile = new Subject();

function startExport(id) {
  console.log('启动导出', id);
  return id === 1 ? firstFile : of('报表' + id + '.csv');
}

clicks.pipe(exhaustMap(startExport)).subscribe(file => console.log('收到', file));
clicks.next(1);
clicks.next(2);
firstFile.next('报表1.csv');
firstFile.complete();
clicks.next(3);
clicks.complete();
```

```text
启动导出 1
收到 报表1.csv
启动导出 3
收到 报表3.csv
```

删掉 `firstFile.complete()`，就只剩前两行。反过来，把第 2 次点击挪到 `firstFile.complete()` 后面，三次都会启动。这两处改动说明，决定接不接受下一次点击的是**前一条任务流的完成时刻**。

### 回到导出按钮 · 改一句需求，再选一次

把真实按钮的点击流放在 `pipe` 前面，把真正发起导出的调用放进 `startExport`，并让它返回代表这次任务的流。这样你数的是实际开始的导出。如果按钮回调已经启动了请求，后面的操作符就来不及阻止那次启动。

现在只改一句需求——每次点击代表一份必须生成的报表，忙时排队，不能漏。还是这三次点击，第 1 次结束后必须补做第 2 次。把例子中导入和调用的 `exhaustMap` 都换成第六问提过的 `concatMap`，会依次启动 1、2、3。同一组输入，第二次点击的命运变了，候选就分得开。

练习时可以给自己留一道反向提问。正面写「任务进行中又点一次，第二次该丢还是该排队？」，背面写「丢用 `exhaustMap`，排队用 `concatMap`」，再附这组三次点击。下次只看正面，先说应该启动哪几次，再试着写 `pipe`。如果一组熟悉的操作符已经能满足这些可观察的要求，也可以直接用这组写法。

### 练习 · 拖动滑块时，谁有权触发预览？

滑块有两条输入。位置流有初始值 20，拖动时持续报告新位置。松手流只报告「松开了」，事件里不带位置。用户拖到 60，手按着停两秒才松开，随后又按下并拖到 80，还没松手。需求是每次松手才更新预览。先写下什么时候应该有输出、值是多少，再用一句不含操作符名字的话描述你要找的行为。

<details>
<summary>提示</summary>

分别看「手停着」和「手松开」这两个时刻。哪一个事件允许更新？它缺的那个数可以从哪里拿？

</details>

<details>
<summary>参考解法</summary>

可以搜 `rxjs on release get latest value from another stream`。只有松手会触发预览，位置流提供松手那一刻的最新位置。用第九问的 `withLatestFrom`，把松手流放在 `pipe` 前面。在新的 `node` 提示符里先运行到 `position.next(60)`，停两秒观察，再继续输入剩下两行。[withLatestFrom 的基本用法](#op-withlatestfrom)

```js
const { BehaviorSubject, Subject, withLatestFrom } = require('rxjs');
const position = new BehaviorSubject(20);
const released = new Subject();
released.pipe(withLatestFrom(position)).subscribe(([, n]) => console.log('预览', n));
position.next(60);
released.next();
position.next(80);
```

```text
预览 60
```

停两秒时输出零次，松手时输出一次 60，下一轮拖到 80 时也没有增加输出。若用「停止移动一段时间」当条件，用户还按着滑块时预览就可能提前更新。

</details>

**声明**　查看项目所用 RxJS 7.8.2 的签名和实现。[exhaustMap](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/exhaustMap.ts) · [concatMap](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concatMap.ts)

[接着动手 · 挑一道陌生题，从输入写到验收](book/18.md)

<a id="question-12"></a>

## 第十二问 · 为什么有的参数传一个值，有的传一个函数？

**问**　有的 RxJS 操作符或构造函数要我传一个值，有的要我传一个函数。两种设计各解决什么问题？我怎么看出 RxJS 会怎样用它？

**答**　下载器每收到一块数据，就要刷新「已下载多少 KB」。新下载从 0 KB 开始，这个起点现在就能给。至于下一块到达时累计多少，要等下载器报告块大小才能算，你现在能给的是计算规则。学会分清**这个参数代表什么、由谁在什么时刻使用**，就能读懂这两种签名。函数本身也能作为一项数据交给订阅者。

<a id="op-scan"></a>

### `scan` 的基本用法 · 给出起点，每来一笔就计算并发出新的累计值

`scan((total, chunk) => total + chunk, 0)` 是一个操作符。这两个参数刚好放在一起。第二个参数 `0` 是你给的起点。第一个参数是你写的累计函数，每当上游送来一块数据，RxJS 就用「上次的累计值」和「这次的块大小」调用它。返回的数字会发给下游，也会成为下一次计算的起点。

从左到右读，数字单位都是 KB，括号里是本次调用的两个参数，`|` 表示完成。看第二列，`total` 来自上次的返回值 20，`chunk` 来自这次上报的 30。

```text
块大小      20       30        |
回调参数    (0,20)   (20,30)
累计输出    20       50        |
```

在项目根目录新开 `node`，粘贴整段。先猜主窗口收到的第一项是 0 还是 20。

```js
const { of, scan } = require('rxjs');
const total$ = of(20, 30).pipe(
  scan((total, chunk) => total + chunk, 0)
);
total$.subscribe(kb => console.log('已下载', kb, 'KB'));
```

```text
已下载 20 KB
已下载 50 KB
```

这里的 0 只参与第一笔计算。换成断点续传，开始时已经下载了 100 KB，只要把第二个参数改成 `100`，同一个函数就会依次算出 120、150。若上游一块数据都没送就完成，累计函数会被调用零次，也没有累计值输出。

### 回到下载窗口 · 初始值、订阅动作和工厂分别交给谁？

| 写法 | 你提前提供什么 | RxJS 在何时如何使用 |
| --- | --- | --- |
| `new BehaviorSubject(0)` | 下载状态的初始值 | 构造时把 0 保存为当前值。只要还在运行且进度没更新，打开窗口订阅就会收到 0。这里的初始值会交给订阅者。 |
| `new Observable(setup)` | 建立一次订阅的步骤 | 每次直接订阅这个 Observable，RxJS 都会调用 `setup(subscriber)`。你可以用传入的 `subscriber.next(kb)` 交付进度，还可以返回撤掉下载监听的清理函数。 |
| `share({ connector: () => new ReplaySubject(1) })` | 容量 `1`，以及创建新 Subject 的办法 | `1` 指定要保留的笔数。第一个窗口订阅时，`share` 调用工厂建立本轮共享。其他窗口在同一轮加入会共用这个实例。重置后再有人订阅，工厂才会再建一个。 |

这解释了工厂函数的用途。写管道时可以定好「每轮保留一笔」。什么时候需要第一轮、会不会有第二轮，要到有人订阅时才知道。传入一个能创建实例的函数，每轮就能拿到自己的缓冲。[BehaviorSubject 的基本用法](#op-behaviorsubject) · [share 的基本用法](#op-share)

<a id="op-defer"></a>

### `defer` 的基本用法 · 每次订阅时才调用工厂，取得本次来源

`defer(factory)` 是创建函数。你给它一个不需要参数的函数。每次直接订阅 `defer` 返回的流时，RxJS 都调用一次工厂，接上它返回的来源，把那个来源发出的值交给订阅者。工厂可以返回 Observable 或 Promise 等 RxJS 能接入的来源。下面用 `of(kb)` 返回一条发出数字就完成的流。

假设磁盘记录的进度起初是 20 KB，主窗口打开后更新到 50 KB，详情窗这才打开。图中 `·` 表示本格没有调用或通知，`(20,|)` 表示收到 20 后紧接着收到完成。

```text
时刻        定义流    主窗口订阅    记录更新    详情窗订阅
已存 KB     20        20            50          50
工厂调用    ·         读一次        ·           读一次
窗口收到    ·         (20,|)        ·           (50,|)
```

把同一个函数分别交给 `of` 和 `defer`，在新的 `node` 提示符里运行。用变量模拟磁盘记录。先猜 `of(readSaved$)` 的订阅者收到的是函数、数字，还是另一条流。再数「读取记录」出现几次。

```js
const { of, defer } = require('rxjs');
let savedKB = 20;
function readSaved$() {
  console.log('读取记录', savedKB);
  return of(savedKB);
}

const asData$ = of(readSaved$);
const snapshot$ = of(savedKB);
const perWindow$ = defer(readSaved$);

asData$.subscribe(value => console.log('收到原函数', value === readSaved$));
perWindow$.subscribe(kb => console.log('主窗口', kb));
savedKB = 50;
snapshot$.subscribe(kb => console.log('定义时的进度', kb));
perWindow$.subscribe(kb => console.log('详情窗', kb));
```

```text
收到原函数 true
读取记录 20
主窗口 20
定义时的进度 20
读取记录 50
详情窗 50
```

### 回到下载窗口 · 定义时取一次，还是每次开窗再取？

- `of(readSaved$)` 的参数是一项要发出的数据。订阅者拿到函数本身，所以第一行是 `true`，此时读取次数为零。
- `of(savedKB)` 在定义流时拿到数字 20，到订阅时才把 20 发出来。**取值的时刻**和**通知订阅者的时刻**可以不同。
- `defer(readSaved$)` 的参数是工厂。两个窗口各订阅一次，所以会读取两次。若把 `savedKB = 50` 改成 `savedKB = 80`，详情窗就会收到 80。这里的工厂和上面的累计函数都在 `subscribe()` 返回前同步执行。

再看一种只差一对括号的写法。写 `of(readSaved$())` 时，是你的代码当场调用 `readSaved$`，然后把它返回的 Observable 当成一项交给 `of`。订阅者收到那个 Observable 对象。写 `defer(readSaved$)` 时，由 RxJS 在订阅时调用它，并把内层发出的数字交给窗口。

看陌生 API 的签名时，`value: T` 表示这个位置直接接收一项数据，`factory: () => ObservableInput<T>` 表示这个位置接收一个能提供来源的函数。看到函数参数，再查清谁调用、何时调用、给它什么，以及怎样使用返回值，就能预测第一位和第二位订阅者的行为。

### 练习 · 构造函数收到函数，会调用它吗？

有人把下载状态的初始值写成了 `new BehaviorSubject(() => 0)`。还没调用过 `next`，主窗口就订阅了。先判断窗口会收到数字 0，还是那个函数本身。如果初始进度要在创建状态时读一次，又应该怎么写？

<details>
<summary>提示</summary>

回到签名想一想，`BehaviorSubject` 的这个位置约定接收的是「当前值」还是「在每次订阅时读取当前值的步骤」？

</details>

<details>
<summary>参考解法</summary>

第一次会收到函数本身。想在创建状态时读一次，可以先调用函数，再把取到的数字当初值。在新的 `node` 提示符里核对。

```js
const { BehaviorSubject } = require('rxjs');
const readInitial = () => 0;
const holdsFunction = new BehaviorSubject(readInitial);
const holdsNumber = new BehaviorSubject(readInitial());
holdsFunction.subscribe(value => console.log('是原函数', value === readInitial));
holdsNumber.subscribe(value => console.log('初始进度', value));
```

```text
是原函数 true
初始进度 0
```

</details>

**声明**　RxJS 7.8.2 的类型声明写明了累计函数的参数、工厂的返回类型，以及哪些参数按数据接收。[scan](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/scan.ts) · [defer](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/defer.ts) · [of](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/of.ts) · [Observable](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/Observable.ts) · [BehaviorSubject](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/BehaviorSubject.ts)

[接着动手 · 让每次订阅重新决定从哪里读](book/02.md#op-defer)
