# RxJS 操作符学习问答

手里有一个需求时，可以从[十个常用入口](#question-1)选一段代码，自己换一笔输入。已经有了两个候选名字，就从[相似名字怎样选](#question-3)或[为什么分别设计](#question-4)开始。例子使用本教程锁定的 RxJS 7.8.2。[安装与启动 Node](README.md#第一次打开)

<a id="question-1"></a>

## 第一问 · 如果只挑十个，哪些操作符和创建函数最有代表性？

**问**　如果挑十个最有代表性的 RxJS 操作符或创建函数来学，你会怎么挑？为什么选它们？

**答**　我会从订单页、搜索框和进度面板里挑十种常见问题，每种选一个能清楚说明它的 API。每学一个，都能多解决一种需求，而且用两三笔输入就能检查自己是否理解。读完这张表，你可以先说出遇到了哪种问题，再按问题找名字。

表中顺序也是建议的学习顺序。按项目使用的 RxJS 7.8.2，`fromEvent` 和这里独立调用的 `combineLatest` 是创建函数，调用后得到新的 Observable。其余八个是管道操作符，写在 `.pipe(...)` 里。[RxJS 操作符分类](https://github.com/ReactiveX/rxjs/blob/7.8.2/docs_app/content/guide/operators.md#categories-of-operators)

点表里的 API 名可跳到它的注释示例。第一次可以先做订单列表，熟悉单个操作符后再挑战完整的搜索面板。[订单列表组合示例](#example-order-selection) · [搜索面板自测与完整代码](#example-search-panel)

<a id="index-core-operators"></a>

| 顺序 | API | 它代表的问题 | 用什么场景理解 |
| --- | --- | --- | --- |
| 1 | [fromEvent](#op-fromevent) | 外部事件怎样成为流？ | 订阅按钮的点击事件，点一次就收到一项。退订后，这次订阅登记的监听会撤掉。 |
| 2 | [map](#op-map) | 每一项要变成什么？ | 搜索框送来一次输入事件，从中取出当前文字。三次事件对应三个字符串。 |
| 3 | [filter](#op-filter) | 哪些项可以通过？ | 订单依次为「待支付、已支付」。只放行已支付的订单，下游拿到这笔订单本身。 |
| 4 | [scan](#op-scan) | 这一项怎样更新上一步的结果？ | 已收款从 0 元开始，又到账 20 元、30 元，金额栏依次显示 20 元、50 元。 |
| 5 | [debounceTime](#op-debouncetime) | 输入多久没变才值得处理？ | 搜索词快速从「耳」变成「耳机」。用 `debounceTime(300)`，从最后一次输入起安静 300 毫秒后才送出「耳机」。 |
| 6 | [combineLatest](#op-combinelatest) | 多个条件怎样一起决定当前结果？ | 仓库和订单状态各自至少发过一个值后，用户改其中任意一个，都用两者最新的值更新列表。 |
| 7 | [switchMap](#op-switchmap) | 新输入来了，上一项启动的任务怎么办？ | 每个搜索词对应一次查询。收到新词就退订旧查询流，接上新查询流，旧响应晚到也不会盖住新结果。 |
| 8 | [catchError](#op-catcherror) | 一次操作失败后，接下来还要发什么？ | 在单次查询流里接住错误，换成一条发出「查询失败」状态的流。搜索框仍能接收下一个词并再次查询。 |
| 9 | [takeUntil](#op-takeuntil) | 谁来通知这次订阅结束？ | 面板关闭时，关窗通知流发出一项，面板的进度订阅随即完成，撤掉自己的监听。 |
| 10 | [share](#op-share) | 两个订阅者怎样共用一份上游工作？ | 若订阅订单流会新开连接，让列表和角标同时订阅同一个共享流，就只开一条。上游仍在运行时，最后一个视图退出，默认会退订上游。 |

我会先把 `fromEvent`、`map`、`filter` 连起来学。从订单列表接收点击事件，取出被点中的订单，再让已支付的订单通过。接着加进时间、第二个来源或一次异步查询，你就能看见后面的 API 各自解决了什么新问题。

<a id="run-examples"></a>

### 从哪里运行，怎样读图

在这个项目的根目录运行 `node`。每段 JavaScript 都可以单独粘贴到新开的 Node 提示符里。换例子时输入 `.exit`，再运行 `node`。输出框列的是程序用 `console.log` 打印的行。遇到计时例子，一次粘贴整段，再等它打印完。

读代码时，先找 `pipe(...)`，从左到右看每一步把什么交给下一步，再找 `subscribe(...)`，这一行开始本次订阅。变量名末尾的 `$` 表示这个变量装的是一条可订阅的流。

例子里用 `of(a, b)` 按顺序送出两项，然后完成。需要亲手安排事件时，用 `new Subject()` 模拟按钮或服务器，`.next(v)` 表示送来一项，`.complete()` 表示正常结束，`.error(err)` 表示失败。

图从左往右读，同一列表示同一时刻。`·` 是这一格没有通知，`^` 是订阅，`!` 是主动退订，`|` 是完成，`#` 是报错。没有标毫秒的图只表示先后。

<a id="op-fromevent"></a>

### `fromEvent` 的基本用法 · 打开面板才听点击，关掉就撤掉监听

订单面板打开时才需要响应按钮。创建函数 `fromEvent(button, 'click')` 接收事件源和事件名，返回点击流。调用 `subscribe` 时 RxJS 才去登记监听，按钮随后交给监听函数的值就会送给订阅者。下面用 Node 的事件源代替按钮，方便在同一个地方数监听。

```text
按钮    1    ·    2    ·    3
面板    ·    ^    2    !    ·
```

沿点击 2 向下看，它发生在面板订阅期间。先猜哪一行会打印点击编号，再看监听数是否真的回到 0。

```js
const { EventEmitter } = require('node:events');
const { fromEvent } = require('rxjs');
const button = new EventEmitter();
const clicks$ = fromEvent(button, 'click'); // 这里只定义要听哪种事件

console.log('订阅前监听', button.listenerCount('click'));
button.emit('click', 1); // 面板还未打开
const view = clicks$.subscribe(id => console.log('收到点击', id));
console.log('订阅中监听', button.listenerCount('click'));
button.emit('click', 2);

view.unsubscribe(); // 撤掉 view 这次订阅登记的监听
button.emit('click', 3);
console.log('退订后监听', button.listenerCount('click'));
```

```text
订阅前监听 0
订阅中监听 1
收到点击 2
退订后监听 0
```

把退订移到第三次点击后面，会多打印「收到点击 3」。在浏览器里，第一个参数可以直接传实际按钮，订阅者收到的是浏览器给的事件对象。

<a id="op-map"></a>

### `map` 的基本用法 · 把每个输入事件变成搜索词

搜索功能需要输入框里的文字。管道操作符 `map(project)` 让你提供一个转换函数。每来一项，RxJS 用这一项调用函数，再把返回值作为一项送下去。例子用带 `value` 字段的对象表示输入框上报的数据。

```text
输入    {value:' 耳 '}    {value:'耳机'}    |
输出    '耳'              '耳机'            |
```

沿第一列读，输入是一整个对象，输出是去掉两端空格后的文字。若两次转换得到同一个词，会打印几次？

```js
const { of, map } = require('rxjs');
const inputs$ = of({ value: ' 耳 ' }, { value: '耳机' });
const terms$ = inputs$.pipe(
  map(event => event.value.trim()) // event 是当前这一项，返回值交给下游
);
terms$.subscribe(term => console.log('搜索词', term));
```

```text
搜索词 耳
搜索词 耳机
```

把第二个对象的 `value` 也改成 `' 耳 '`，仍然打印两行「搜索词 耳」。每笔输入都各做一次转换。

<a id="op-filter"></a>

### `filter` 的基本用法 · 只有已支付的订单可以通过

发货列表只要已支付的订单。给 `filter` 一个判断函数，RxJS 每收到一笔订单就拿它来问一次。返回 `true` 时发出原订单，返回 `false` 时跳过这笔，继续等下一笔。

```text
订单    17（未支付）    28（已支付）    |
放行    ·               28（已支付）    |
```

第二列的下游需要订单编号，因而它收到的应该是订单对象。如果把判断函数原样传给 `map`，下游会收到什么？

```js
const { of, filter } = require('rxjs');
const orders$ = of({ id: 17, paid: false }, { id: 28, paid: true });
orders$.pipe(
  filter(order => order.paid) // 布尔值只决定放行，传下去的仍是 order
).subscribe(order => console.log('放行订单', order.id));
```

```text
放行订单 28
```

把订单 17 的 `paid` 改为 `true`，就会先打印 17，再打印 28。`map(order => order.paid)` 对原输入则会送出 `false、true` 两个布尔值。[回看 map](#op-map)

<a id="example-order-selection"></a>

### 回到订单列表 · 把点击、取订单、判断支付状态接起来

用户先点未支付的订单 17，再点已支付的订单 28。发货详情窗应该只打开一次。沿着下面这条管道看每一步拿到什么，尤其留意判断函数接收的参数。

```js
const { EventEmitter } = require('node:events');
const { fromEvent, map, filter } = require('rxjs');
const list = new EventEmitter();
const detail = fromEvent(list, 'click').pipe(
  map(click => click.order),    // 点击事件 → 被点中的订单
  filter(order => order.paid)   // 订单 → 通过的仍是这笔订单
).subscribe(order => console.log('打开发货详情', order.id));

list.emit('click', { order: { id: 17, paid: false } });
list.emit('click', { order: { id: 28, paid: true } });
detail.unsubscribe(); // 离开列表，沿整条管道撤掉点击监听
console.log('剩余监听', list.listenerCount('click'));
```

```text
打开发货详情 28
剩余监听 0
```

<a id="op-scan"></a>

### `scan` 的基本用法 · 每次到账都更新金额栏

收款页先后到账 20 元、30 元。写 `scan(reducer, 0)`，第二个参数给出这次订阅的起始金额。每笔到账时，RxJS 把上次累计结果和这次金额传给 `reducer`。函数的返回值会立刻送给页面，也作为下一笔的起点。

```text
到账    20       30        |
入参    (0,20)   (20,30)
总计    20       50        |
```

看第二列，到账金额仍是 30，但计算从 20 开始。若打开面板前已收款 100 元，该改哪一个参数？

```js
const { of, scan } = require('rxjs');
const payments$ = of(20, 30);
payments$.pipe(
  scan((total, amount) => total + amount, 0) // 0 供第一笔计算使用
).subscribe(total => console.log('累计收款', total, '元'));
```

```text
累计收款 20 元
累计收款 50 元
```

把起始值换成 `100`，两次输出就变成 120、150。只订阅还没到账时，`scan` 不会先发出起始值。

<a id="op-debouncetime"></a>

### `debounceTime` 的基本用法 · 停止输入一段时间后才送出搜索词

用户从「耳」接着输入「耳机」，搜索框希望等他停手再查询。`debounceTime(300)` 的参数单位是毫秒。收到一个词就暂存它，等足 300 毫秒。期间来了新词，就替换暂存的词，从新词到达的时刻重新计时。

```text
时刻    连续输入             安静满 300 ms
输入    耳 → 耳机            ·
输出    ·                    耳机
```

沿「耳」往右看，它还在等待时就被「耳机」替换。一次粘贴整段，等半秒看输出。

```js
const { Subject, debounceTime } = require('rxjs');
const words = new Subject();
words.pipe(
  debounceTime(300) // 暂存最后一项，连续输入会重新计时
).subscribe(word => console.log('准备查询', word));

words.next('耳');
words.next('耳机');
setTimeout(() => words.complete(), 500); // 给安静期留出时间，再结束示例
```

```text
准备查询 耳机
```

重开 Node，只粘贴到订阅那一行。输入 `words.next('耳')`，等第一行结果出现，再输入 `words.next('耳机')`，这次会有两行。若在连续输入后立即调用 `words.complete()`，正常完成会先送出暂存的「耳机」再完成。

<a id="op-combinelatest"></a>

### `combineLatest` 的基本用法 · 任一筛选条件变化，都取一组最新条件

订单页面需要同时知道仓库和支付状态。独立调用创建函数 `combineLatest([warehouse, status])`。订阅结果流后，它会订阅数组里的两个来源。两边的值刚一凑齐就输出第一组。此后任意一边更新，都会按参数顺序交出两边的一组最新值。

```text
仓库    主仓    ·            分仓          ·
状态    ·       已支付       ·             待支付
组合    ·       主仓/已支付  分仓/已支付   分仓/待支付
```

第一列只有仓库，暂时拼不出完整条件。第三列只有仓库更新，支付状态沿用上次的「已支付」。如果「已支付」那次通知没来，第一组会用哪个仓库？

```js
const { Subject, combineLatest } = require('rxjs');
const warehouse = new Subject();
const status = new Subject();
combineLatest([warehouse, status]).subscribe(([place, payment]) => {
  console.log('查询', place, payment); // 两个变量对应传入数组的两个位置
});

warehouse.next('主仓');    // 还缺支付状态
status.next('已支付');     // 第一组条件齐了
warehouse.next('分仓');
status.next('待支付');
warehouse.complete();
status.complete();
```

```text
查询 主仓 已支付
查询 分仓 已支付
查询 分仓 待支付
```

删掉 `status.next('已支付')` 再跑，只会查询一次「分仓 待支付」。在状态首次到达前，仓库已经更新到了分仓。

<a id="op-switchmap"></a>

### `switchMap` 的基本用法 · 搜索词一换，页面只听新查询

用户先搜「耳」，又改成「耳机」。两次查询都已经发起，第二次先返回。用 `switchMap(query)` 时，每个新词到来，RxJS 会退订上一个查询流，拿新词调用 `query` 并订阅它返回的流。页面收到当前查询流交来的结果。真实网络传输能否中止，还取决于查询来源有没有在退订时取消请求。

```text
搜索词      耳    耳机    ·         ·
服务返回    ·     ·       耳机列表   耳的旧列表
页面显示    ·     ·       耳机列表   ·
```

最后一列里服务确实回了旧结果。先猜页面还会不会打印它。两个 Subject 分别充当两次查询的响应，因而你可以手动决定哪次先返回。

```js
const { Subject, switchMap } = require('rxjs');
const terms = new Subject();
const slowReply = new Subject();
const fastReply = new Subject();
function query(term) {
  console.log('发起查询', term);
  return term === '耳' ? slowReply : fastReply; // 返回这次任务的结果流
}

const panel = terms.pipe(switchMap(query)).subscribe(rows => console.log('显示', rows));
terms.next('耳');
terms.next('耳机');          // 此刻从 slowReply 切到 fastReply
fastReply.next('耳机列表');
slowReply.next('耳的旧列表');
panel.unsubscribe();          // 同时退出搜索词和当前查询
```

```text
发起查询 耳
发起查询 耳机
显示 耳机列表
```

若把旧响应挪到第二次输入之前，页面会先显示「耳的旧列表」。当时它仍是当前查询。只有新词**到达这个操作符**时才会发生切换。

<a id="op-catcherror"></a>

### `catchError` 的基本用法 · 查询失败后，接上一条能显示失败状态的流

订单面板已经收到一行，随后查询超时。你希望页上已有的订单保留，并再显示失败消息。源正常送来的值会照常通过 `catchError`。一旦源报错，RxJS 拿错误对象调用你的函数，订阅函数返回的替代来源，继续把它送出的值交给页面。

```text
查询    订单17    #超时
替代    ·         (加载失败,|)
页面    订单17    (加载失败,|)
```

括号内的失败消息和完成紧接着到达。沿 `#` 向下看，错误对象交给处理函数，页面的 `next` 接到的是替代来源发出的文字。如果替代来源直接完成，页面还能打印失败消息吗？

```js
const { Subject, of, catchError } = require('rxjs');
const request = new Subject();
request.pipe(
  catchError(err => {
    console.log('收到错误', err.message);
    return of('加载失败'); // 发出一项失败状态，再正常完成
  })
).subscribe({
  next: text => console.log('页面', text),
  complete: () => console.log('本次结束')
});
request.next('订单17');
request.error(new Error('超时')); // 模拟本次查询以错误结束
```

```text
页面 订单17
收到错误 超时
页面 加载失败
本次结束
```

把替代来源改成 `of()`，会少打印「页面 加载失败」，仍会打印「本次结束」。如果页面还要处理下一次搜索，把 `catchError` 放进每次查询自己的管道。[搜索面板的完整示例](#example-search-panel)

<a id="op-takeuntil"></a>

### `takeUntil` 的基本用法 · 关窗通知一到，就结束本次进度订阅

下载仍在后台运行，关闭面板后就该撤掉它的进度监听。`progress$.pipe(takeUntil(closed))` 会监听进度和关窗两条流。关窗流第一次发值时，输出立即完成，同时退订进度来源。关窗通知的内容可以留空。

```text
进度    20    ·      60
关窗    ·     关闭   ·
面板    20    |      ·
```

沿「关闭」向下看，面板此刻完成。先预测之后会不会打印 60%，再数一次下载服务上还剩几个监听。

```js
const { EventEmitter } = require('node:events');
const { Subject, fromEvent, takeUntil } = require('rxjs');
const download = new EventEmitter();
const closed = new Subject();
fromEvent(download, 'progress').pipe(takeUntil(closed)).subscribe({
  next: n => console.log('进度', n + '%'),
  complete: () => console.log('面板完成')
});

console.log('关窗前监听', download.listenerCount('progress'));
download.emit('progress', 20);
closed.next();       // 这次 next 触发 takeUntil
closed.complete();   // 关窗通知自身随后结束
download.emit('progress', 60);
console.log('关窗后监听', download.listenerCount('progress'));
```

```text
关窗前监听 1
进度 20%
面板完成
关窗后监听 0
```

只删掉 `closed.next()` 再跑，面板还会显示 60%，关窗后监听数仍为 1。通知流只完成、一次值都没发时，`takeUntil` 会继续转发进度。

<a id="op-share"></a>

### `share` 的基本用法 · 两个窗口共用一份上游监听

主窗口已经显示了 20% 的下载进度，详情窗这才打开。两个窗口都订阅**同一个** `source$.pipe(share())` 的返回值。默认第一位订阅者接通上游，同一轮里后来的人只收接下来的值。只要上游仍在运行，最后一位退出时就退订上游。

```text
进度      ·    20    ·    60    ·    ·
主窗口    ^    20    ·    60    !
详情窗    ·    ·     ^    60    ·    !
监听数    1    1     1    1     1    0
```

沿 60 这一列看，一次上报交给了两个窗口。若只关主窗口，下载服务上还剩几个监听？去掉共享时，两份画面看上去会一样，可以用服务上的监听数区分两种写法。

```js
const { EventEmitter } = require('node:events');
const { fromEvent, share } = require('rxjs');
const download = new EventEmitter();
const progress$ = fromEvent(download, 'progress').pipe(share());
const main = progress$.subscribe(n => console.log('主窗口', n));
download.emit('progress', 20);
const detail = progress$.subscribe(n => console.log('详情窗', n));
console.log('两个窗口的监听数', download.listenerCount('progress'));

download.emit('progress', 60); // 同一份通知交给两位订阅者
main.unsubscribe();
console.log('只剩详情窗', download.listenerCount('progress'));
detail.unsubscribe();
console.log('全部关窗后', download.listenerCount('progress'));
```

```text
主窗口 20
两个窗口的监听数 1
主窗口 60
详情窗 60
只剩详情窗 1
全部关窗后 0
```

去掉 `.pipe(share())` 再运行，「两个窗口的监听数」会变成 2。若每个窗口各自调用一次 `source$.pipe(share())`，也会得到两份共享流。示例只创建一次 `progress$`，两个窗口都订阅它。默认 `share()` 在来源正常完成后会重置，完成后才来的窗口会重新订阅上游。

**留给你判断**　搜索框有两条验收条件。第一条是用户在 200 毫秒内连续改词三次，停手后只发起最后一次查询。第二条是两次改词相隔一秒，两次查询都已发起，旧响应晚到时也不能覆盖新结果。你会分别用表中哪一个 API？可以分别数「发起了几次查询」和「哪一次结果能更新页面」来验证。

<details>
<summary>提示</summary>

分别圈出「请求还没开始」和「两次请求都已经开始」的时刻。一个问题要选出该发的词，另一个问题要选出页面还应该接收的响应。

</details>

<details>
<summary>参考答案</summary>

第一条选 `debounceTime(300)`，控制哪几个词有机会触发查询。第二条选 `switchMap`，新词进入后切换到新查询流，控制哪一次查询的返回值还能到达页面。真实请求能否在网络层被中止，取决于查询来源如何处理退订。

</details>

**速查**　[从十种常见需求找到对应的 API](#index-core-operators)

**声明**　RxJS 7.8.2 创建函数的签名和实现。[fromEvent](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/fromEvent.ts) · [combineLatest](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/combineLatest.ts)

管道操作符的签名和实现。[map](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/map.ts) · [filter](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/filter.ts) · [scan](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/scan.ts) · [debounceTime](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/debounceTime.ts) · [switchMap](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/switchMap.ts) · [catchError](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/catchError.ts) · [takeUntil](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/takeUntil.ts) · [share](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/share.ts)

[接着动手 · 用日志面板串起筛选和计数](book/00.md)

<a id="question-2"></a>

## 第二问 · 学会多少个操作符，可以从容应对大部分场景？

**问**　日常写 RxJS，要熟练掌握多少个操作符，遇到大部分需求才能比较从容？

**答**　如果你主要做搜索、表单、列表请求和面板监听，我建议先把目标定在 **15 个左右**。沿用第一问的口径，把创建函数也算进去。这个数字是针对这些前端需求给你的学习建议。先用前十个独立做出一个搜索面板，再根据实际需求补五个，就能把「取最新结果」扩展到排队、并行、忽略重复操作等规则。

<a id="index-next-operators"></a>

| 在前十个之外，遇到什么具体需求？ | 我会补的 API |
| --- | --- |
| 相邻两次输入都是同一个搜索词，只想查一次。例如依次输入「耳机、耳机、音箱、耳机」，应查询「耳机、音箱、耳机」。 | [distinctUntilChanged](#op-distinctuntilchanged) |
| 筛选条件有初始值。改条件只更新选项，点「查询」时才读取当时的条件并发请求。 | [withLatestFrom](#op-withlatestfrom) |
| 每次保存都要留档，后一版要等前一版确认保存后才提交。 | [concatMap](#op-concatmap) |
| 几份独立附件可以同时上传，每一份的结果都要接收。 | [mergeMap](#op-mergemap) |
| 报表导出期间又点按钮，算一次误触，忙完也不用补做。 | [exhaustMap](#op-exhaustmap) |

这份清单合计是 13 个管道操作符和 2 个创建函数。练习时可以给同一组输入换一句需求。例如第一次保存还没完成，又点了一次。两版都得留档时，应该启动两次，第二次要等。若忙时的点击算误触，应该只启动一次。能在写代码前说出这两个结果，再通过请求次数核对，就知道自己掌握了排队和忽略的差别。

下面五段也各自在新开的 `node` 里运行。留意「开始保存」和「已保存」分别在哪一刻打印。前者说明保存函数被调用，后者说明回执已经到了页面。上传和导出也可以这样数。[运行方法和读图符号](#run-examples)

<a id="op-distinctuntilchanged"></a>

### `distinctUntilChanged` 的基本用法 · 紧接着来的词相同就省掉这一次

搜索框可能连续两次报告「耳机」。订阅后，第一项一定通过，随后每项都与**上一次放行的值**比较。用默认的 `distinctUntilChanged()` 比较字符串时，内容相同就跳过。中间换过词，之后再搜「耳机」仍是有效输入。

```text
输入    耳机    耳机    音箱    耳机    |
输出    耳机    ·       音箱    耳机    |
```

沿最后一个「耳机」往前看，上次通过的是「音箱」。如果删掉中间的「音箱」，最后一格还会有输出吗？

```js
const { of, distinctUntilChanged } = require('rxjs');
const terms$ = of('耳机', '耳机', '音箱', '耳机');
terms$.pipe(
  distinctUntilChanged() // 只和上一笔放行的词比较
).subscribe(term => console.log('查询', term));
```

```text
查询 耳机
查询 音箱
查询 耳机
```

删掉「音箱」就只打印一次。若上游发的是订单对象，默认用 `===` 比较，两个分别创建的对象可以有相同的订单编号。业务若按编号判重，可以传 `distinctUntilChanged((prev, curr) => prev.id === curr.id)`，回调返回 `true` 表示这次与上次相同，应跳过。

<a id="op-withlatestfrom"></a>

### `withLatestFrom` 的基本用法 · 点击时取当前筛选条件

订单页允许用户先改条件，等点「查询」才发请求。`clicks.pipe(withLatestFrom(status))` 中，点击流决定输出时刻，状态流提供最近的值。点击到达时，如果已经收到过状态，就送出 `[这次点击, 最近状态]`。如果还没有状态，这次点击就会跳过。这里用带初始值的 `new BehaviorSubject('全部')` 表示状态，订阅时就能拿到「全部」。

```text
点击    ·       工具栏       ·         ·         重试
状态    全部    ·            待支付    已支付    ·
查询    ·       工具栏/全部  ·         ·         重试/已支付
```

沿「待支付」向下看，这一格只记住条件。猜猜一共会发起几次查询。

```js
const { Subject, BehaviorSubject, withLatestFrom } = require('rxjs');
const clicks = new Subject();
const status = new BehaviorSubject('全部'); // 即使没选过，也有当前状态
const panel = clicks.pipe(withLatestFrom(status)).subscribe(([button, selected]) => {
  console.log('发起查询', button, selected);
});

clicks.next('工具栏');
status.next('待支付');
status.next('已支付'); // 这两次只改状态，下一次点击才读取
clicks.next('重试');
panel.unsubscribe();
```

```text
发起查询 工具栏 全部
发起查询 重试 已支付
```

把状态改成 `new Subject()` 再跑。第一次点击时还没有状态，这次点击就过去了，只会打印第二行。若产品要求「只改筛选条件也要立刻查询」，第一问的 `combineLatest([clicks, status])` 在两侧都有值后能响应任一侧更新。[回看 combineLatest](#op-combinelatest)

<a id="op-concatmap"></a>

### `concatMap` 的基本用法 · 每一版草稿都按顺序保存

用户点击保存版本 1，请求尚未完成就又保存版本 2。服务器需要依次写入两个版本。`concatMap(saveVersion)` 会在轮到某个版本时，拿它调用保存函数并订阅返回的流。上一条保存流正常完成，才会从队列取下一版。第一笔发过回执但还没完成时，第二笔仍要等。

```text
提交版本    1       2    ·          ·
第一笔      开始    ·    回执1      |
启动保存    1       ·    ·          2
页面回执    ·       ·    回执1      回执2
```

沿版本 2 向下看，它来了，但保存函数还没被调用。下面让它在轮到时立刻成功。先预测第二次「开始保存」会出现在提示文字前还是后。

```js
const { Subject, of, concatMap } = require('rxjs');
const saves = new Subject();
const firstAck = new Subject();
function saveVersion(version) {
  console.log('开始保存', version); // 放在函数里，才数得到真实的启动次数
  return version === 1 ? firstAck : of('回执2');
}
saves.pipe(concatMap(saveVersion)).subscribe(ack => console.log('已保存', ack));

saves.next(1);
saves.next(2);             // 先排队
firstAck.next('回执1');    // 已有返回值，第一条流仍然开着
console.log('准备结束第一笔');
firstAck.complete();       // 到这里才启动版本 2
saves.complete();
```

```text
开始保存 1
已保存 回执1
准备结束第一笔
开始保存 2
已保存 回执2
```

删掉 `firstAck.complete()`，即使点击流最后完成，版本 2 也不会启动。这种串行保存要求单次请求能在相应的写入完成后正常结束。

<a id="op-mergemap"></a>

### `mergeMap` 的基本用法 · 多份附件并行上传，每一份结果都要接收

用户一次选了合同、照片、清单。允许同时上传两份，每份成功都要显示。`mergeMap(upload, 2)` 的函数接收本次要上传的文件，返回它的结果流。数字 `2` 是同时处于活动状态的内层订阅上限。名额满时后来的文件会等待。每条流发出结果就转给页面，完成后空出的名额给下一份。

```text
时刻        选中三份      照片完成    清单完成    合同完成
开始上传    合同、照片    清单        ·           ·
页面收到    ·             照片        清单        合同
```

看「照片完成」这一列。页面先显示照片，清单同时有机会开始上传。若把上限调成 3，清单还要等照片吗？

```js
const { Subject, of, mergeMap } = require('rxjs');
// 每份文件有自己的响应流，方便手动安排完成顺序。
const replies = { 合同: new Subject(), 照片: new Subject(), 清单: new Subject() };
function upload(name) {
  console.log('开始上传', name);
  return replies[name];
}
of('合同', '照片', '清单').pipe(mergeMap(upload, 2)).subscribe({
  next: name => console.log('已上传', name),
  complete: () => console.log('全部完成') // 所有文件的上传流都结束才执行
});

function finish(name) {
  replies[name].next(name);  // 交付这一份的结果
  replies[name].complete();  // 释放一个并发名额
}
finish('照片');
finish('清单');
finish('合同');
```

```text
开始上传 合同
开始上传 照片
已上传 照片
开始上传 清单
已上传 清单
已上传 合同
全部完成
```

把 `2` 改成 `3`，三行「开始上传」会连续出现，回执仍按照片、清单、合同的顺序到达。如果一份附件报错，未处理的错误会结束整个结果流。若其余上传应该继续，让 `upload` 返回的每条流分别处理自己的错误。[回看 catchError](#op-catcherror)

<a id="op-exhaustmap"></a>

### `exhaustMap` 的基本用法 · 导出没结束时忽略重复点击

导出按钮第一次点击有效。报表生成中再点算误触，任务完成后可以再点。`exhaustMap(startExport)` 在空闲时拿点击值调用函数，并订阅函数返回的任务流。忙时到达的点击会丢掉，连函数都不会调用，因此请求应在这个函数里启动。

```text
点击        1      2    ·       ·    3
第一笔      开始   ·    文件1   |
实际启动    1      ·    ·       ·    3
收到文件    ·      ·    文件1   ·    文件3
```

沿第 2 次点击向下看，既没有新任务，也没有待补做的任务。让第 1 次导出慢一点，其余获准启动的导出立刻成功。如果第 2 次点击来得更晚，发生在第一笔完成以后，一共会启动几次？

```js
const { Subject, of, exhaustMap } = require('rxjs');
const clicks = new Subject();
const firstFile = new Subject();
function startExport(id) {
  console.log('启动导出', id);
  return id === 1 ? firstFile : of('报表' + id + '.csv');
}
clicks.pipe(exhaustMap(startExport)).subscribe(file => console.log('收到文件', file));

clicks.next(1);
clicks.next(2);               // 第一笔还在运行，exhaustMap 跳过这次点击
firstFile.next('报表1.csv');
firstFile.complete();          // 第一笔结束，exhaustMap 可以再次接受点击
clicks.next(3);
clicks.complete();
```

```text
启动导出 1
收到文件 报表1.csv
启动导出 3
收到文件 报表3.csv
```

把第 2 次点击挪到 `firstFile.complete()` 之后，三次都会启动。如果单次任务一直不完成，后续点击也会一直被忽略。

### 用同样三次点击，对照四种任务安排

沿用刚才的导出示例，一次只改导入和 `pipe` 中的操作符名称，其余代码一行都不动。第 1 份文件需要手动结束，第 2、3 份一旦启动就立即成功。先遮住「收到文件」一列，预测第 2 次点击会怎样改变页面。

| 操作符 | 第 2 次点击发生时 | 实际启动编号 | 收到文件的编号顺序 |
| --- | --- | --- | --- |
| [switchMap](#op-switchmap) | 切到第 2 次，退出第 1 次的响应流 | 1、2、3 | 2、3 |
| [concatMap](#op-concatmap) | 排队，在第 1 次结束后启动 | 1、2、3 | 1、2、3 |
| [mergeMap](#op-mergemap) | 默认可以立即启动，第 1 次也继续 | 1、2、3 | 2、1、3 |
| [exhaustMap](#op-exhaustmap) | 忙时忽略，结束后也不补做 | 1、3 | 1、3 |

<a id="example-search-panel"></a>

### 用前十个做一次自测

给搜索面板加上四条验收条件。可以查函数签名，先自己决定管道的顺序。

1. 200 毫秒内连续输入三个词，随后停手。从最后一次输入算起 300 毫秒，只启动一次查询。
2. 让两次查询都已启动，第二次先返回，第一次慢一些。页面最终显示第二次的结果。
3. 让其中一次查询失败，再输入新词。面板能显示失败状态，也能查下一个词。
4. 关闭面板后再输入。查询启动次数不再增加，正在等待的旧结果也不会更新已关闭的面板。

可以用这组输入独立试写。第一轮连输「耳、耳机、耳机壳」。等「耳机壳」的查询发出，再输入「音箱」，让音箱先返回，耳机壳后返回。接着让「键盘」查询超时，让「鼠标」查询成功。最后一次查询「支架」刚发出就关窗，再让它返回并输入「屏幕」。验收时应看到五次查询启动，面板只显示「音箱列表」「键盘查询失败」「鼠标列表」这三条业务消息。

<details>
<summary>提示</summary>

分别数查询启动了几次、页面收到了哪些结果。再挑一次故意失败，观察下一次输入是否仍然有效。

</details>

<details>
<summary>参考实现 · 展开完整搜索面板代码和预期输出</summary>

输入文字先经过 `debounceTime(300)`，用 `switchMap` 接最新查询。在每次查询的内层用 `catchError` 返回失败状态，让外层继续听输入。最后用 `takeUntil` 接关窗通知，一次结束对输入和当前查询的订阅。这样可以逐条核对上面的四个结果。

在新开的 `node` 里整段粘贴，约两秒后核对输出。输入框用 Node 事件源模拟，每次直接报告文字。每次查询用一个独立的响应流模拟接口，因而可以让旧响应在新响应之后返回。

```js
const { EventEmitter } = require('node:events');
const { Subject, of, fromEvent, debounceTime, switchMap, catchError, takeUntil } = require('rxjs');
const input = new EventEmitter();
const closed = new Subject();
const replies = new Map();
let starts = 0;

function query(word) {
  console.log('发起查询', ++starts, word); // 在查询入口计数，能发现多发的请求
  const reply = new Subject();
  replies.set(word, reply); // 这组输入中，真正发起查询的每个词各出现一次
  return reply;
}

fromEvent(input, 'input').pipe(
  debounceTime(300), // 哪些词会真正发起查询？
  switchMap(word => query(word).pipe(
    catchError(err => of(word + '查询失败 ' + err.message)) // 只处理本次请求
  )),
  takeUntil(closed) // 放在切换操作之后，关窗时连当前查询也一起退订
).subscribe({
  next: text => console.log('面板', text),
  complete: () => console.log('面板已关闭')
});

async function typeAndWait(...words) {
  for (const word of words) input.emit('input', word); // 同一轮快速输入
  await new Promise(resolve => setTimeout(resolve, 350)); // 等过 300 毫秒安静期
}
function succeed(word, rows) {
  const reply = replies.get(word);
  reply.next(rows);
  reply.complete(); // 单次成功的查询发一份结果后结束
}
async function runPanel() {
  await typeAndWait('耳', '耳机', '耳机壳');
  await typeAndWait('音箱');
  succeed('音箱', '音箱列表');
  succeed('耳机壳', '过时的耳机壳列表'); // 服务器有返回，页面已退出该响应流

  await typeAndWait('键盘');
  replies.get('键盘').error(new Error('超时'));
  await typeAndWait('鼠标');
  succeed('鼠标', '鼠标列表'); // 失败之后的下一次输入照常生效

  await typeAndWait('支架');
  closed.next();
  closed.complete();
  console.log('支架响应还有订阅者', replies.get('支架').observed); // 在响应返回前检查
  succeed('支架', '关窗后才返回的列表');
  await typeAndWait('屏幕'); // 关窗后的输入不应启动第六次查询
  console.log('关窗后输入监听', input.listenerCount('input'));
  console.log('实际查询总数', starts);
}
runPanel();
```

```text
发起查询 1 耳机壳
发起查询 2 音箱
面板 音箱列表
发起查询 3 键盘
面板 键盘查询失败 超时
发起查询 4 鼠标
面板 鼠标列表
发起查询 5 支架
面板已关闭
支架响应还有订阅者 false
关窗后输入监听 0
实际查询总数 5
```

从第 3、4 次启动可以看见，键盘请求的错误只结束了那一次查询。关窗时第 5 次已经启动，在服务器返回之前读取响应流的 `observed` 就已经是 `false`，说明面板已退订。这个顺序里，只有通过了 300 毫秒安静期的词才会进入 `switchMap`，页面会在那个时刻切换查询。

再试一次，把 `takeUntil(closed)` 从末尾移到 `switchMap` 的正前方。关窗后的输入监听数仍是 0，但这次「支架响应还有订阅者」会变成 `true`，还会多打印「面板 关窗后才返回的列表」。放在前面时，关窗只让输入流完成，`switchMap` 仍会等当前查询结束。放在末尾时，关窗会让整条面板订阅结束，输入监听和当前查询都会被撤掉。

</details>

做到能独立选、能组合、能用输入验证，实际项目里就可以边做边扩充。遇到低频需求，再按「哪一笔该被处理、哪一刻该停止」查签名和例子。

**速查**　[按去重、点击查询、保存、上传和导出查操作符](#index-next-operators)

**声明**　RxJS 7.8.2 中这五个操作符的签名和实现。[distinctUntilChanged](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/distinctUntilChanged.ts) · [withLatestFrom](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/withLatestFrom.ts) · [concatMap](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concatMap.ts) · [mergeMap](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeMap.ts) · [exhaustMap](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/exhaustMap.ts)

[接着动手 · 把四种请求顺序放进同一组点击里比较](book/06.md)

<a id="operator-design"></a>

<a id="question-3"></a>

## 第三问 · 名字相近的操作符，怎样区分和选用？

**问**　RxJS 里有哪些名字只差一两个词的操作符？遇到具体需求，怎样决定选哪一个？

**答**　先找一个能让两种写法表现不同的时刻。日志面板刚收到 A。如果点「上传」就要交出 `[A]`，用 `buffer(flush$)`。如果必须等第二条日志到来，选 `bufferCount(2)`。两者都交付数组，决定选哪一个的是第一批何时发出。

<a id="family-index"></a>

| 同一词根的 API | 共同做什么 | 怎么选 |
| --- | --- | --- |
| [buffer](#op-buffer)、[bufferCount](#op-buffercount)、[bufferTime](#op-buffertime) | 攒原值，一批发一个数组 | 按钮通知就交批用 `buffer`，凑够条数用 `Count`，时段结束用 `Time`。 |
| [take](#op-take)、[takeLast](#op-takelast)、[takeWhile](#op-takewhile)、[takeUntil](#op-takeuntil) | 从来源取一段值 | `take` 取前几项，`Last` 取末几项。`While` 遇到首个不满足条件的值就结束，`Until` 在另一条流发值时结束。 |
| [distinct](#op-distinct)、[distinctUntilChanged](#op-distinctuntilchanged)、[distinctUntilKeyChanged](#op-distinctuntilkeychanged) | 跳过重复值 | 同一货号在整次订阅中只放行一次，用 `distinct`。`UntilChanged` 和上次放行的值比较，`UntilKeyChanged` 只比较两次值的指定字段。 |
| [concat](#op-concat)、[concatWith](#op-concatwith)、[concatAll](#op-concatall)、[concatMap](#op-concatmap) | 把几条流按顺序接起来 | 来源都已知用 `concat`，已有管道接 `With`。上游送来流用 `All`，送来页码并要据此建流用 `Map`。 |
| [combineLatest](#op-combinelatest)、[combineLatestWith](#op-combinelatestwith)、[combineLatestAll](#op-combinelatestall) | 凑齐各来源的最新值 | 已知各路来源可直接组合，也可用 `With` 接入管道。要等外层把来源交齐再订阅，用 `All`。 |
| [debounce](#op-debounce)、[debounceTime](#op-debouncetime) | 连续变化期间只保留最近的候选值 | 按当前输入选等待信号用 `debounce`，每次等固定毫秒数用 `debounceTime`。 |
| [share](#op-share)、[shareReplay](#op-sharereplay) | 多个订阅者共享一份上游工作 | 晚来的屏从下一条听起用 `share()`，需要补看之前的值用 `shareReplay`。 |

表中 `concat` 和 `combineLatest` 的独立调用是创建函数，其余都是写在 `pipe` 里的操作符。点名字可直达示例，在项目根目录新开 `node` 即可粘贴运行。本问用分批、取值和去重练习选型。[运行方法](#run-examples) · [第四问 · 为什么分别设计](#why-operator-families)

图从左往右读，`·` 表示这一格没有通知，`|` 是正常完成，`!` 是主动退订，括号把紧接着发生的通知放在同一格。每张图只画需要对照的那段过程。

<a id="family-buffer"></a>

### `buffer` 家族 · 哪一件事能让日志交出一批

日志 A、B、C 到来时都先存起来。读图时盯住**第一个数组什么时候出现**。只比数组内容，有时会漏掉关键区别。

<a id="op-buffer"></a>

#### `buffer` 的基本用法 · 收到外部通知就交出当前这批

`buffer(flush)` 是管道操作符，参数是另一条通知流。日志到达就入批，`flush` 每发一次值就交出当前数组并另开一批。日志来源正常完成时也会交出手里这批。

```text
日志    A    ·      B    C    |
通知    ·    发值   ·    ·    ·
批次    ·    [A]    ·    ·    ([B,C],|)
```

沿第二列看，这一刻没有新日志，照样可以上传 A。猜一猜，如果通知流只完成、一次值也没发，A 会在哪一刻交出去？

```js
const { Subject, buffer } = require('rxjs');
const logs = new Subject();
const flush = new Subject();
logs.pipe(buffer(flush)).subscribe(batch => console.log(JSON.stringify(batch)));

logs.next('A');
flush.next(); // 用户点「上传」，按钮传来的值本身不进入日志数组
logs.next('B');
logs.next('C');
logs.complete();
```

```text
["A"]
["B","C"]
```

把 `flush.next()` 换成 `flush.complete()`，日志会等到 `logs.complete()` 才一次交出 `["A","B","C"]`。

<a id="op-buffercount"></a>

#### `bufferCount` 的基本用法 · 新来的这一条把数量凑够就交批

`bufferCount(2)` 中的 2 是每批的条数。只传这个参数时，每个值只进一批，凑够就发。来源正常完成时，已经开始但尚未凑满的一批也会发出。

```text
日志    A    B        C    |
批次    ·    [A,B]    ·    ([C],|)
```

沿 B 向下看，第二条日志自己触发了上传。若每批改成三条，第一批会在哪一列出现？

```js
const { of, bufferCount } = require('rxjs');
of('A', 'B', 'C').pipe(bufferCount(2)).subscribe(batch => {
  console.log(JSON.stringify(batch)); // 每次收到一整个数组
});
```

```text
["A","B"]
["C"]
```

改成 `bufferCount(3)`，C 一到就发出 `["A","B","C"]`。随后来源完成，这次没有剩余批次。

<a id="op-buffertime"></a>

#### `bufferTime` 的基本用法 · 从订阅时开始，按时段交批

`bufferTime(100)` 的 100 是毫秒。只传这个参数时，从订阅起每满 100 毫秒就交出这段时间内的数组，并开始下一批。即使这段时间很安静，到点也能交出空数组。

```text
时刻    刚订阅    100 ms    200 ms
日志    A、B      ·         ·
批次    ·         [A,B]     []
```

看到 B 时还没到点，所以两个值先留在同一批。若删除两次输入，第二列还会有输出吗？

```js
const { Subject, bufferTime } = require('rxjs');
const logs = new Subject();
let batches = 0;
const view = logs.pipe(bufferTime(100)).subscribe(batch => {
  console.log(JSON.stringify(batch));
  if (++batches === 2) view.unsubscribe(); // 观察两个完整时段后结束演示
});
logs.next('A');
logs.next('B');
```

```text
["A","B"]
[]
```

删掉两次 `logs.next`，仍会打印两次 `[]`。来源如果在时段中途正常完成，当前这批会随完成交付。

#### 回到日志上传 · 用同一批输入分辨三种规则

在 0 毫秒订阅并写入 A，50 毫秒点上传，80 毫秒写 B，130 毫秒写 C，170 毫秒结束日志。下表每行用的都是这次操作。

| 写法 | 第一批何时收到 | 正常完成时收到 |
| --- | --- | --- |
| `buffer(flush)` | 50 毫秒，`[A]` | `[B,C]` |
| `bufferCount(2)` | 80 毫秒，`[A,B]` | `[C]` |
| `bufferTime(100)` | 100 毫秒，`[A,B]` | `[C]` |

后两行的数组完全相同。产品若要求「第二条一到，立刻上传」，第一批晚了 20 毫秒就能说明选错了。`Count` 和 `Time` 修饰的是**一批的结束条件**，两者都还能继续收下一批。

<a id="family-take"></a>

### `take` 家族 · 同样是“取”，哪一段才算要的

温度表依次上报 18、21、32、19 度。屏幕可能只需要最初两次读数，也可能要等测量结束才显示最后两次。除了观察屏幕收到了哪一项，还要观察程序什么时候才有把握把它交出来。

<a id="op-take"></a>

#### `take` 的基本用法 · 前几项一到就交，够数就完成

`take(2)` 订阅后逐项转发，到第二项就让下游完成并退订来源。若来源提前正常结束，已经收到的仍然有效。

```text
读数    18    21       32    19    |
输出    18    (21,|)   ·     ·     ·
```

21 到达时就取够了。若把 2 改成 1，屏幕什么时候完成？

```js
const { of, take } = require('rxjs');
of(18, 21, 32, 19).pipe(take(2)).subscribe({
  next: n => console.log('读数', n),
  complete: () => console.log('本段完成') // 本例在收到 21 后立即执行
});
```

```text
读数 18
读数 21
本段完成
```

改成 `take(1)`，打印 18 后就完成。

<a id="op-takelast"></a>

#### `takeLast` 的基本用法 · 来源正常完成，才逐项发出末尾几项

`takeLast(2)` 在收到新读数时只保留最近两项。多等一笔，“最后两项”就可能变，所以要等来源正常完成，才按原顺序逐项发送。

```text
读数    18    21    32    19    |
输出    ·     ·     ·     ·     (32,19,|)
```

沿 19 向下看，这一格仍然空着。先猜删掉最后的 `complete()` 还会看到哪些行。

```js
const { Subject, takeLast } = require('rxjs');
const readings = new Subject();
readings.pipe(takeLast(2)).subscribe(n => console.log('读数', n));
for (const n of [18, 21, 32, 19]) readings.next(n);
console.log('准备结束测量');
readings.complete(); // 到这里，最后两次读数才确定
```

```text
准备结束测量
读数 32
读数 19
```

删掉 `readings.complete()`，只会打印「准备结束测量」。即使设备安静了很久，这次订阅仍在等待它正常完成。[为什么必须等](#why-take-last)

<a id="op-takewhile"></a>

#### `takeWhile` 的基本用法 · 当前读数仍满足条件，就继续取

`takeWhile(n => n < 30)` 让 RxJS 在每笔读数到达时用当前值调用判断函数。第一次返回 `false` 时结束整段订阅，默认只发出此前通过的各项。

```text
读数    18    21    32    19    |
输出    18    21    |     ·     ·
```

32 触发了完成，即使接下来降回 19，屏幕也收不到。若还想显示触发停表的 32，该改哪里？

```js
const { of, takeWhile } = require('rxjs');
of(18, 21, 32, 19).pipe(
  takeWhile(n => n < 30) // 每次上报才判断
).subscribe({
  next: n => console.log('监测', n),
  complete: () => console.log('监测结束')
});
```

```text
监测 18
监测 21
监测结束
```

传第二个参数 `true`，写成 `takeWhile(n => n < 30, true)`，会在结束前多打印「监测 32」。

#### 回到温度屏 · 如果设备沉默，谁能让监测结束

把需求从「第一次达到 30 度就停」改成「用户一关屏就停」。前一条规则的证据就在当前读数里，`takeWhile(predicate)` 用这个读数调用判断函数就够了。后一条规则的证据在关屏按钮上。即使按钮把 `open` 改成 `false`，只要设备沉默，就没人再调用 `takeWhile(() => open)`。给 `takeUntil` 一条独立的 `closed` 流，按钮才能在被点击的当下用 `closed.next()` 结束订阅。`closed.complete()` 单独发生时不会触发它。想检验关屏功能，就在两次上报之间关屏，马上检查监听是否已撤掉。[takeUntil 的独立示例和监听数](#op-takeuntil)

<a id="family-distinct"></a>

### `distinct` 家族 · “重复”要回看多远，又按什么比较

扫描器依次读到货号 A、A、B、A。如果要统计有哪些货号，最后一个 A 是老面孔。如果只想消掉扫描器连读两次造成的抖动，扫过 B 再扫 A 就是一笔有效操作。拿最后那个 A 来选这一组。

<a id="op-distinct"></a>

#### `distinct` 的基本用法 · 这次订阅见过的值只放行一次

无参数的 `distinct()` 在每次订阅里记下已经放行的不同值。同一个货号就算隔了好几笔才再次出现，也会被跳过。对对象可传 `distinct(row => row.id)`，用回调返回的货号记录是否见过，放行时仍交出那条原记录。

```text
扫描    A    A    B    A    |
输出    A    ·    B    ·    |
```

看最后一列 A。把它换成 C，哪一行会多出来？

```js
const { of, distinct } = require('rxjs');
of('A', 'A', 'B', 'A').pipe(distinct()).subscribe(id => {
  console.log('首次扫到', id); // B 出现后仍记得 A
});
```

```text
首次扫到 A
首次扫到 B
```

换成 C 会再打印「首次扫到 C」。如果用 `distinctUntilChanged()` 处理原来的四个字符串，它只跟上次放行的值比较，所以会送出 A、B、A。来源一直打开时，两种做法要记住的历史也不同，前者默认记所有见过的键，后者只留上次比较用的值。[回看 distinctUntilChanged](#op-distinctuntilchanged)

<a id="op-distinctuntilkeychanged"></a>

#### `distinctUntilKeyChanged` 的基本用法 · 只比较上次放行对象的一个字段

每次扫码都产生新对象。同一货号连扫两遍，扫描序号也会不同。`distinctUntilKeyChanged('id')` 指定用 `id` 字段比较，默认用 `===`。货号变了就交出**完整的新对象**，所以仍能显示扫描序号。

```text
记录    A1    A2    B3    A4    |
放行    A1    ·     B3    A4    |
```

A2 表示第 2 次扫码，货号还是 A。若改按每次都变化的序号比较，A2 能通过吗？

```js
const { of, distinctUntilKeyChanged } = require('rxjs');
const scans = of(
  { id: 'A', scan: 1 }, { id: 'A', scan: 2 },
  { id: 'B', scan: 3 }, { id: 'A', scan: 4 }
);
scans.pipe(distinctUntilKeyChanged('id')).subscribe(row => {
  console.log(row.id, row.scan); // 比较时只看 id，订阅者仍拿到整条记录
});
```

```text
A 1
B 3
A 4
```

把 `'id'` 改成 `'scan'`，四条都会通过。对于这里的记录，`distinctUntilKeyChanged('id')` 就是 `distinctUntilChanged((prev, curr) => prev.id === curr.id)` 的简写。若直接用不带参数的 `distinctUntilChanged()`，四个分别创建的对象也都会通过。[RxJS 7.8.2 中 Key 版本的实现](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/distinctUntilKeyChanged.ts)

#### 回到扫码记录 · 把长名字按改变的那一处拆开

用刚才那四个分别创建的对象跑三次。看第 2 次是否放行，能分出“比较对象”和“比较货号”。看第 4 次是否放行，能分出“整次见过”和“上次见过”。

| 同一组扫描记录 A1、A2、B3、A4 | 放行的记录 | 为什么 |
| --- | --- | --- |
| `distinct(row => row.id)` | A1、B3 | A 这个货号在第 1 次就记住了 |
| `distinctUntilChanged()` | A1、A2、B3、A4 | 默认按 `===` 比较，每次都是新对象 |
| `distinctUntilKeyChanged('id')` | A1、B3、A4 | A2 紧跟同货号的 A1，A4 上一笔放行的却是 B3 |

<a id="family-exercise"></a>

### 换个场景自己选 · 扫过 B 以后再扫 A，还要上传吗

仓库盘点时，扫描器依次报 A、A、B、A。**紧挨着的同一货号算手抖，扫过 B 再扫 A 算一次新扫描。每两笔有效扫描上传一批，盘点正常结束时把剩下的也上传。** 在看解答前，先说出两件事。哪个名字决定最后一个 A 有没有资格留下？哪个名字决定 A 要等到什么时候才上传？

可用 `Subject` 模拟扫描器，按顺序 `next` 四个货号，最后 `complete()`。验收时第三次扫描刚到就应上传 `[A,B]`，结束盘点时再上传 `[A]`。再把需求改为「整个盘点期间每种货号只要出现一次」。相同的四次输入，这回应该只有一批。

<details>
<summary>提示</summary>

先决定比较范围。整次见过和紧挨着见过，对最后一个 A 给出的答案不同。再决定一批的边界。装满两笔或盘点正常结束，都有机会交出数组。

</details>

<details>
<summary>参考实现和两种需求的输出</summary>

```js
const { Subject, distinctUntilChanged, bufferCount } = require('rxjs');
const scans = new Subject();
scans.pipe(
  distinctUntilChanged(), // 只压掉相邻的相同货号
  bufferCount(2)          // 只对上一步放行的扫描计数
).subscribe(batch => console.log('上传', JSON.stringify(batch)));

for (const id of ['A', 'A', 'B', 'A']) scans.next(id);
console.log('盘点结束');
scans.complete();
```

```text
上传 ["A","B"]
盘点结束
上传 ["A"]
```

需求改成「整个盘点期间每种货号只出现一次」，只需把导入和第一步换成 `distinct`、`distinct()`。最后一个 A 也跳过，程序只打印第一批和「盘点结束」。第二步仍然负责每两笔上传一次。

</details>

**速查**　[七组同词根操作符的选用表](#family-index) · [扫码盘点练习](#family-exercise)

**声明**　分批、取值和去重所用的签名与实现均对应 RxJS 7.8.2。

- 分批和取值。[buffer](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/buffer.ts) · [bufferCount](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/bufferCount.ts) · [bufferTime](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/bufferTime.ts) · [take](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/take.ts) · [takeLast](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/takeLast.ts) · [takeWhile](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/takeWhile.ts) · [takeUntil](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/takeUntil.ts)
- 去重。[distinct](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/distinct.ts) · [distinctUntilChanged](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/distinctUntilChanged.ts) · [distinctUntilKeyChanged](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/distinctUntilKeyChanged.ts)

[接着动手 · 试试按条数交批，以及提前关窗时的最后半批](book/09.md)

<a id="why-operator-families"></a>

<a id="question-4"></a>

## 第四问 · 为什么相近的操作要设计成不同的 API？

**问**　有些行为本来也能用一个函数加参数来表达。RxJS 为什么还要给这些变体分别起名？

**答**　假设你来设计日志上传。订阅开始就收到 A，随后连接保持打开，安静了 100 毫秒。服务器要求「满 100 条再发」，这时就该等。监控页面要求「每 100 毫秒交一批」，此刻就该发 `[A]`。**同样的输入有两个合理的答案，只有调用者知道业务要哪个。**

只提供 `buffer(flush$)` 也可以，但连「满 100 条」都得由调用者生成交批通知。`bufferCount(100)` 和 `bufferTime(100)` 把常见的计数、计时交给库，把单位写在调用处。代价是多认一个名字，收益是读代码就知道该查包大小还是等待时间。两条要求同时生效时，还要看它们需要操作哪一份数据。[第三问 · 七组名字速查](#family-index)

<a id="why-one-buffer"></a>

### 为什么“满两条或到 100 毫秒”要作用在同一批日志上

现在同时有两条要求。日志多时一批最多两条，日志少时也要定时上传。A、B、C 接连到达，然后来源保持打开。先预测一下，B 到达时哪两条能立刻发送？只剩 C 时，谁能把它交出去？

RxJS 7.8.2 的 `bufferTime(100, null, 2)` 让时钟和计数检查同一个数组。第一个参数是每批的时长，最后一个参数是每批的容量。中间传 `null` 表示上一批交掉就开下一批。两种条件谁先满足，谁交出这一批。[bufferTime 的参数与实现](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/bufferTime.ts)

```js
const { Subject, bufferTime } = require('rxjs');
const logs = new Subject();
let batches = 0;
const view = logs.pipe(bufferTime(100, null, 2)).subscribe(batch => {
  console.log('交批', JSON.stringify(batch));
  if (++batches === 2) view.unsubscribe(); // 观察两次交付就结束演示
});
logs.next('A');
logs.next('B'); // 数量先到，这次 next 返回前就能看见第一批
console.log('现在写 C');
logs.next('C'); // 再没有日志，只能由时钟交出
```

```text
交批 ["A","B"]
现在写 C
交批 ["C"]
```

为什么把两个操作符接起来会得到别的结果？在新开的 Node 里加上 `bufferCount` 的导入，把 `pipe` 里的内容改为 `bufferCount(2), bufferTime(100)`。这次先打印「现在写 C」，随后两次交批分别是 `[["A","B"]]` 和 `[]`。C 还在第一步等搭档，第二步的时钟只能交出**已经传到第二步**的值。要让时钟也能交出没凑够一批的 C，计时和计数就得看见同一份尚未发出的日志。这也是库把容量做成 `bufferTime` 的可选参数的实际用处。

扫码盘点中的去重和分批则可以各管一步。去重只交出有效货号，分批只对收到的货号计数或计时，两种去重范围就能与三种交批条件自由组合。[第三问的盘点练习](#family-exercise)

<a id="why-take-last"></a>

### 为什么取末尾要等完成

温度计刚报了 18、21。此刻 `take(2)` 和 `takeLast(2)` 看见的过去完全相同，接下来却有两种可能。[回看取末两项的代码](#op-takelast)

| 此后发生什么 | 全程的前两项 | 全程的最后两项 |
| --- | --- | --- |
| 立刻正常完成 | 18、21 | 18、21 |
| 再来一个 32，然后正常完成 | 18、21 | 21、32 |

在分岔之前，`take(2)` 已经有足够的信息交出 18、21。`takeLast(2)` 如果也先交出 18，第二种情况里屏幕就多收了一项，已经发出的 `next` 无法撤回。于是它要留住最近两项，并等正常完成才发。即使把“从末尾取”设计成 `take` 的一个选项，这份等待和存储也省不掉。[takeLast 的完成与缓存语义](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/takeLast.ts)

<a id="why-distinct-key"></a>

### 为什么整次去重要记住历史，按字段比较可以简写

假设扫描器刚报了 B，现在又报 A。此前若只扫过 B，整次去重应该放行 A。此前若扫过 A、B，它就应该跳过 A。只记得上一笔 B 的程序分不出这两段历史。为了兑现“这次见过就跳过”，`distinct` 默认要保留所有见过的键，货号种类越多，集合就越大。若业务只想消掉相邻的重复，保留上一次放行的比较值已经足够，还能保住“扫过 B 以后又扫 A”这个真实动作。[distinct 的集合](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/distinct.ts) · [distinctUntilChanged 保存的比较值](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/distinctUntilChanged.ts)

`Key` 解决的又是调用者的一个具体麻烦。先 `map(row => row.id)` 再判相邻重复，下游就只拿得到货号，打印扫描序号所需的 `scan` 字段已经丢了。也可以在 `distinctUntilChanged` 的比较函数里读两个对象的 `id`，这样能保留整条记录。`distinctUntilKeyChanged('id')` 就把这个常用写法收进库里。若哪天要同时比货号和批号，又可以回到比较函数，无须为每一种字段组合起名。[第三问的扫码记录对照](#op-distinctuntilkeychanged) · [Key 版本如何复用通用比较](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/distinctUntilKeyChanged.ts)

<a id="family-concat"></a>

### `concat` 家族 · 都按顺序订阅，为什么还需要不同入口

日志面板先读历史，再读实时消息。这里的“先后”是指历史流正常完成，才订阅下一条。假设历史已经给了第一行却迟迟没完成，下一条来源此刻应该还没有订阅者。下面四个名字沿用这个约定。

<a id="op-concat"></a>

#### `concat` 的基本用法 · 几条来源都已在手，按参数顺序接起来

从 `rxjs` 顶层导入的 `concat(first, second)` 是创建函数，返回一条新流。订阅结果流后，先听第一条，第一条正常完成才听第二条。图里第二条一被订阅，就立即给 B 并完成。

```text
第一条    A    ·    |
第二条    ·    ·    (B,|)
输出      A    ·    (B,|)
```

A 给完后，只要第一条还开着，B 就要等。先猜删掉最后一次 `complete()` 会少哪一行。

```js
const { Subject, of, concat } = require('rxjs');
const first = new Subject();
concat(first, of('B')).subscribe(value => console.log('显示', value));
first.next('A');
console.log('第一条还开着');
first.complete(); // 切到第二个参数，现在才收到 B
```

```text
显示 A
第一条还开着
显示 B
```

删掉 `first.complete()`，就少「显示 B」。即使已经构造了 `of('B')`，也要等订阅才会送出 B。

<a id="op-concatwith"></a>

#### `concatWith` 的基本用法 · 管道左边已有第一条，把其余来源接在后面

`first.pipe(concatWith(second))` 是管道写法。`With` 后面的参数补上其余来源。上游 `first` 已经占据第一位，与 `concat(first, second)` 的订阅顺序相同。

```text
左边来源    A    |
参数来源    ·    (B,|)
输出        A    (B,|)
```

B 在左边完成的那一格出现。若把左边和参数交换，哪项先显示？

```js
const { of, concatWith } = require('rxjs');
const first = of('A');
const second = of('B'); // first 已经在管道左边，只需把第二条传给 concatWith
first.pipe(concatWith(second)).subscribe(value => console.log('显示', value));
```

```text
显示 A
显示 B
```

改成 `second.pipe(concatWith(first))`，顺序变为 B、A。若只是把原写法换成 `concat(first, second)` 并导入 `concat`，结果仍是 A、B。

<a id="op-concatall"></a>

#### `concatAll` 的基本用法 · 上游逐条送来流，把这些流按到达顺序接起来

`concatAll()` 不用再传其他来源。**外层**每次发出的值本身就是一条流，称为**内层**。第一条到达就订阅，后来到达的排队，等当前内层正常完成再接下一条。图里 A、B 是两条流，a、b 是从里面读到的值。

```text
外层     A    B    ·    ·    ·    ·    |
流 A     ·    ·    a    |    ·    ·    ·
流 B     ·    ·    ·    ·    b    |    ·
输出     ·    ·    a    ·    b    ·    |
```

外层已经交来 B 时，B 可以还没人听。先预测下面那行「已经订阅」的两个布尔值。`observed` 可以查看一个 Subject 此刻是否有订阅者。

```js
const { Subject, concatAll } = require('rxjs');
const sources = new Subject();
const first = new Subject();
const second = new Subject();
sources.pipe(concatAll()).subscribe(value => console.log('显示', value));

sources.next(first);
sources.next(second);
console.log('已经订阅', first.observed, second.observed);
first.next('a');
first.complete(); // 让出位置，才轮到 second
second.next('b');
second.complete();
sources.complete();
```

```text
已经订阅 true false
显示 a
显示 b
```

把 `second.next('b')` 移到 `first.complete()` 之前，就只会显示 a。这里的 `second` 是普通 Subject，排队等的是**那条流的订阅机会**，它提前发过的值不会自动补回来。

#### 回到日志面板 · 收到页码时，还多哪一步

`concat(history$, live$)` 调用后就得到一条可以订阅的流。单独调用 `concatWith(live$)` 得到的是一个等着接收上游的函数。历史日志如果已经在 `pipe` 里筛过一遍，就能把这个函数接在筛选之后，让 `pipe` 把筛好的流交给它。两种入口让相同的顺序订阅能写在两种代码位置上。

`With` 这个词还有明确的来历。RxJS 的导入指南说明，从 7.2 起，大部分管道操作符也推荐从 `rxjs` 顶层导入。旧的管道版 `concat` 与创建函数同名，新管道名 `concatWith` 把两者区分开。`combineLatestWith` 也在同一份迁移表里。[RxJS 7.8.2 官方导入与迁移说明](https://github.com/ReactiveX/rxjs/blob/7.8.2/docs_app/content/guide/importing.md#how-to-migrate)

`All` 和 `Map` 则关系到**谁能决定何时启动请求**。分页器交来已经构造好的页面流，`concatAll()` 可以排它们的订阅顺序。如果提前调用 `loadPage(2)` 就已经向服务器发出了请求，再排订阅也无法改变那次发起的时刻。分页器若只给页码，`concatMap(loadPage)` 手里有函数，就能等第 1 页正常完成才调用 `loadPage(2)`。如果页面流本来就是订阅时才开始请求的冷流，`concatAll` 排订阅也就排了请求的启动。[concatMap 的排队示例](#op-concatmap)

<a id="family-combinelatest"></a>

### `combineLatest` 家族 · 同样是 `All`，为什么要等名单结束

温度面板用两块温度计的最新读数一起显示。`combineLatest` 要求每个来源至少送过一个值，此后其中任一来源更新就重新组合。设备已知时可以直接交出来源，设备清单要在运行时登记时，则要考虑清单何时才算齐。[combineLatest 的基本用法](#op-combinelatest)

<a id="op-combinelatestwith"></a>

#### `combineLatestWith` 的基本用法 · 管道里已有一路读数，再和其余来源组合

`door.pipe(combineLatestWith(desk))` 把左边的门口温度作为组合的第一项，参数里的值班室温度作为第二项。它和 `combineLatest([door, desk])` 采用同一条更新规则。

```text
门口      18    ·       ·
值班室    ·     24      25
输出      ·     18/24   18/25
```

最后一列只有值班室更新。只更新参数里的这一路，也能让面板再显示一次吗？

```js
const { Subject, combineLatestWith } = require('rxjs');
const door = new Subject();
const desk = new Subject();
door.pipe(combineLatestWith(desk)).subscribe(pair => console.log(pair.join('/')));
door.next(18);
desk.next(24);
desk.next(25); // 左边保持 18，这一行也触发输出
desk.complete();
door.complete();
```

```text
18/24
18/25
```

删掉 `door.next(18)`，这次就没有任何一对。在这组名字里，`With` 告诉你第一条来源写在哪里。驱动更新的仍然是任意一边。

<a id="op-combinelatestall"></a>

#### `combineLatestAll` 的基本用法 · 等外层把名单交齐，再订阅并组合读数

`combineLatestAll()` 和 `concatAll()` 一样，都从外层接收一条条内层流。这里**外层正常完成**表示设备名单齐了。RxJS 此时才订阅收到的各条流，再等每一块温度计给出读数。

```text
外层名单    门口流   值班室流    ·    |    ·    ·
门口读数    ·        ·           18   ·    ·    20
值班室      ·        ·           ·    ·    24   ·
显示        ·        ·           ·    ·    ·    20/24
```

18 出现时门口流已经登记，却还没人听。先猜清单完成的前后，`door.observed` 各是什么。

```js
const { Subject, combineLatestAll } = require('rxjs');
const devices = new Subject();
const door = new Subject();
const desk = new Subject();
devices.pipe(combineLatestAll()).subscribe(pair => console.log('显示', pair.join('/')));

devices.next(door);
devices.next(desk);
console.log('登记时在听', door.observed);
door.next(18);
devices.complete(); // 设备名单交齐，从这一步开始订阅两块温度计
console.log('交齐后在听', door.observed);
desk.next(24);
door.next(20);
door.complete();
desk.complete();
```

```text
登记时在听 false
交齐后在听 true
显示 20/24
```

把 `devices.complete()` 和紧随它的那行日志一起挪到 `door.next(20)` 之后，两个普通 Subject 已经报过的温度都会错过，这次显示不出一对。`All` 在这两个家族里说明**上游送来的是流**。至于何时开始听它们，`concatAll` 可以马上听第一条，`combineLatestAll` 要等名单结束。[combineLatestAll 的订阅时机](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/combineLatestAll.ts)

#### 回到温度面板 · 读同一列，看名字里的词是否承担同一种职责

| 共同的动作 | 来源都已知，直接传入 | 左边已有一条来源 | 上游每次交来一条来源 |
| --- | --- | --- | --- |
| 顺序接起来 | `concat(a$, b$)` | `a$.pipe(concatWith(b$))` | `sources$.pipe(concatAll())` |
| 组合最新值 | `combineLatest([a$, b$])` | `a$.pipe(combineLatestWith(b$))` | `sources$.pipe(combineLatestAll())` |

为什么同是最后一列的 `All`，一个可以立即开始，另一个要等名单结束？对 `concatAll`，稍后登记的来源只会排在队尾，第一条来源的次序已经确定，马上订阅它也不会打乱顺序。对 `combineLatestAll`，门口刚登记时，清单可能就此结束，也可能还有值班室。若此刻就交 `[18]`，随后又交 `[18, 24]`，两次结果对应的设备名单就变了。

RxJS 在这里采用的约定是让**每次组合都对应同一份完整名单**。外层正常完成是“登记结束”的信号，`combineLatestAll` 选择在这一刻才订阅各路来源。也可以设计成先订阅并暂存读数，等名单齐了才组合。那样会提前启动冷来源，在上例里也会记住更早的 18，先显示 18/24。实际代码只显示 20/24，这个差别就足以看出订阅时机也是 API 承诺的一部分。[组合前何时开始订阅的实现](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/joinAllInternals.ts)

<a id="family-debounce"></a>

### `debounce` 家族 · 为什么有的写法要传时间，有的要传函数

搜索框已经约定，等待期间来了新词就放弃旧词。若所有词都等 300 毫秒，`debounceTime(300)` 就表达完了。若单字词要多等一会儿、长词可以早点查，等待规则就要能读到当前词。[debounceTime 的基本用法](#op-debouncetime)

<a id="op-debounce"></a>

#### `debounce` 的基本用法 · 让每项输入选择自己的等待信号

`debounce(selectWait)` 在每次输入时，用当前词调用 `selectWait(word)`，订阅函数返回的等待流。该流第一次发值时，如果这个词仍是最新候选，就放行原词。新词先到，就退出上一次等待。图中用可手动触发的信号表示两次等待到期。

```text
输入        耳    耳机    ·       ·       |
等待到期    ·     ·       耳      耳机    ·
送去查询    ·     ·       ·       耳机    |
```

沿「耳」的到期信号向下看，旧词的等待已经撤掉。若让它在输入「耳机」之前就到期，应该多发哪个词？

```js
const { Subject, debounce } = require('rxjs');
const words = new Subject();
const shortWordWait = new Subject();
const longWordWait = new Subject();
words.pipe(
  debounce(word => word.length === 1 ? shortWordWait : longWordWait)
).subscribe(word => console.log('准备查询', word));

words.next('耳');
words.next('耳机');
shortWordWait.next(); // 此时旧词对应的等待已退出
longWordWait.next();  // 当前等待发出信号，交给下游的是「耳机」
console.log('准备结束输入');
words.complete();
```

```text
准备查询 耳机
准备结束输入
```

把 `shortWordWait.next()` 移到 `words.next('耳机')` 前，会先查「耳」，再查「耳机」。这里放行的是等待流的 `next`。若把 `longWordWait.next()` 换成 `longWordWait.complete()`，候选词会等到输入源 `words.complete()` 才随正常完成送出，打印顺序也就反过来。

#### 回到搜索框 · 同样有 `Time`，先看它修饰哪个动作

如果所有词都等 300 毫秒，这个数字在用户打字前就已经知道。要求每个搜索框都写一个“返回等待流”的函数，会让大家重复写同一段计时逻辑。`debounceTime(300)` 接过这项工作。若改成“单字等 500 毫秒，较长的词等 100 毫秒”，具体要等多久只能在新词到达后决定，所以 `debounce` 接收一个能读到当前词的函数。函数交回等待流，RxJS 就可以在下一次改词时统一退订旧等待。

同样写 `Time`，`bufferTime(300)` 用时间划分一批日志，期间每条都留下。`debounceTime(300)` 用时间决定当前词是否值得送出，期间新词会替换旧词。

<a id="family-share"></a>

### `share` 家族 · 为什么共享时要单独选择回放

主屏已经显示 20%，预览屏此时才打开。两块屏都要共用设备上的一个监听。默认的 `share()` 已经做到共享，预览屏从下一次上报开始显示。若产品要求预览屏一打开就显示 20%，还需要在共享流里保存最近一次上报。[share 的基本用法和监听数](#op-share)

<a id="op-sharereplay"></a>

#### `shareReplay` 的基本用法 · 共用上游，并给后来者回放最近值

`shareReplay({ bufferSize: 1, refCount: true })` 让订阅同一个共享流的屏幕共用连接。`bufferSize: 1` 指定保留最近一条。这个例子的设备持续上报，`refCount: true` 让最后一个订阅者离开时撤掉上游监听。

```text
时刻        主屏开    上报20    预览开    上报35    两屏关
主屏收到    ·         20        ·         35        !
预览收到    ·         ·         20        35        !
设备监听    1         1         1         1         0
```

沿「预览开」看，设备这一步没有上报，预览屏却收到了 20。两块屏会给设备装几个监听？

```js
const { EventEmitter } = require('node:events');
const { fromEvent, shareReplay } = require('rxjs');
const device = new EventEmitter();
const progress$ = fromEvent(device, 'progress').pipe(
  shareReplay({ bufferSize: 1, refCount: true }) // 留一条给晚来的屏幕，关完两屏就撤监听
);
const main = progress$.subscribe(n => console.log('主屏', n));
device.emit('progress', 20);
const preview = progress$.subscribe(n => console.log('预览屏', n)); // 此处立刻收到之前的 20
console.log('两屏打开时的监听数', device.listenerCount('progress'));
device.emit('progress', 35);
main.unsubscribe();
preview.unsubscribe();
console.log('两屏关闭后的监听数', device.listenerCount('progress'));
```

```text
主屏 20
预览屏 20
两屏打开时的监听数 1
主屏 35
预览屏 35
两屏关闭后的监听数 0
```

把导入和调用都换成 `share`、`share()`，会少「预览屏 20」，两个监听数仍为 1、0。如果只把原调用简写成 `shareReplay(1)`，在 RxJS 7.8.2 中 `refCount` 默认为 `false`，这台仍在运行的设备在两屏关闭后会保留一个监听。回放几条和无人订阅时是否断开，是两个分别配置的选择。[shareReplay 的配置与默认值](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/shareReplay.ts)

为什么共享时不默认把上一条送给所有新订阅者？同一个数值 20，可能表示“当前进度是 20%”，也可能表示“用户刚点击了 20 号订单”。预览屏晚开时，回放进度能立即画出有意义的画面。如果监听的是点击，新装上的详情面板会把旧点击也当作一次操作，在用户没再点时打开订单。流里只有这个数值，库无法替页面判定它是状态还是动作。把保留和回放历史作为显式选择，两种页面就能共享上游而各自遵守自己的规则。

**怎么读下一组名字**　先把两个变体放在相同的过去里，问自己「此刻若是我来决定，知道得够不够？还缺下一笔、完成通知、外部信号，还是一份历史？」如果连输出和订阅顺序都相同，再问「去掉这个名字，调用者每次得补回哪几行？」前一个问题能推导出行为，后一个问题能解释一个便捷入口为什么值得存在。

**速查**　[两个条件共用一批日志](#why-one-buffer) · [取末尾为什么要等](#why-take-last) · [去重需要多少历史](#why-distinct-key) · [顺序订阅的不同入口](#family-concat)

**声明**　顺序订阅、组合最新值、等候与共享所用的签名与实现均对应 RxJS 7.8.2。

- 顺序订阅。[concat](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/concat.ts) · [concatWith](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concatWith.ts) · [concatAll](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concatAll.ts) · [concatMap](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concatMap.ts)
- 组合最新值。[combineLatest](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/combineLatest.ts) · [combineLatestWith](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/combineLatestWith.ts) · [combineLatestAll](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/combineLatestAll.ts)
- 等候与共享。[debounce](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/debounce.ts) · [debounceTime](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/debounceTime.ts) · [share](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/share.ts) · [shareReplay](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/shareReplay.ts)

[接着动手 · 回到学习问答，用一个具体需求寻找操作符](RxJS%20学习问答.md#question-11)
