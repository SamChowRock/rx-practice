# 从一行日志到实时控制台：RxJS 7.8.2 教程大纲

你会写 JavaScript 数组、事件回调和 Promise，就可以从日志面板开始。前几章主要用可以亲手发送的输入做实验。第 1 章会启动本机 HTTP 服务，让你数一数关窗后还有没有查询。到第 10 章，再把切换任务、共享连接和下载进度接到 HTTP 和 WebSocket 上。[从第 0 章开始](book/00.md) · [运行方法和阅读顺序](README.md)

这份大纲保留了各章的闭卷题。想先试自己的做法，可以只读题面，到同号实验核对结果。第 14–16 章分别练事故回放、导出和独立排错，第 17 章做控制台验收与预约系统；另有[第 18 章十道独立题](book/18.md)和[接星星游戏](game/README.md)。另一个场景里的 39 道配套题收在[练习册](发散练习导航.md)，可按章节或题目选读。

强化篇从一份已结束的构建归档讲起。[第 19 章](book/19.md)按服务器返回的游标翻页，区分空页和末页；[第 20 章](book/20.md)让列表与导出共用同一次读取；[第 21 章](book/21.md)比较两份归档，分别呈现零行与读取失败。三章都有同号实验，例如 `npm run lab -- 20`。

报告导出后续沿用同一份对照结果。[第 22 章](book/22.md)把创建任务和轮询进度分开；[第 23 章](book/23.md)分别测量回信间隔、进度停滞与等待发布的时间；[第 24 章](book/24.md)从两个下载点取第一份可用文件。三个同号实验均可独立运行。进入游戏前可用[巡检回放器](book/24.md#进实战前独立设计一台可以回放的巡检台)闭卷验收事件建模、状态与订阅清理，再从空目录跟做[雾港七节课](game/README.md#雾港引航)。

如果卡在「流里的一项是什么」或「为什么传函数」，可以从十二个学习问答里挑眼前这一问。如果知道要做什么，却拿不准两个名字的区别，操作符问答用同一组输入让你比较两种结果。[RxJS 学习问答](RxJS%20学习问答.md) · [RxJS 操作符学习问答](RxJS%20操作符学习问答.md)

下表和各章的名称清单供查漏。六个公开入口共 365 个「入口 × 导出名」，同一声明出现在两个入口会计两项。方法、重载和配置字段随对应条目讲。另有 26 个重点 API，各在主讲之后至少五个不同章节里再次练习。

## 00｜等下一行日志的时候

打开面板时已有一条错误，第二条要等新日志。先看一行怎样从来源交到面板，再用弹珠图读出 `concat` 何时接入实时来源、`filter` 让哪一行通过、`take` 在哪里停。合起来显示前两条错误，分别检查取够数和中途关窗时的监听数。最后独立用历史进度和新事件做一个达到 90% 就提醒一次的窗口。[阅读第 0 章](book/00.md)

## 01｜日志面板关了，请求怎么还没停？

<a id="01关掉面板为什么日志还在打印"></a>
<a id="01关掉面板为什么后台还在查日志"></a>

网页每隔一会儿向服务器查一次日志。你看了两行就关掉面板，此后网页还会发起新的查询吗？关窗时记下请求数，过两秒再看一次。

沿用第 0 章面板的关闭按钮，让 `unsubscribe()` 调用停止轮询的函数。再试试只看两行的预览窗，检查 `take(2)` 收够两行后查询次数还会不会增加。最后把两块屏接到同一台温度计，单独关掉一块。[阅读第 1 章](book/01.md)

**本章主讲（按导入入口列全）**

- `rxjs`：`CompletionObserver`、`ErrorObserver`、`finalize`、`NextObserver`、`Observable`、`Observer`、`PartialObserver`、`Subscriber`、`Subscription`、`SubscriptionLike`、`TeardownLogic`、`Unsubscribable`、`UnsubscriptionError`、`using`
- `rxjs/operators`：`finalize`

**本章回访（不重复计数）**

沿用第 0 章的 `next`、`complete`、`take` 和关窗时的 `unsubscribe()`。对同一块面板分别画出完成、出错、主动退订的路径，再用后台工作次数核对三种退出。第 2 章更换来源时可以重用这套量法。

## 02｜换了任务，为什么还显示昨天的日志？

<a id="02让同一个面板读懂不同来源"></a>

**闭卷建模**：一个按钮在面板打开前被点过一次；另一份历史记录在打开前就已存在。两个面板先后打开，它们各自该收到什么？指出哪条规则必须先和产品确认。

今天的任务没有日志，切换后却还看得到昨天的记录。先用空数组看清“替换整张表”和“逐行追加”各需要什么通知，再给面板接入历史、点击和查询结果。预览窗晚一步打开时，还要分清哪些数据可以重读、哪些事件已经错过了。

**本章主讲（按导入入口列全）**

- `rxjs`：`bindCallback`、`bindNodeCallback`、`defer`、`EMPTY`、`FactoryOrValue`、`from`、`fromEvent`、`fromEventPattern`、`generate`、`iif`、`InteropObservable`、`isObservable`、`NEVER`、`observable`、`ObservableInput`、`ObservableLike`、`of`、`range`、`ReadableStreamLike`、`Subscribable`、`SubscribableOrPromise`、`throwError`

**本章回访（不重复计数）**

- `Observable`、`Subscription`、`finalize`：打开预览窗，点一次按钮就关窗，再在窗外点一次。连续做两轮，窗口会收到哪两次点击，按钮上还剩几个监听？

## 03｜把原始消息变成可读的日志

**闭卷建模**：同一个任务依次报告 A、A、B、A。产品说『别重复显示』。给出两种合理的输出，用一个问题问清产品到底要哪种。

服务器发来的心跳可以跳过，用户写下的空行却要保留。用同一份解析函数给历史列表和实时预览取出正文。遇到重复文字时，再看状态栏和词目表各该记住什么。

**本章主讲（按导入入口列全）**

- `rxjs`：`distinct`、`distinctUntilChanged`、`distinctUntilKeyChanged`、`Falsy`、`filter`、`identity`、`map`、`MonoTypeOperatorFunction`、`noop`、`OperatorFunction`、`pairwise`、`partition`、`pipe`、`tap`、`TapObserver`、`TruthyTypesOf`、`UnaryFunction`
- `rxjs/operators`：`distinct`、`distinctUntilChanged`、`distinctUntilKeyChanged`、`filter`、`map`、`pairwise`、`tap`、`TapObserver`

**本章回访（不重复计数）**

- `from`、`fromEvent`：主窗口已经收到 A，预览窗才打开。两扇窗用同一套规则读历史、听按钮，各会显示哪些文字？

## 04｜构建还在跑，报告里的错误数该算到哪一行？

<a id="04怎么从一段日志得出结论"></a>

**闭卷建模**：日志一直不结束。用户要看『目前为止错误数』，也要知道『本次运行的最后一条错误』。哪些答案现在就能给？如果到结束也没有错误，界面应该怎样？

同一批错误用在两个地方。角标每读到一行就更新，下载的报告到用户点导出才写定。给它们同一批日志，再试没有错误、出现两次错误、点击后仍有新行三种情况。

**本章主讲（按导入入口列全）**

- `rxjs`：`ArgumentOutOfRangeError`、`count`、`defaultIfEmpty`、`elementAt`、`EmptyError`、`endWith`、`every`、`find`、`findIndex`、`first`、`firstValueFrom`、`isEmpty`、`last`、`lastValueFrom`、`max`、`min`、`NotFoundError`、`reduce`、`scan`、`SequenceError`、`single`、`skip`、`skipLast`、`skipUntil`、`skipWhile`、`startWith`、`take`、`takeLast`、`takeUntil`、`takeWhile`、`throwIfEmpty`、`toArray`
- `rxjs/operators`：`count`、`defaultIfEmpty`、`elementAt`、`endWith`、`every`、`find`、`findIndex`、`first`、`isEmpty`、`last`、`max`、`min`、`reduce`、`scan`、`single`、`skip`、`skipLast`、`skipUntil`、`skipWhile`、`startWith`、`take`、`takeLast`、`takeUntil`、`takeWhile`、`throwIfEmpty`、`toArray`

**本章回访（不重复计数）**

- `map`、`filter`：值班面板要把第一条错误的级别用大写显示。先送普通行，再送错误行，先筛再取和先取再筛分别会打印什么？只送一行能看出差别吗？
- `Observable`、`Subscription`：一份报告读历史，另一份还在听现场。各送一条普通日志，哪一份已经交出 0？放弃现场报告后，面板上还剩几个行监听？

- `from`：清空历史后回放，再补一条普通日志回放，最后把同一条日志送进仍打开的面板。三次各收到几条值通知和完成通知？提前关窗会收到完成吗？

## 05｜输入搜索词要等一等，点刷新为什么要立刻响应？

<a id="05搜索框刷新按钮和心跳为什么不能共用一种限流"></a>

**闭卷建模**：输入发生在 0、80、190 毫秒，之后停手。需求一是停手满 150 毫秒再查，需求二是第一次立即查、此后 150 毫秒内忽略输入。分别写出查询时刻，不写代码。

搜索框等用户停手再查，刷新按钮第一下就得响应。给它们同一串按键和一只能手动推进的钟，分别算出收到哪个值、发生在第几毫秒。关掉面板以后，再查后台还有没有心跳。

**本章主讲（按导入入口列全）**

- `rxjs`：`audit`、`auditTime`、`debounce`、`debounceTime`、`delay`、`delayWhen`、`interval`、`sample`、`sampleTime`、`throttle`、`ThrottleConfig`、`throttleTime`、`timeInterval`、`TimeInterval`、`timer`、`timestamp`、`Timestamp`、`TimestampProvider`
- `rxjs/operators`：`audit`、`auditTime`、`debounce`、`debounceTime`、`delay`、`delayWhen`、`sample`、`sampleTime`、`throttle`、`ThrottleConfig`、`throttleTime`、`timeInterval`、`timestamp`

**本章回访（不重复计数）**

- `fromEvent`、`map`、`distinctUntilChanged`：扫描枪在 0、80、190、400 毫秒读到 A、A、B、A。交换去重与等待的顺序，分别写出查询的时刻和标签。
- `takeUntil`、`finalize`：心跳每 10 毫秒一次，25 毫秒关窗。到 100 毫秒核对后台心跳次数、监听数和清理次数。

## 06｜已经选了第二个任务，为什么还会看到第一个？

<a id="06切任务存备注并行补详情新任务来了怎么办"></a>

**闭卷建模**：用户先选 A 再选 B，但 A 的结果最后返回；同样的顺序也可能发生在两次备注保存中。分别画出允许的结果，并解释为什么两个功能不能共享同一条并发规则。

第 0 毫秒选 A，第 5 毫秒改选 B。让面板在切换时就退出 A 的读取，用两次请求的回复顺序和监听数验证。保存备注时，每一次点击都要算数。让第二笔等第一笔确认，再检查写入的文字是不是用户点击时的那一版。

**本章主讲（按导入入口列全）**

- `rxjs`：`concatAll`、`concatMap`、`exhaustAll`、`exhaustMap`、`expand`、`mergeAll`、`mergeMap`、`mergeScan`、`switchAll`、`switchMap`、`switchScan`
- `rxjs/operators`：`concatAll`、`concatMap`、`exhaustAll`、`exhaustMap`、`expand`、`mergeAll`、`mergeMap`、`mergeScan`、`switchAll`、`switchMap`、`switchScan`

**本章回访（不重复计数）**

- `debounceTime`、`distinctUntilChanged`：第 0 毫秒输入 A，第 20 毫秒改成 B。两次输入都要等 5 毫秒才查询。如果 A 的回信在第 22 毫秒到，怎样让它失去改屏幕的机会？
- `defer`、`finalize`：A 还在读时用户选 B。怎样从记录里分清 B 从未开工、A 被提前取消、B 正常读完这三种情况？

- `fromEvent`：依次选 A、B、C，再点一次刷新。若一次点亮了三个任务，怎样用点击前后的监听数确认修复有效？

## 07｜历史记录、实时日志和工具栏，谁驱动谁？

**闭卷建模**：先把筛选条件改成 A，点击导出，再改成 B。分别列出预览更新和导出任务；对每个输出，圈出真正触发它的输入，而不是它读取的所有输入。

用加载历史、追加实时消息和按当前筛选条件导出三种需求，区分等待完成、等齐首值、按位置配对和仅由点击触发。检验数据源迟到、为空和永不完成。

**本章主讲（按导入入口列全）**

- `rxjs`：`combineLatest`、`combineLatestAll`、`combineLatestWith`、`concat`、`concatWith`、`Cons`、`forkJoin`、`Head`、`merge`、`mergeWith`、`ObservableInputTuple`、`ObservedValueOf`、`ObservedValuesFromArray`、`ObservedValueTupleFromArray`、`ObservedValueUnionFromArray`、`race`、`raceWith`、`sequenceEqual`、`Tail`、`ValueFromArray`、`withLatestFrom`、`zip`、`zipAll`、`zipWith`
- `rxjs/operators`：`combineLatestAll`、`combineLatestWith`、`concatWith`、`mergeWith`、`raceWith`、`sequenceEqual`、`withLatestFrom`、`zipAll`、`zipWith`

**本章回访（不重复计数）**

- `filter`、`map`、`scan`：实时日志的错误数已经算好了。现在给页面加上筛选条件。用户只改搜索词、一条新日志都没来时，屏幕上的哪些数还需要重算？
- `concatMap`、`exhaustMap`：连点两次导出。先让两次点击都启动导出，再改成前一次没结束时忽略新的点击。分别数启动了几次、每次用了哪个搜索词。

- `switchMap`、`debounceTime`：连续修改搜索词。旧查询的订阅是什么时候取消的？要等多久才启动下一次查询？把这两个时刻分别标在图上。

## 08｜错误计数器上线，为什么多了一条连接？

**闭卷建模**：两个面板先后查看同一频道，第一个关闭后第二个还在看。画两行时间线：面板各自的监听，以及底层连接。再决定晚打开的面板是否应该补看上一条消息。

给面板和计数器接入同一源，记录连接与断开次数；让第二个面板晚到，再让最后一个面板离开。由可观察的行为决定是否共享、回放或重置。

**本章主讲（按导入入口列全）**

- `rxjs`：`AsyncSubject`、`BehaviorSubject`、`connect`、`connectable`、`Connectable`、`ConnectConfig`、`ObjectUnsubscribedError`、`ReplaySubject`、`share`、`ShareConfig`、`shareReplay`、`ShareReplayConfig`、`Subject`、`SubjectLike`
- `rxjs/operators`：`connect`、`ConnectConfig`、`share`、`ShareConfig`、`shareReplay`、`ShareReplayConfig`

**本章回访（不重复计数）**

- `Observable`、`Subscription`、`finalize`：分别记录两个面板各自的退订和底层连接的清理；解释关闭一个面板时哪一个计数应增加。
- `combineLatest`、`withLatestFrom`：让筛选栏晚于日志面板挂载；用相同输入对照首次渲染与主动导出分别由谁触发。

## 09｜每秒涌入上千行，怎么保留明细又不刷爆界面？

**闭卷建模**：正常时按秒统计，告警时要立刻看到窗口内每一条新日志。你准备什么时候交出一整批数据，什么时候必须在批次结束前就交给下游？画出两者最早可见的时刻。

用相同输入做批量落盘、逐窗口统计和按任务分组；比较数组批次与仍能订阅的窗口。给长寿命分组设置关闭条件，并检查重开后的行为。

**本章主讲（按导入入口列全）**

- `rxjs`：`BasicGroupByOptions`、`buffer`、`bufferCount`、`bufferTime`、`bufferToggle`、`bufferWhen`、`groupBy`、`GroupByOptionsWithElement`、`GroupedObservable`、`window`、`windowCount`、`windowTime`、`windowToggle`、`windowWhen`
- `rxjs/operators`：`BasicGroupByOptions`、`buffer`、`bufferCount`、`bufferTime`、`bufferToggle`、`bufferWhen`、`groupBy`、`GroupByOptionsWithElement`、`window`、`windowCount`、`windowTime`、`windowToggle`、`windowWhen`

**本章回访（不重复计数）**

- `scan`、`mergeMap`、`concatMap`：让不同任务同时计算各自窗口的统计结果，再把各批按顺序写盘。让第一批故意写得慢一点，检查磁盘上各批的先后顺序。
- `Subject`、`BehaviorSubject`：用户点击「清空」时发一次事件，再单独保存「当前任务」。后来打开面板，还应该执行刚才那次清空吗？现在该显示哪个任务？

- `combineLatest`、`withLatestFrom`：给一组行标上时间，分别记录更新每个组的计数和开始写一批的时刻。换一下输入顺序，预测哪个动作会多发生一次。

## 10｜把模拟源换成真实网络

**闭卷建模**：切走任务后，旧结果没出现在屏幕上。列出还不能据此断定的两件事，并分别设计一个能观察浏览器和服务端工作的证据。

HTTP 拉取历史记录，WebSocket 订阅实时日志；观察请求取消、响应体读取、进度事件、切换频道和关闭连接。明确不把前端退订当成服务端事务回滚。

**本章主讲（按导入入口列全）**

- `rxjs/ajax`：`ajax`、`AjaxConfig`、`AjaxDirection`、`AjaxError`、`AjaxRequest`、`AjaxResponse`、`AjaxTimeoutError`
- `rxjs/fetch`：`fromFetch`
- `rxjs/webSocket`：`webSocket`、`WebSocketSubject`、`WebSocketSubjectConfig`

**本章回访（不重复计数）**

- `defer`、`from`、`switchMap`：对照已经创建的 fetch Promise 与订阅时才创建的请求；快速切任务，分别检查旧结果是否到达、网络请求是否真的中止。
- `share`、`shareReplay`、`takeUntil`：让列表和角标先后订阅同一个频道。服务器开了几条连接？角标刚打开能看到旧数据吗？两个面板都关掉，连接数降到多少？用你选择的回放和引用计数设置核对。
- `combineLatest`、`withLatestFrom`：连接真实筛选栏；更改筛选条件只刷新视图，点击导出才发请求，以网络请求数验收。

- `fromEvent`、`exhaustMap`：用真实刷新按钮连续点击三次；第一次响应前应只有一个请求，响应后再点应能启动新请求。

## 11｜断线以后，只恢复该恢复的部分

**闭卷建模**：网络先断后恢复，用户在断线期间又改了一次搜索词。画出哪些操作应该失败、哪些监听应该活着；如果失败的是写入而不是查询，重试前还缺什么信息？

比较单次请求失败与整个搜索框失效；给读取加超时、有限重试和恢复策略。把错误和完成变成可保存的通知，再回放故障经过。

**本章主讲（按导入入口列全）**

- `rxjs`：`catchError`、`CompleteNotification`、`config`、`dematerialize`、`ErrorNotification`、`GlobalConfig`、`ignoreElements`、`materialize`、`NextNotification`、`Notification`、`NotificationKind`、`ObservableNotification`、`onErrorResumeNextWith`、`repeat`、`RepeatConfig`、`retry`、`RetryConfig`、`timeout`、`TimeoutConfig`、`TimeoutError`、`TimeoutInfo`、`ValueFromNotification`
- `rxjs/operators`：`catchError`、`dematerialize`、`ignoreElements`、`materialize`、`repeat`、`RepeatConfig`、`retry`、`RetryConfig`、`timeout`、`TimeoutConfig`、`TimeoutInfo`

**本章回访（不重复计数）**

- `switchMap`、`debounceTime`：分别在单次查询里、在整个输入流末尾处理错误。第一次搜索失败，再输入一个词，哪一种还能搜索？
- `concatMap`、`mergeMap`、`exhaustMap`：给保存、补详情、刷新各注入一次失败，记录失败后哪些待处理操作被保留；不要盲目重试写入。
- `Subject`、`BehaviorSubject`：状态栏在重连过程中才打开。只发一次断线事件和持续保存当前连接状态，两种写法分别会显示什么？

- `defer`、`finalize`：让同一查询连续失败两次。在 `retry` 前后各记录一次启动和清理，数数每次尝试与整轮查询各打印了几次。

## 12｜把偶发的时序错误变成每次都能复现的测试

**闭卷建模**：旧任务的结果没有出现。设计两种不同实现，让它们屏幕输出一样，却只有一种及时停止旧任务。除了值，还需要记录什么才能区分？

先记录同步、异步与逐帧更新的执行顺序；再用虚拟时间替代等待。对切换任务既断言结果，也断言旧源的订阅区间。区分虚拟调度与真实网络、原生 Promise 的测试边界。

**本章主讲（按导入入口列全）**

- `rxjs`：`animationFrames`、`animationFrameScheduler`、`asapScheduler`、`asyncScheduler`、`observeOn`、`queueScheduler`、`scheduled`、`Scheduler`、`SchedulerAction`、`SchedulerLike`、`subscribeOn`、`VirtualAction`、`VirtualTimeScheduler`
- `rxjs/operators`：`observeOn`、`subscribeOn`
- `rxjs/testing`：`RunHelpers`、`TestScheduler`

**本章回访（不重复计数）**

- `switchMap`、`takeUntil`：把关闭信号放到旧任务还在运行的时刻，写出你预计它退订的确切帧号，再检查它的订阅记录。
- `debounceTime`、`distinctUntilChanged`：给程序两次相同的输入。第二次输入会不会推迟输出？同时检查输出的值和帧号。
- `share`、`shareReplay`：让两个面板先后订阅，一个先关，一个后关，检查底层连接从哪一帧到哪一帧。再让两者之间空一段时间，看看连接和缓存怎样变化。
- `catchError`、`retry`、`timeout`：模拟一次请求超时，重新尝试仍失败。请求一共订阅几次？哪一帧超时？第一次查询得到失败提示后，第二次还会开始吗？

## 13｜接手旧版控制台，在行为不变的前提下迁移

**闭卷建模**：旧版和新版的首屏一样。设计一组退出、重进、失败、再进入的动作，能揭露缓存和连接清理行为的差异。先写验收结果，再读两版代码。

用前面写的测试保护旧实现。比较旧多播写法、同名的创建函数与管道操作符、旧别名和弃用重载；逐处说明语义是否等价。此章不是所有弃用项的唯一归属，其他章也就地标记。

**本章主讲（按导入入口列全）**

- `rxjs`：`animationFrame`、`asap`、`async`、`combineAll`、`concatMapTo`、`ConnectableObservable`、`empty`、`exhaust`、`flatMap`、`mapTo`、`mergeMapTo`、`multicast`、`never`、`onErrorResumeNext`、`Operator`、`pairs`、`pluck`、`publish`、`publishBehavior`、`publishLast`、`publishReplay`、`queue`、`refCount`、`repeatWhen`、`retryWhen`、`switchMapTo`、`timeoutWith`
- `rxjs/operators`：`combineAll`、`combineLatest`、`concat`、`concatMapTo`、`exhaust`、`flatMap`、`mapTo`、`merge`、`mergeMapTo`、`multicast`、`onErrorResumeNext`、`partition`、`pluck`、`publish`、`publishBehavior`、`publishLast`、`publishReplay`、`race`、`refCount`、`repeatWhen`、`retryWhen`、`switchMapTo`、`timeoutWith`、`zip`

**本章回访（不重复计数）**

- `map`、`filter`：改写从对象取字段的代码。分别输入缺少字段的对象和字段值为 0 的对象，检查只有缺失值被滤掉。
- `share`、`shareReplay`：替换旧的多播写法。让来源正常完成、报错，再让所有读者在来源结束前离开。每一次都重新打开面板，比较两版是否重新连接，以及面板收到的第一条通知。
- `catchError`、`retry`、`timeout`、`TestScheduler`：用配置对象改写旧的超时和重试。用同一只测试钟检查两版何时重试、重试几次，以及最后向面板报告什么错误。

## 14｜给断线的现场做离线回放

**闭卷建模**：你拿到一份事故录像，只记录了消息值，没有记录到达时间、断开或取消。写出两条都符合录像却要求不同修复的历史，并列出还需要补录什么。

把一次线上会话录成带时间信息的本地事件，离线重现。交付物是可重复运行的故障用例，不接网络。

**本章回访（不重复计数）**

- `Observable`、`Subscription`、`from`：让同一个播放器既能读数组，也能按原时间播放记录。播放到一半按停，检查后续的发送回调一次也没有执行。
- `map`、`filter`、`scan`：从记录里重新计算错误总数。输入一个有效的零和一条无效记录，分别写出解码后、筛选后和累计时收到的值。
- `distinctUntilChanged`、`Subject`、`BehaviorSubject`：依次选择频道 A、A、B，中间点一次清空。让另一个面板中途打开，检查它看到哪个频道、重复选择会不会更新，以及是否又执行了一次清空。
- `TestScheduler`、`catchError`、`retry`、`timeout`：用虚拟时间回放一次先超时、重试后成功的请求。检查两次订阅各持续到哪一帧，面板最后收到什么。和第 12 章重试后仍失败的结果比较。
- `combineLatest`、`withLatestFrom`：回放点击发送和网络状态变化。交换第一次点击与第一次网络报告的顺序，检查哪次点击真正发出了请求，哪次状态更新只刷新了预览。

## 15｜导出中心：慢磁盘、慢网络与重复点击

**闭卷建模**：一次导出开始后，用户换了格式，又点了一次导出。慢磁盘还没写完第一份。为文件参数、写入顺序和预览各定一条规则，再说明哪条是你作的假设。

给控制台加一个导出中心。格式和选区变化时，预览可以重算；用户已经点过的导出要保留当时的内容。两次点击离得很近时，测试分别记录参数和落盘顺序。

**本章回访（不重复计数）**

- `fromEvent`、`from`、`defer`：点击导出后，逐行读取当时选中的记录。让第二份文件排队，等它还没开始时取消整个队列。记录生成文件的函数被调用了几次。
- `concatMap`、`mergeMap`：一次只写一份文件，每份文件同时最多读两份附件。让排在最前的附件最慢读完，测出最多同时读了几份，再核对磁盘上的文件和行序。
- `combineLatest`、`withLatestFrom`：让预计大小随着筛选和格式变化。点击导出以后再改格式，检查预览显示了新大小，刚才那份文件仍按点击时的格式写入。
- `TestScheduler`、`takeUntil`：让下一批数据和取消按钮在同一帧发值，记下订阅顺序和实际结果。把取消提前一帧，用两条订阅区间断言说明发生了什么变化。

## 16｜接手值班：查出后台悄悄增加的工作

**闭卷建模**：某次发布后网络请求翻倍，页面却只显示一份数据。提出两个不同解释，选一个最便宜的观测点来区分它们。先写什么观测结果会推翻你的首选解释，再动手。

只给症状和故障数据，先独立定位，再对照教师索引。交付物是一个修复前失败、修复后通过的最小回归测试，以及你排除的错误解释。

**本章回访（不重复计数）**

- `Observable`、`Subscription`、`share`、`shareReplay`：分别复现底层连接启动两次、新面板闪过旧状态。数一数实际建立的连接，再记下新订阅者首先收到的值，从这两项结果判断是哪种故障。
- `defer`、`catchError`、`retry`、`timeout`、`TestScheduler`：复现重连时一直等待同一个失败 Promise 的问题。用虚拟的冷来源测出超时和重试的帧数，再用真实 Promise 检查每次重试是否重新创建了请求，以及最后是否显示备用数据。
- `filter`、`distinctUntilChanged`、`debounceTime`：同一个错误码在恢复后再次出现，第二次却没响铃。写出包含恢复信号的最短输入，调整过滤、去重和防抖的位置，让断言能查出两次告警。
- `scan`、`Subject`、`BehaviorSubject`：新会话的错误计数沿用了上一班的值。分别记录清空按钮发了几次、当前值是多少、累计器何时退出，再让一位订阅者晚一点打开面板检查修复。
- `takeUntil`、`exhaustMap`、`mergeMap`：连续点两次刷新，然后关掉面板。第二次点击应被忽略，已经开始读取的详情都应该停下。分别记录它们在哪一帧执行了清理。

## 结业｜用一次故障演练贯穿全书

**陌生需求迁移（与控制台演练分开验收）**：给展览馆做预约页面。选日期时刷新余票，确认时锁定当时的场次；连点不能重复预约，切走页面后，已确认的预约不能被误认为撤销。服务端可能已受理但回复丢失。不给 API 名与候选方案。先提交事件时间线和必要假设，再提交实现或伪代码。最后由出题者临时改变一条业务规则，要求调整模型而不是重背答案。

**独立通过条件**：① 时间线标明触发者、读取的状态和预期输出；② 交代在途工作、错误、取消和服务端副作用的边界；③ 用一个反例排除看似可行的替代方案，并给出能区分两者的断言；④ 面对变式，指出哪些规则和测试要改、哪些不变。四项均能独立解释才通过。没通过就按缺项回到对应章做一道新变式；答出 API 名或代码跑通不代替验收。允许不用 RxJS，但须证明实现满足相同的行为约束。

同时打开日志与计数面板，快速由任务 A 切到 B，再关闭一个面板并模拟断网。检查是否串台、是否重复连接、是否误停另一个面板；最后关闭所有面板，断言没有残留订阅或重试定时器。随后给出一段带弃用重载的旧实现，在保留预期行为的条件下替换。用双向索引核对还不能解释或验证的条目，而不是仅以项目能跑作为毕业标准。

**本章回访（不重复计数）**

- `switchMap`、`concatMap`、`mergeMap`、`exhaustMap`：给切任务、存备注、最多同时读取两份详情、刷新时忽略连点这四个操作各选一种写法，不看候选操作符。让后发的请求先返回，检查每个选择的结果。
- `catchError`、`retry`、`timeout`、`TestScheduler`：模拟断网，在等重连时关掉所有面板。让时钟走过原定的重连时间，检查后台没有发起新请求，另一个无关面板也没有因为错误而停止。
- `scan`、`Subject`、`BehaviorSubject`、`share`、`shareReplay`：关掉错误计数面板再打开。先写它应立刻显示什么、哪个旧动作不应再执行，再核对连接次数和重开后收到的第一条消息。

## 重点 API 回访索引

| API | 主讲章 | 后续主动练习（任务见对应章） |
|---|---:|---|
| `Observable` | 01 | 02、04、08、14、16 |
| `Subscription` | 01 | 02、04、08、14、16 |
| `finalize` | 01 | 02、05、06、08、11 |
| `from` | 02 | 03、04、10、14、15 |
| `fromEvent` | 02 | 03、05、06、10、15 |
| `defer` | 02 | 06、10、11、15、16 |
| `map` | 03 | 04、05、07、13、14 |
| `filter` | 03 | 04、07、13、14、16 |
| `distinctUntilChanged` | 03 | 05、06、12、14、16 |
| `scan` | 04 | 07、09、14、16、结业 |
| `takeUntil` | 04 | 05、10、12、15、16 |
| `debounceTime` | 05 | 06、07、11、12、16 |
| `switchMap` | 06 | 07、10、11、12、结业 |
| `concatMap` | 06 | 07、09、11、15、结业 |
| `mergeMap` | 06 | 09、11、15、16、结业 |
| `exhaustMap` | 06 | 07、10、11、16、结业 |
| `combineLatest` | 07 | 08、09、10、14、15 |
| `withLatestFrom` | 07 | 08、09、10、14、15 |
| `Subject` | 08 | 09、11、14、16、结业 |
| `BehaviorSubject` | 08 | 09、11、14、16、结业 |
| `share` | 08 | 10、12、13、16、结业 |
| `shareReplay` | 08 | 10、12、13、16、结业 |
| `catchError` | 11 | 12、13、14、16、结业 |
| `retry` | 11 | 12、13、14、16、结业 |
| `timeout` | 11 | 12、13、14、16、结业 |
| `TestScheduler` | 12 | 13、14、15、16、结业 |
