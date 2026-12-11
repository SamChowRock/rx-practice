# 按 API 查正文和实验

有基本用法小节的 API，点名字就能直接读例子。两份问答讲到同一名字时，这里也列出那一段，可以换个场景再试一次。「声明」给出 RxJS 7.8.2 的签名。「主讲」和「对照实验」按课程大纲编排。

要查实例上的方法，可以点 [`source.pipe`](book/00.md#op-observable-pipe) 或 [`source.forEach`](book/01.md#op-observable-foreach) 或 [`WebSocketSubject.multiplex`](book/10.md#op-websocketsubject-multiplex)。

## 26 个重点的间隔练习

可以先读用法，再选一道题试试。

| API | 主讲 | 后续练习 |
|---|---|---|
| [`Observable`](book/00.md#op-observable) | [第 01 章](book/01.md) | [第 02 章 · 题 1](book/02.md#practice-1)、[第 04 章 · 题 2](book/04.md#practice-2)、[第 08 章 · 题 1](book/08.md#practice-1)、[第 14 章 · 题 1](book/14.md#practice-1)、[第 16 章 · 题 1](book/16.md#practice-1) |
| [`Subscription`](book/00.md#op-subscription) | [第 01 章](book/01.md) | [第 02 章 · 题 1](book/02.md#practice-1)、[第 04 章 · 题 2](book/04.md#practice-2)、[第 08 章 · 题 1](book/08.md#practice-1)、[第 14 章 · 题 1](book/14.md#practice-1)、[第 16 章 · 题 1](book/16.md#practice-1) |
| [`finalize`](book/01.md#op-finalize) | [第 01 章](book/01.md) | [第 02 章 · 题 1](book/02.md#practice-1)、[第 05 章 · 题 2](book/05.md#practice-2)、[第 06 章 · 题 2](book/06.md#practice-2)、[第 08 章 · 题 1](book/08.md#practice-1)、[第 11 章 · 题 4](book/11.md#practice-4) |
| [`from`](book/00.md#op-from) | [第 02 章](book/02.md) | [第 03 章 · 题 1](book/03.md#practice-1)、[第 04 章 · 题 3](book/04.md#practice-3)、[第 10 章 · 题 1](book/10.md#practice-1)、[第 14 章 · 题 1](book/14.md#practice-1)、[第 15 章 · 题 1](book/15.md#practice-1) |
| [`fromEvent`](book/00.md#op-fromevent) | [第 02 章](book/02.md) | [第 03 章 · 题 1](book/03.md#practice-1)、[第 05 章 · 题 1](book/05.md#practice-1)、[第 06 章 · 题 3](book/06.md#practice-3)、[第 10 章 · 题 4](book/10.md#practice-4)、[第 15 章 · 题 1](book/15.md#practice-1) |
| [`defer`](book/02.md#op-defer) | [第 02 章](book/02.md) | [第 06 章 · 题 2](book/06.md#practice-2)、[第 10 章 · 题 1](book/10.md#practice-1)、[第 11 章 · 题 4](book/11.md#practice-4)、[第 15 章 · 题 1](book/15.md#practice-1)、[第 16 章 · 题 2](book/16.md#practice-2) |
| [`map`](book/03.md#op-map) | [第 03 章](book/03.md) | [第 04 章 · 题 1](book/04.md#practice-1)、[第 05 章 · 题 1](book/05.md#practice-1)、[第 07 章 · 题 1](book/07.md#practice-1)、[第 13 章 · 题 1](book/13.md#practice-1)、[第 14 章 · 题 2](book/14.md#practice-2) |
| [`filter`](book/00.md#op-filter) | [第 03 章](book/03.md) | [第 04 章 · 题 1](book/04.md#practice-1)、[第 07 章 · 题 1](book/07.md#practice-1)、[第 13 章 · 题 1](book/13.md#practice-1)、[第 14 章 · 题 2](book/14.md#practice-2)、[第 16 章 · 题 3](book/16.md#practice-3) |
| [`distinctUntilChanged`](book/03.md#op-distinctuntilchanged) | [第 03 章](book/03.md) | [第 05 章 · 题 1](book/05.md#practice-1)、[第 06 章 · 题 1](book/06.md#practice-1)、[第 12 章 · 题 2](book/12.md#practice-2)、[第 14 章 · 题 3](book/14.md#practice-3)、[第 16 章 · 题 3](book/16.md#practice-3) |
| [`scan`](book/04.md#op-scan) | [第 04 章](book/04.md) | [第 07 章 · 题 1](book/07.md#practice-1)、[第 09 章 · 题 1](book/09.md#practice-1)、[第 14 章 · 题 2](book/14.md#practice-2)、[第 16 章 · 题 4](book/16.md#practice-4)、[第 17 章 · 题 3](book/17.md#practice-3) |
| [`takeUntil`](book/04.md#op-takeuntil) | [第 04 章](book/04.md) | [第 05 章 · 题 2](book/05.md#practice-2)、[第 10 章 · 题 2](book/10.md#practice-2)、[第 12 章 · 题 1](book/12.md#practice-1)、[第 15 章 · 题 4](book/15.md#practice-4)、[第 16 章 · 题 5](book/16.md#practice-5) |
| [`debounceTime`](book/05.md#op-debouncetime) | [第 05 章](book/05.md) | [第 06 章 · 题 1](book/06.md#practice-1)、[第 07 章 · 题 3](book/07.md#practice-3)、[第 11 章 · 题 1](book/11.md#practice-1)、[第 12 章 · 题 2](book/12.md#practice-2)、[第 16 章 · 题 3](book/16.md#practice-3) |
| [`switchMap`](book/06.md#op-switchmap) | [第 06 章](book/06.md) | [第 07 章 · 题 3](book/07.md#practice-3)、[第 10 章 · 题 1](book/10.md#practice-1)、[第 11 章 · 题 1](book/11.md#practice-1)、[第 12 章 · 题 1](book/12.md#practice-1)、[第 17 章 · 题 1](book/17.md#practice-1) |
| [`concatMap`](book/06.md#op-concatmap) | [第 06 章](book/06.md) | [第 07 章 · 题 2](book/07.md#practice-2)、[第 09 章 · 题 1](book/09.md#practice-1)、[第 11 章 · 题 2](book/11.md#practice-2)、[第 15 章 · 题 2](book/15.md#practice-2)、[第 17 章 · 题 1](book/17.md#practice-1) |
| [`mergeMap`](book/06.md#op-mergemap) | [第 06 章](book/06.md) | [第 09 章 · 题 1](book/09.md#practice-1)、[第 11 章 · 题 2](book/11.md#practice-2)、[第 15 章 · 题 2](book/15.md#practice-2)、[第 16 章 · 题 5](book/16.md#practice-5)、[第 17 章 · 题 1](book/17.md#practice-1) |
| [`exhaustMap`](book/06.md#op-exhaustmap) | [第 06 章](book/06.md) | [第 07 章 · 题 2](book/07.md#practice-2)、[第 10 章 · 题 4](book/10.md#practice-4)、[第 11 章 · 题 2](book/11.md#practice-2)、[第 16 章 · 题 5](book/16.md#practice-5)、[第 17 章 · 题 1](book/17.md#practice-1) |
| [`combineLatest`](book/07.md#op-combinelatest) | [第 07 章](book/07.md) | [第 08 章 · 题 2](book/08.md#practice-2)、[第 09 章 · 题 3](book/09.md#practice-3)、[第 10 章 · 题 3](book/10.md#practice-3)、[第 14 章 · 题 5](book/14.md#practice-5)、[第 15 章 · 题 3](book/15.md#practice-3) |
| [`withLatestFrom`](book/07.md#op-withlatestfrom) | [第 07 章](book/07.md) | [第 08 章 · 题 2](book/08.md#practice-2)、[第 09 章 · 题 3](book/09.md#practice-3)、[第 10 章 · 题 3](book/10.md#practice-3)、[第 14 章 · 题 5](book/14.md#practice-5)、[第 15 章 · 题 3](book/15.md#practice-3) |
| [`Subject`](book/02.md#op-subject) | [第 08 章](book/08.md) | [第 09 章 · 题 2](book/09.md#practice-2)、[第 11 章 · 题 3](book/11.md#practice-3)、[第 14 章 · 题 3](book/14.md#practice-3)、[第 16 章 · 题 4](book/16.md#practice-4)、[第 17 章 · 题 3](book/17.md#practice-3) |
| [`BehaviorSubject`](book/08.md#op-behaviorsubject) | [第 08 章](book/08.md) | [第 09 章 · 题 2](book/09.md#practice-2)、[第 11 章 · 题 3](book/11.md#practice-3)、[第 14 章 · 题 3](book/14.md#practice-3)、[第 16 章 · 题 4](book/16.md#practice-4)、[第 17 章 · 题 3](book/17.md#practice-3) |
| [`share`](book/08.md#op-share) | [第 08 章](book/08.md) | [第 10 章 · 题 2](book/10.md#practice-2)、[第 12 章 · 题 3](book/12.md#practice-3)、[第 13 章 · 题 2](book/13.md#practice-2)、[第 16 章 · 题 1](book/16.md#practice-1)、[第 17 章 · 题 3](book/17.md#practice-3) |
| [`shareReplay`](book/08.md#op-sharereplay) | [第 08 章](book/08.md) | [第 10 章 · 题 2](book/10.md#practice-2)、[第 12 章 · 题 3](book/12.md#practice-3)、[第 13 章 · 题 2](book/13.md#practice-2)、[第 16 章 · 题 1](book/16.md#practice-1)、[第 17 章 · 题 3](book/17.md#practice-3) |
| [`catchError`](book/11.md#op-catcherror) | [第 11 章](book/11.md) | [第 12 章 · 题 4](book/12.md#practice-4)、[第 13 章 · 题 3](book/13.md#practice-3)、[第 14 章 · 题 4](book/14.md#practice-4)、[第 16 章 · 题 2](book/16.md#practice-2)、[第 17 章 · 题 2](book/17.md#practice-2) |
| [`retry`](book/11.md#op-retry) | [第 11 章](book/11.md) | [第 12 章 · 题 4](book/12.md#practice-4)、[第 13 章 · 题 3](book/13.md#practice-3)、[第 14 章 · 题 4](book/14.md#practice-4)、[第 16 章 · 题 2](book/16.md#practice-2)、[第 17 章 · 题 2](book/17.md#practice-2) |
| [`timeout`](book/11.md#op-timeout) | [第 11 章](book/11.md) | [第 12 章 · 题 4](book/12.md#practice-4)、[第 13 章 · 题 3](book/13.md#practice-3)、[第 14 章 · 题 4](book/14.md#practice-4)、[第 16 章 · 题 2](book/16.md#practice-2)、[第 17 章 · 题 2](book/17.md#practice-2) |
| [`TestScheduler`](book/12.md#op-testscheduler) | [第 12 章](book/12.md) | [第 13 章 · 题 3](book/13.md#practice-3)、[第 14 章 · 题 4](book/14.md#practice-4)、[第 15 章 · 题 4](book/15.md#practice-4)、[第 16 章 · 题 2](book/16.md#practice-2)、[第 17 章 · 题 2](book/17.md#practice-2) |

## rxjs（228）

| 导出名与声明 | 主讲 | 对照实验 |
|---|---|---|
| [`ArgumentOutOfRangeError`](RxJS-7.8.2-API清单.md#api-4) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`AsyncSubject`](book/08.md#op-asyncsubject) · [声明](RxJS-7.8.2-API清单.md#api-9) · [学习问答](RxJS%20学习问答.md#op-asyncsubject) | [第 08 章](book/08.md) | [实验 08](labs/08.ts) |
| [`BasicGroupByOptions`](RxJS-7.8.2-API清单.md#api-12) | [第 09 章](book/09.md) | [实验 09](labs/09.ts) |
| [`BehaviorSubject`](book/08.md#op-behaviorsubject) · [声明](RxJS-7.8.2-API清单.md#api-13) · [学习问答](RxJS%20学习问答.md#op-behaviorsubject) | [第 08 章](book/08.md) | [实验 08](labs/08.ts) |
| [`CompleteNotification`](RxJS-7.8.2-API清单.md#api-26) | [第 11 章](book/11.md) | [实验 11](labs/11.ts) |
| [`CompletionObserver`](RxJS-7.8.2-API清单.md#api-27) | [第 01 章](book/01.md) | [实验 01](labs/01.ts) |
| [`ConnectConfig`](RxJS-7.8.2-API清单.md#api-38) | [第 08 章](book/08.md) | [实验 08](labs/08.ts) |
| [`Connectable`](RxJS-7.8.2-API清单.md#api-36) | [第 08 章](book/08.md) | [实验 08](labs/08.ts) |
| [`ConnectableObservable`](RxJS-7.8.2-API清单.md#api-37) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`Cons`](RxJS-7.8.2-API清单.md#api-39) | [第 07 章](book/07.md) | [实验 07](labs/07.ts) |
| [`EMPTY`](book/02.md#op-empty) · [声明](RxJS-7.8.2-API清单.md#api-53) | [第 02 章](book/02.md) | [实验 02](labs/02.ts) |
| [`EmptyError`](RxJS-7.8.2-API清单.md#api-54) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`ErrorNotification`](RxJS-7.8.2-API清单.md#api-56) | [第 11 章](book/11.md) | [实验 11](labs/11.ts) |
| [`ErrorObserver`](RxJS-7.8.2-API清单.md#api-57) | [第 01 章](book/01.md) | [实验 01](labs/01.ts) |
| [`FactoryOrValue`](RxJS-7.8.2-API清单.md#api-63) | [第 02 章](book/02.md) | [实验 02](labs/02.ts) |
| [`Falsy`](RxJS-7.8.2-API清单.md#api-64) | [第 03 章](book/03.md) | [实验 03](labs/03.ts) |
| [`GlobalConfig`](RxJS-7.8.2-API清单.md#api-77) | [第 11 章](book/11.md) | [实验 11](labs/11.ts) |
| [`GroupByOptionsWithElement`](RxJS-7.8.2-API清单.md#api-79) | [第 09 章](book/09.md) | [实验 09](labs/09.ts) |
| [`GroupedObservable`](RxJS-7.8.2-API清单.md#api-80) | [第 09 章](book/09.md) | [实验 09](labs/09.ts) |
| [`Head`](RxJS-7.8.2-API清单.md#api-81) | [第 07 章](book/07.md) | [实验 07](labs/07.ts) |
| [`InteropObservable`](RxJS-7.8.2-API清单.md#api-85) | [第 02 章](book/02.md) | [实验 02](labs/02.ts) |
| [`MonoTypeOperatorFunction`](RxJS-7.8.2-API清单.md#api-102) | [第 03 章](book/03.md) | [实验 03](labs/03.ts) |
| [`NEVER`](book/02.md#op-never) · [声明](RxJS-7.8.2-API清单.md#api-105) | [第 02 章](book/02.md) | [实验 02](labs/02.ts) |
| [`NextNotification`](RxJS-7.8.2-API清单.md#api-106) | [第 11 章](book/11.md) | [实验 11](labs/11.ts) |
| [`NextObserver`](RxJS-7.8.2-API清单.md#api-107) | [第 01 章](book/01.md) | [实验 01](labs/01.ts) |
| [`NotFoundError`](RxJS-7.8.2-API清单.md#api-109) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`Notification`](book/11.md#op-notification) · [声明](RxJS-7.8.2-API清单.md#api-110) | [第 11 章](book/11.md) | [实验 11](labs/11.ts) |
| [`NotificationKind`](book/11.md#op-notificationkind) · [声明](RxJS-7.8.2-API清单.md#api-111) | [第 11 章](book/11.md) | [实验 11](labs/11.ts) |
| [`ObjectUnsubscribedError`](book/08.md#op-objectunsubscribederror) · [声明](RxJS-7.8.2-API清单.md#api-112) | [第 08 章](book/08.md) | [实验 08](labs/08.ts) |
| [`Observable`](book/00.md#op-observable) · [声明](RxJS-7.8.2-API清单.md#api-114) | [第 01 章](book/01.md) | [实验 01](labs/01.ts) |
| [`ObservableInput`](RxJS-7.8.2-API清单.md#api-115) | [第 02 章](book/02.md) | [实验 02](labs/02.ts) |
| [`ObservableInputTuple`](RxJS-7.8.2-API清单.md#api-116) | [第 07 章](book/07.md) | [实验 07](labs/07.ts) |
| [`ObservableLike`](RxJS-7.8.2-API清单.md#api-117) | [第 02 章](book/02.md) | [实验 02](labs/02.ts) |
| [`ObservableNotification`](RxJS-7.8.2-API清单.md#api-118) | [第 11 章](book/11.md) | [实验 11](labs/11.ts) |
| [`ObservedValueOf`](RxJS-7.8.2-API清单.md#api-119) | [第 07 章](book/07.md) | [实验 07](labs/07.ts) |
| [`ObservedValueTupleFromArray`](RxJS-7.8.2-API清单.md#api-121) | [第 07 章](book/07.md) | [实验 07](labs/07.ts) |
| [`ObservedValueUnionFromArray`](RxJS-7.8.2-API清单.md#api-122) | [第 07 章](book/07.md) | [实验 07](labs/07.ts) |
| [`ObservedValuesFromArray`](RxJS-7.8.2-API清单.md#api-120) | [第 07 章](book/07.md) | [实验 07](labs/07.ts) |
| [`Observer`](book/00.md#op-observer) · [声明](RxJS-7.8.2-API清单.md#api-124) | [第 01 章](book/01.md) | [实验 01](labs/01.ts) |
| [`Operator`](RxJS-7.8.2-API清单.md#api-128) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`OperatorFunction`](RxJS-7.8.2-API清单.md#api-129) | [第 03 章](book/03.md) | [实验 03](labs/03.ts) |
| [`PartialObserver`](RxJS-7.8.2-API清单.md#api-132) | [第 01 章](book/01.md) | [实验 01](labs/01.ts) |
| [`ReadableStreamLike`](RxJS-7.8.2-API清单.md#api-145) | [第 02 章](book/02.md) | [实验 02](labs/02.ts) |
| [`RepeatConfig`](RxJS-7.8.2-API清单.md#api-149) | [第 11 章](book/11.md) | [实验 11](labs/11.ts) |
| [`ReplaySubject`](book/08.md#op-replaysubject) · [声明](RxJS-7.8.2-API清单.md#api-151) · [学习问答](RxJS%20学习问答.md#op-replaysubject) | [第 08 章](book/08.md) | [实验 08](labs/08.ts) |
| [`RetryConfig`](RxJS-7.8.2-API清单.md#api-153) | [第 11 章](book/11.md) | [实验 11](labs/11.ts) |
| [`Scheduler`](RxJS-7.8.2-API清单.md#api-159) | [第 12 章](book/12.md) | [实验 12](labs/12.ts) |
| [`SchedulerAction`](RxJS-7.8.2-API清单.md#api-160) | [第 12 章](book/12.md) | [实验 12](labs/12.ts) |
| [`SchedulerLike`](RxJS-7.8.2-API清单.md#api-161) | [第 12 章](book/12.md) | [实验 12](labs/12.ts) |
| [`SequenceError`](RxJS-7.8.2-API清单.md#api-163) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`ShareConfig`](RxJS-7.8.2-API清单.md#api-165) | [第 08 章](book/08.md) | [实验 08](labs/08.ts) |
| [`ShareReplayConfig`](RxJS-7.8.2-API清单.md#api-167) | [第 08 章](book/08.md) | [实验 08](labs/08.ts) |
| [`Subject`](book/02.md#op-subject) · [声明](RxJS-7.8.2-API清单.md#api-174) · [学习问答](RxJS%20学习问答.md#op-subject) | [第 08 章](book/08.md) | [实验 08](labs/08.ts) |
| [`SubjectLike`](RxJS-7.8.2-API清单.md#api-175) | [第 08 章](book/08.md) | [实验 08](labs/08.ts) |
| [`Subscribable`](RxJS-7.8.2-API清单.md#api-176) | [第 02 章](book/02.md) | [实验 02](labs/02.ts) |
| [`SubscribableOrPromise`](RxJS-7.8.2-API清单.md#api-177) | [第 02 章](book/02.md) | [实验 02](labs/02.ts) |
| [`Subscriber`](RxJS-7.8.2-API清单.md#api-179) | [第 01 章](book/01.md) | [实验 01](labs/01.ts) |
| [`Subscription`](book/00.md#op-subscription) · [声明](RxJS-7.8.2-API清单.md#api-180) | [第 01 章](book/01.md) | [实验 01](labs/01.ts) |
| [`SubscriptionLike`](RxJS-7.8.2-API清单.md#api-181) | [第 01 章](book/01.md) | [实验 01](labs/01.ts) |
| [`Tail`](RxJS-7.8.2-API清单.md#api-186) | [第 07 章](book/07.md) | [实验 07](labs/07.ts) |
| [`TapObserver`](RxJS-7.8.2-API清单.md#api-192) | [第 03 章](book/03.md) | [实验 03](labs/03.ts) |
| [`TeardownLogic`](RxJS-7.8.2-API清单.md#api-193) | [第 01 章](book/01.md) | [实验 01](labs/01.ts) |
| [`ThrottleConfig`](RxJS-7.8.2-API清单.md#api-195) | [第 05 章](book/05.md) | [实验 05](labs/05.ts) |
| [`TimeInterval`](RxJS-7.8.2-API清单.md#api-200) | [第 05 章](book/05.md) | [实验 05](labs/05.ts) |
| [`TimeoutConfig`](RxJS-7.8.2-API清单.md#api-202) | [第 11 章](book/11.md) | [实验 11](labs/11.ts) |
| [`TimeoutError`](book/11.md#op-timeouterror) · [声明](RxJS-7.8.2-API清单.md#api-203) | [第 11 章](book/11.md) | [实验 11](labs/11.ts) |
| [`TimeoutInfo`](RxJS-7.8.2-API清单.md#api-204) | [第 11 章](book/11.md) | [实验 11](labs/11.ts) |
| [`Timestamp`](RxJS-7.8.2-API清单.md#api-208) | [第 05 章](book/05.md) | [实验 05](labs/05.ts) |
| [`TimestampProvider`](RxJS-7.8.2-API清单.md#api-209) | [第 05 章](book/05.md) | [实验 05](labs/05.ts) |
| [`TruthyTypesOf`](RxJS-7.8.2-API清单.md#api-211) | [第 03 章](book/03.md) | [实验 03](labs/03.ts) |
| [`UnaryFunction`](RxJS-7.8.2-API清单.md#api-212) | [第 03 章](book/03.md) | [实验 03](labs/03.ts) |
| [`Unsubscribable`](RxJS-7.8.2-API清单.md#api-213) | [第 01 章](book/01.md) | [实验 01](labs/01.ts) |
| [`UnsubscriptionError`](RxJS-7.8.2-API清单.md#api-214) | [第 01 章](book/01.md) | [实验 01](labs/01.ts) |
| [`ValueFromArray`](RxJS-7.8.2-API清单.md#api-216) | [第 07 章](book/07.md) | [实验 07](labs/07.ts) |
| [`ValueFromNotification`](RxJS-7.8.2-API清单.md#api-217) | [第 11 章](book/11.md) | [实验 11](labs/11.ts) |
| [`VirtualAction`](RxJS-7.8.2-API清单.md#api-218) | [第 12 章](book/12.md) | [实验 12](labs/12.ts) |
| [`VirtualTimeScheduler`](book/02.md#op-virtualtimescheduler) · [声明](RxJS-7.8.2-API清单.md#api-219) | [第 12 章](book/12.md) | [实验 12](labs/12.ts) |
| [`animationFrame`](RxJS-7.8.2-API清单.md#api-1) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`animationFrameScheduler`](book/12.md#op-animationframescheduler) · [声明](RxJS-7.8.2-API清单.md#api-3) | [第 12 章](book/12.md) | [实验 12](labs/12.ts) |
| [`animationFrames`](book/12.md#op-animationframes) · [声明](RxJS-7.8.2-API清单.md#api-2) | [第 12 章](book/12.md) | [实验 12](labs/12.ts) |
| [`asap`](RxJS-7.8.2-API清单.md#api-5) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`asapScheduler`](book/12.md#op-asapscheduler) · [声明](RxJS-7.8.2-API清单.md#api-6) | [第 12 章](book/12.md) | [实验 12](labs/12.ts) |
| [`async`](RxJS-7.8.2-API清单.md#api-7) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`asyncScheduler`](book/12.md#op-asyncscheduler) · [声明](RxJS-7.8.2-API清单.md#api-8) | [第 12 章](book/12.md) | [实验 12](labs/12.ts) |
| [`audit`](book/05.md#op-audit) · [声明](RxJS-7.8.2-API清单.md#api-10) | [第 05 章](book/05.md) | [实验 05](labs/05.ts) |
| [`auditTime`](book/05.md#op-audittime) · [声明](RxJS-7.8.2-API清单.md#api-11) | [第 05 章](book/05.md) | [实验 05](labs/05.ts) |
| [`bindCallback`](book/02.md#op-bindcallback) · [声明](RxJS-7.8.2-API清单.md#api-14) | [第 02 章](book/02.md) | [实验 02](labs/02.ts) |
| [`bindNodeCallback`](book/02.md#op-bindnodecallback) · [声明](RxJS-7.8.2-API清单.md#api-15) | [第 02 章](book/02.md) | [实验 02](labs/02.ts) |
| [`buffer`](book/09.md#op-buffer) · [声明](RxJS-7.8.2-API清单.md#api-16) · [操作符学习问答](RxJS%20操作符学习问答.md#op-buffer) | [第 09 章](book/09.md) | [实验 09](labs/09.ts) |
| [`bufferCount`](book/09.md#op-buffercount) · [声明](RxJS-7.8.2-API清单.md#api-17) · [操作符学习问答](RxJS%20操作符学习问答.md#op-buffercount) | [第 09 章](book/09.md) | [实验 09](labs/09.ts) |
| [`bufferTime`](book/09.md#op-buffertime) · [声明](RxJS-7.8.2-API清单.md#api-18) · [操作符学习问答](RxJS%20操作符学习问答.md#op-buffertime) | [第 09 章](book/09.md) | [实验 09](labs/09.ts) |
| [`bufferToggle`](book/09.md#op-buffertoggle) · [声明](RxJS-7.8.2-API清单.md#api-19) | [第 09 章](book/09.md) | [实验 09](labs/09.ts) |
| [`bufferWhen`](book/09.md#op-bufferwhen) · [声明](RxJS-7.8.2-API清单.md#api-20) | [第 09 章](book/09.md) | [实验 09](labs/09.ts) |
| [`catchError`](book/11.md#op-catcherror) · [声明](RxJS-7.8.2-API清单.md#api-21) · [操作符学习问答](RxJS%20操作符学习问答.md#op-catcherror) | [第 11 章](book/11.md) | [实验 11](labs/11.ts) |
| [`combineAll`](RxJS-7.8.2-API清单.md#api-22) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`combineLatest`](book/07.md#op-combinelatest) · [声明](RxJS-7.8.2-API清单.md#api-23) · [操作符学习问答](RxJS%20操作符学习问答.md#op-combinelatest) | [第 07 章](book/07.md) | [实验 07](labs/07.ts) |
| [`combineLatestAll`](book/07.md#op-combinelatestall) · [声明](RxJS-7.8.2-API清单.md#api-24) · [操作符学习问答](RxJS%20操作符学习问答.md#op-combinelatestall) | [第 07 章](book/07.md) | [实验 07](labs/07.ts) |
| [`combineLatestWith`](book/07.md#op-combinelatestwith) · [声明](RxJS-7.8.2-API清单.md#api-25) · [操作符学习问答](RxJS%20操作符学习问答.md#op-combinelatestwith) | [第 07 章](book/07.md) | [实验 07](labs/07.ts) |
| [`concat`](book/00.md#op-concat) · [声明](RxJS-7.8.2-API清单.md#api-28) · [操作符学习问答](RxJS%20操作符学习问答.md#op-concat) | [第 07 章](book/07.md) | [实验 07](labs/07.ts) |
| [`concatAll`](book/04.md#op-concatall) · [声明](RxJS-7.8.2-API清单.md#api-29) · [操作符学习问答](RxJS%20操作符学习问答.md#op-concatall) | [第 06 章](book/06.md) | [实验 06](labs/06.ts) |
| [`concatMap`](book/06.md#op-concatmap) · [声明](RxJS-7.8.2-API清单.md#api-30) · [操作符学习问答](RxJS%20操作符学习问答.md#op-concatmap) | [第 06 章](book/06.md) | [实验 06](labs/06.ts) |
| [`concatMapTo`](RxJS-7.8.2-API清单.md#api-31) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`concatWith`](book/07.md#op-concatwith) · [声明](RxJS-7.8.2-API清单.md#api-32) · [操作符学习问答](RxJS%20操作符学习问答.md#op-concatwith) | [第 07 章](book/07.md) | [实验 07](labs/07.ts) |
| [`config`](book/11.md#op-config) · [声明](RxJS-7.8.2-API清单.md#api-33) | [第 11 章](book/11.md) | [实验 11](labs/11.ts) |
| [`connect`](book/08.md#op-connect) · [声明](RxJS-7.8.2-API清单.md#api-34) · [学习问答](RxJS%20学习问答.md#op-connect) | [第 08 章](book/08.md) | [实验 08](labs/08.ts) |
| [`connectable`](book/08.md#op-connectable) · [声明](RxJS-7.8.2-API清单.md#api-35) · [学习问答](RxJS%20学习问答.md#op-connectable) | [第 08 章](book/08.md) | [实验 08](labs/08.ts) |
| [`count`](book/04.md#op-count) · [声明](RxJS-7.8.2-API清单.md#api-40) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`debounce`](book/05.md#op-debounce) · [声明](RxJS-7.8.2-API清单.md#api-41) · [操作符学习问答](RxJS%20操作符学习问答.md#op-debounce) | [第 05 章](book/05.md) | [实验 05](labs/05.ts) |
| [`debounceTime`](book/05.md#op-debouncetime) · [声明](RxJS-7.8.2-API清单.md#api-42) · [操作符学习问答](RxJS%20操作符学习问答.md#op-debouncetime) | [第 05 章](book/05.md) | [实验 05](labs/05.ts) |
| [`defaultIfEmpty`](book/04.md#op-defaultifempty) · [声明](RxJS-7.8.2-API清单.md#api-43) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`defer`](book/02.md#op-defer) · [声明](RxJS-7.8.2-API清单.md#api-44) · [学习问答](RxJS%20学习问答.md#op-defer) | [第 02 章](book/02.md) | [实验 02](labs/02.ts) |
| [`delay`](book/05.md#op-delay) · [声明](RxJS-7.8.2-API清单.md#api-45) | [第 05 章](book/05.md) | [实验 05](labs/05.ts) |
| [`delayWhen`](book/05.md#op-delaywhen) · [声明](RxJS-7.8.2-API清单.md#api-46) | [第 05 章](book/05.md) | [实验 05](labs/05.ts) |
| [`dematerialize`](book/11.md#op-dematerialize) · [声明](RxJS-7.8.2-API清单.md#api-47) | [第 11 章](book/11.md) | [实验 11](labs/11.ts) |
| [`distinct`](book/03.md#op-distinct) · [声明](RxJS-7.8.2-API清单.md#api-48) · [操作符学习问答](RxJS%20操作符学习问答.md#op-distinct) | [第 03 章](book/03.md) | [实验 03](labs/03.ts) |
| [`distinctUntilChanged`](book/03.md#op-distinctuntilchanged) · [声明](RxJS-7.8.2-API清单.md#api-49) · [操作符学习问答](RxJS%20操作符学习问答.md#op-distinctuntilchanged) | [第 03 章](book/03.md) | [实验 03](labs/03.ts) |
| [`distinctUntilKeyChanged`](book/03.md#op-distinctuntilkeychanged) · [声明](RxJS-7.8.2-API清单.md#api-50) · [操作符学习问答](RxJS%20操作符学习问答.md#op-distinctuntilkeychanged) | [第 03 章](book/03.md) | [实验 03](labs/03.ts) |
| [`elementAt`](book/04.md#op-elementat) · [声明](RxJS-7.8.2-API清单.md#api-51) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`empty`](RxJS-7.8.2-API清单.md#api-52) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`endWith`](book/04.md#op-endwith) · [声明](RxJS-7.8.2-API清单.md#api-55) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`every`](book/04.md#op-every) · [声明](RxJS-7.8.2-API清单.md#api-58) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`exhaust`](RxJS-7.8.2-API清单.md#api-59) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`exhaustAll`](book/06.md#op-exhaustall) · [声明](RxJS-7.8.2-API清单.md#api-60) | [第 06 章](book/06.md) | [实验 06](labs/06.ts) |
| [`exhaustMap`](book/06.md#op-exhaustmap) · [声明](RxJS-7.8.2-API清单.md#api-61) · [学习问答](RxJS%20学习问答.md#op-exhaustmap) · [操作符学习问答](RxJS%20操作符学习问答.md#op-exhaustmap) | [第 06 章](book/06.md) | [实验 06](labs/06.ts) |
| [`expand`](book/06.md#op-expand) · [声明](RxJS-7.8.2-API清单.md#api-62) | [第 06 章](book/06.md) | [实验 06](labs/06.ts) |
| [`filter`](book/00.md#op-filter) · [声明](RxJS-7.8.2-API清单.md#api-65) · [操作符学习问答](RxJS%20操作符学习问答.md#op-filter) | [第 03 章](book/03.md) | [实验 03](labs/03.ts) |
| [`finalize`](book/01.md#op-finalize) · [声明](RxJS-7.8.2-API清单.md#api-66) | [第 01 章](book/01.md) | [实验 01](labs/01.ts) |
| [`find`](book/04.md#op-find) · [声明](RxJS-7.8.2-API清单.md#api-67) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`findIndex`](book/04.md#op-findindex) · [声明](RxJS-7.8.2-API清单.md#api-68) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`first`](book/04.md#op-first) · [声明](RxJS-7.8.2-API清单.md#api-69) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`firstValueFrom`](book/01.md#op-firstvaluefrom) · [声明](RxJS-7.8.2-API清单.md#api-70) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`flatMap`](RxJS-7.8.2-API清单.md#api-71) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`forkJoin`](book/07.md#op-forkjoin) · [声明](RxJS-7.8.2-API清单.md#api-72) | [第 07 章](book/07.md) | [实验 07](labs/07.ts) |
| [`from`](book/00.md#op-from) · [声明](RxJS-7.8.2-API清单.md#api-73) | [第 02 章](book/02.md) | [实验 02](labs/02.ts) |
| [`fromEvent`](book/00.md#op-fromevent) · [声明](RxJS-7.8.2-API清单.md#api-74) · [操作符学习问答](RxJS%20操作符学习问答.md#op-fromevent) | [第 02 章](book/02.md) | [实验 02](labs/02.ts) |
| [`fromEventPattern`](book/02.md#op-fromeventpattern) · [声明](RxJS-7.8.2-API清单.md#api-75) | [第 02 章](book/02.md) | [实验 02](labs/02.ts) |
| [`generate`](book/02.md#op-generate) · [声明](RxJS-7.8.2-API清单.md#api-76) | [第 02 章](book/02.md) | [实验 02](labs/02.ts) |
| [`groupBy`](book/09.md#op-groupby) · [声明](RxJS-7.8.2-API清单.md#api-78) | [第 09 章](book/09.md) | [实验 09](labs/09.ts) |
| [`identity`](book/03.md#op-identity) · [声明](RxJS-7.8.2-API清单.md#api-82) | [第 03 章](book/03.md) | [实验 03](labs/03.ts) |
| [`ignoreElements`](book/05.md#op-ignoreelements) · [声明](RxJS-7.8.2-API清单.md#api-83) | [第 11 章](book/11.md) | [实验 11](labs/11.ts) |
| [`iif`](book/02.md#op-iif) · [声明](RxJS-7.8.2-API清单.md#api-84) | [第 02 章](book/02.md) | [实验 02](labs/02.ts) |
| [`interval`](book/05.md#op-interval) · [声明](RxJS-7.8.2-API清单.md#api-86) | [第 05 章](book/05.md) | [实验 05](labs/05.ts) |
| [`isEmpty`](book/04.md#op-isempty) · [声明](RxJS-7.8.2-API清单.md#api-87) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`isObservable`](book/02.md#op-isobservable) · [声明](RxJS-7.8.2-API清单.md#api-88) | [第 02 章](book/02.md) | [实验 02](labs/02.ts) |
| [`last`](book/04.md#op-last) · [声明](RxJS-7.8.2-API清单.md#api-89) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`lastValueFrom`](book/01.md#op-lastvaluefrom) · [声明](RxJS-7.8.2-API清单.md#api-90) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`map`](book/03.md#op-map) · [声明](RxJS-7.8.2-API清单.md#api-91) · [操作符学习问答](RxJS%20操作符学习问答.md#op-map) | [第 03 章](book/03.md) | [实验 03](labs/03.ts) |
| [`mapTo`](RxJS-7.8.2-API清单.md#api-92) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`materialize`](book/11.md#op-materialize) · [声明](RxJS-7.8.2-API清单.md#api-93) | [第 11 章](book/11.md) | [实验 11](labs/11.ts) |
| [`max`](book/04.md#op-max) · [声明](RxJS-7.8.2-API清单.md#api-94) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`merge`](book/07.md#op-merge) · [声明](RxJS-7.8.2-API清单.md#api-95) | [第 07 章](book/07.md) | [实验 07](labs/07.ts) |
| [`mergeAll`](book/06.md#op-mergeall) · [声明](RxJS-7.8.2-API清单.md#api-96) | [第 06 章](book/06.md) | [实验 06](labs/06.ts) |
| [`mergeMap`](book/06.md#op-mergemap) · [声明](RxJS-7.8.2-API清单.md#api-97) · [操作符学习问答](RxJS%20操作符学习问答.md#op-mergemap) | [第 06 章](book/06.md) | [实验 06](labs/06.ts) |
| [`mergeMapTo`](RxJS-7.8.2-API清单.md#api-98) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`mergeScan`](book/06.md#op-mergescan) · [声明](RxJS-7.8.2-API清单.md#api-99) | [第 06 章](book/06.md) | [实验 06](labs/06.ts) |
| [`mergeWith`](book/07.md#op-mergewith) · [声明](RxJS-7.8.2-API清单.md#api-100) | [第 07 章](book/07.md) | [实验 07](labs/07.ts) |
| [`min`](book/04.md#op-min) · [声明](RxJS-7.8.2-API清单.md#api-101) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`multicast`](RxJS-7.8.2-API清单.md#api-103) · [学习问答](RxJS%20学习问答.md#op-multicast) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`never`](RxJS-7.8.2-API清单.md#api-104) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`noop`](book/03.md#op-noop) · [声明](RxJS-7.8.2-API清单.md#api-108) | [第 03 章](book/03.md) | [实验 03](labs/03.ts) |
| [`observable`](RxJS-7.8.2-API清单.md#api-113) | [第 02 章](book/02.md) | [实验 02](labs/02.ts) |
| [`observeOn`](book/02.md#op-observeon) · [声明](RxJS-7.8.2-API清单.md#api-123) | [第 12 章](book/12.md) | [实验 12](labs/12.ts) |
| [`of`](book/01.md#op-of) · [声明](RxJS-7.8.2-API清单.md#api-125) | [第 02 章](book/02.md) | [实验 02](labs/02.ts) |
| [`onErrorResumeNext`](RxJS-7.8.2-API清单.md#api-126) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`onErrorResumeNextWith`](book/11.md#op-onerrorresumenextwith) · [声明](RxJS-7.8.2-API清单.md#api-127) | [第 11 章](book/11.md) | [实验 11](labs/11.ts) |
| [`pairs`](book/13.md#op-pairs) · [声明](RxJS-7.8.2-API清单.md#api-130) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`pairwise`](book/03.md#op-pairwise) · [声明](RxJS-7.8.2-API清单.md#api-131) | [第 03 章](book/03.md) | [实验 03](labs/03.ts) |
| [`partition`](book/03.md#op-partition) · [声明](RxJS-7.8.2-API清单.md#api-133) | [第 03 章](book/03.md) | [实验 03](labs/03.ts) |
| [`pipe`](book/03.md#op-pipe) · [声明](RxJS-7.8.2-API清单.md#api-134) | [第 03 章](book/03.md) | [实验 03](labs/03.ts) |
| [`pluck`](book/13.md#op-pluck) · [声明](RxJS-7.8.2-API清单.md#api-135) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`publish`](RxJS-7.8.2-API清单.md#api-136) · [学习问答](RxJS%20学习问答.md#op-publish) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`publishBehavior`](RxJS-7.8.2-API清单.md#api-137) · [学习问答](RxJS%20学习问答.md#op-publishbehavior) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`publishLast`](RxJS-7.8.2-API清单.md#api-138) · [学习问答](RxJS%20学习问答.md#op-publishlast) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`publishReplay`](book/13.md#op-publishreplay) · [声明](RxJS-7.8.2-API清单.md#api-139) · [学习问答](RxJS%20学习问答.md#op-publishreplay) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`queue`](RxJS-7.8.2-API清单.md#api-140) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`queueScheduler`](book/02.md#op-queuescheduler) · [声明](RxJS-7.8.2-API清单.md#api-141) | [第 12 章](book/12.md) | [实验 12](labs/12.ts) |
| [`race`](book/07.md#op-race) · [声明](RxJS-7.8.2-API清单.md#api-142) | [第 07 章](book/07.md) | [实验 07](labs/07.ts) |
| [`raceWith`](book/07.md#op-racewith) · [声明](RxJS-7.8.2-API清单.md#api-143) | [第 07 章](book/07.md) | [实验 07](labs/07.ts) |
| [`range`](book/02.md#op-range) · [声明](RxJS-7.8.2-API清单.md#api-144) | [第 02 章](book/02.md) | [实验 02](labs/02.ts) |
| [`reduce`](book/04.md#op-reduce) · [声明](RxJS-7.8.2-API清单.md#api-146) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`refCount`](book/13.md#op-refcount) · [声明](RxJS-7.8.2-API清单.md#api-147) · [学习问答](RxJS%20学习问答.md#op-refcount) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`repeat`](book/11.md#op-repeat) · [声明](RxJS-7.8.2-API清单.md#api-148) | [第 11 章](book/11.md) | [实验 11](labs/11.ts) |
| [`repeatWhen`](book/13.md#op-repeatwhen) · [声明](RxJS-7.8.2-API清单.md#api-150) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`retry`](book/11.md#op-retry) · [声明](RxJS-7.8.2-API清单.md#api-152) | [第 11 章](book/11.md) | [实验 11](labs/11.ts) |
| [`retryWhen`](book/13.md#op-retrywhen) · [声明](RxJS-7.8.2-API清单.md#api-154) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`sample`](book/05.md#op-sample) · [声明](RxJS-7.8.2-API清单.md#api-155) | [第 05 章](book/05.md) | [实验 05](labs/05.ts) |
| [`sampleTime`](book/05.md#op-sampletime) · [声明](RxJS-7.8.2-API清单.md#api-156) | [第 05 章](book/05.md) | [实验 05](labs/05.ts) |
| [`scan`](book/04.md#op-scan) · [声明](RxJS-7.8.2-API清单.md#api-157) · [学习问答](RxJS%20学习问答.md#op-scan) · [操作符学习问答](RxJS%20操作符学习问答.md#op-scan) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`scheduled`](book/02.md#op-scheduled) · [声明](RxJS-7.8.2-API清单.md#api-158) | [第 12 章](book/12.md) | [实验 12](labs/12.ts) |
| [`sequenceEqual`](book/07.md#op-sequenceequal) · [声明](RxJS-7.8.2-API清单.md#api-162) | [第 07 章](book/07.md) | [实验 07](labs/07.ts) |
| [`share`](book/08.md#op-share) · [声明](RxJS-7.8.2-API清单.md#api-164) · [学习问答](RxJS%20学习问答.md#op-share) · [操作符学习问答](RxJS%20操作符学习问答.md#op-share) | [第 08 章](book/08.md) | [实验 08](labs/08.ts) |
| [`shareReplay`](book/08.md#op-sharereplay) · [声明](RxJS-7.8.2-API清单.md#api-166) · [学习问答](RxJS%20学习问答.md#op-sharereplay) · [操作符学习问答](RxJS%20操作符学习问答.md#op-sharereplay) | [第 08 章](book/08.md) | [实验 08](labs/08.ts) |
| [`single`](book/04.md#op-single) · [声明](RxJS-7.8.2-API清单.md#api-168) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`skip`](book/04.md#op-skip) · [声明](RxJS-7.8.2-API清单.md#api-169) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`skipLast`](book/04.md#op-skiplast) · [声明](RxJS-7.8.2-API清单.md#api-170) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`skipUntil`](book/04.md#op-skipuntil) · [声明](RxJS-7.8.2-API清单.md#api-171) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`skipWhile`](book/04.md#op-skipwhile) · [声明](RxJS-7.8.2-API清单.md#api-172) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`startWith`](book/04.md#op-startwith) · [声明](RxJS-7.8.2-API清单.md#api-173) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`subscribeOn`](book/02.md#op-subscribeon) · [声明](RxJS-7.8.2-API清单.md#api-178) | [第 12 章](book/12.md) | [实验 12](labs/12.ts) |
| [`switchAll`](book/06.md#op-switchall) · [声明](RxJS-7.8.2-API清单.md#api-182) | [第 06 章](book/06.md) | [实验 06](labs/06.ts) |
| [`switchMap`](book/06.md#op-switchmap) · [声明](RxJS-7.8.2-API清单.md#api-183) · [操作符学习问答](RxJS%20操作符学习问答.md#op-switchmap) | [第 06 章](book/06.md) | [实验 06](labs/06.ts) |
| [`switchMapTo`](RxJS-7.8.2-API清单.md#api-184) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`switchScan`](book/06.md#op-switchscan) · [声明](RxJS-7.8.2-API清单.md#api-185) | [第 06 章](book/06.md) | [实验 06](labs/06.ts) |
| [`take`](book/00.md#op-take) · [声明](RxJS-7.8.2-API清单.md#api-187) · [操作符学习问答](RxJS%20操作符学习问答.md#op-take) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`takeLast`](book/04.md#op-takelast) · [声明](RxJS-7.8.2-API清单.md#api-188) · [操作符学习问答](RxJS%20操作符学习问答.md#op-takelast) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`takeUntil`](book/04.md#op-takeuntil) · [声明](RxJS-7.8.2-API清单.md#api-189) · [学习问答](RxJS%20学习问答.md#op-takeuntil) · [操作符学习问答](RxJS%20操作符学习问答.md#op-takeuntil) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`takeWhile`](book/04.md#op-takewhile) · [声明](RxJS-7.8.2-API清单.md#api-190) · [操作符学习问答](RxJS%20操作符学习问答.md#op-takewhile) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`tap`](book/03.md#op-tap) · [声明](RxJS-7.8.2-API清单.md#api-191) | [第 03 章](book/03.md) | [实验 03](labs/03.ts) |
| [`throttle`](book/05.md#op-throttle) · [声明](RxJS-7.8.2-API清单.md#api-194) | [第 05 章](book/05.md) | [实验 05](labs/05.ts) |
| [`throttleTime`](book/05.md#op-throttletime) · [声明](RxJS-7.8.2-API清单.md#api-196) | [第 05 章](book/05.md) | [实验 05](labs/05.ts) |
| [`throwError`](book/02.md#op-throwerror) · [声明](RxJS-7.8.2-API清单.md#api-197) | [第 02 章](book/02.md) | [实验 02](labs/02.ts) |
| [`throwIfEmpty`](book/04.md#op-throwifempty) · [声明](RxJS-7.8.2-API清单.md#api-198) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`timeInterval`](book/05.md#op-timeinterval) · [声明](RxJS-7.8.2-API清单.md#api-199) | [第 05 章](book/05.md) | [实验 05](labs/05.ts) |
| [`timeout`](book/11.md#op-timeout) · [声明](RxJS-7.8.2-API清单.md#api-201) | [第 11 章](book/11.md) | [实验 11](labs/11.ts) |
| [`timeoutWith`](book/13.md#op-timeoutwith) · [声明](RxJS-7.8.2-API清单.md#api-205) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`timer`](book/05.md#op-timer) · [声明](RxJS-7.8.2-API清单.md#api-206) | [第 05 章](book/05.md) | [实验 05](labs/05.ts) |
| [`timestamp`](book/05.md#op-timestamp) · [声明](RxJS-7.8.2-API清单.md#api-207) | [第 05 章](book/05.md) | [实验 05](labs/05.ts) |
| [`toArray`](book/04.md#op-toarray) · [声明](RxJS-7.8.2-API清单.md#api-210) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`using`](book/01.md#op-using) · [声明](RxJS-7.8.2-API清单.md#api-215) | [第 01 章](book/01.md) | [实验 01](labs/01.ts) |
| [`window`](book/09.md#op-window) · [声明](RxJS-7.8.2-API清单.md#api-220) | [第 09 章](book/09.md) | [实验 09](labs/09.ts) |
| [`windowCount`](book/09.md#op-windowcount) · [声明](RxJS-7.8.2-API清单.md#api-221) | [第 09 章](book/09.md) | [实验 09](labs/09.ts) |
| [`windowTime`](book/09.md#op-windowtime) · [声明](RxJS-7.8.2-API清单.md#api-222) | [第 09 章](book/09.md) | [实验 09](labs/09.ts) |
| [`windowToggle`](book/09.md#op-windowtoggle) · [声明](RxJS-7.8.2-API清单.md#api-223) | [第 09 章](book/09.md) | [实验 09](labs/09.ts) |
| [`windowWhen`](book/09.md#op-windowwhen) · [声明](RxJS-7.8.2-API清单.md#api-224) | [第 09 章](book/09.md) | [实验 09](labs/09.ts) |
| [`withLatestFrom`](book/07.md#op-withlatestfrom) · [声明](RxJS-7.8.2-API清单.md#api-225) · [学习问答](RxJS%20学习问答.md#op-withlatestfrom) · [操作符学习问答](RxJS%20操作符学习问答.md#op-withlatestfrom) | [第 07 章](book/07.md) | [实验 07](labs/07.ts) |
| [`zip`](book/07.md#op-zip) · [声明](RxJS-7.8.2-API清单.md#api-226) | [第 07 章](book/07.md) | [实验 07](labs/07.ts) |
| [`zipAll`](book/07.md#op-zipall) · [声明](RxJS-7.8.2-API清单.md#api-227) | [第 07 章](book/07.md) | [实验 07](labs/07.ts) |
| [`zipWith`](book/07.md#op-zipwith) · [声明](RxJS-7.8.2-API清单.md#api-228) | [第 07 章](book/07.md) | [实验 07](labs/07.ts) |

## rxjs/ajax（7）

| 导出名与声明 | 主讲 | 对照实验 |
|---|---|---|
| [`AjaxConfig`](RxJS-7.8.2-API清单.md#api-230) | [第 10 章](book/10.md) | [实验 10](labs/10.ts) |
| [`AjaxDirection`](RxJS-7.8.2-API清单.md#api-231) | [第 10 章](book/10.md) | [实验 10](labs/10.ts) |
| [`AjaxError`](book/10.md#op-ajaxerror) · [声明](RxJS-7.8.2-API清单.md#api-232) | [第 10 章](book/10.md) | [实验 10](labs/10.ts) |
| [`AjaxRequest`](RxJS-7.8.2-API清单.md#api-233) | [第 10 章](book/10.md) | [实验 10](labs/10.ts) |
| [`AjaxResponse`](RxJS-7.8.2-API清单.md#api-234) | [第 10 章](book/10.md) | [实验 10](labs/10.ts) |
| [`AjaxTimeoutError`](book/10.md#op-ajaxtimeouterror) · [声明](RxJS-7.8.2-API清单.md#api-235) | [第 10 章](book/10.md) | [实验 10](labs/10.ts) |
| [`ajax`](book/10.md#op-ajax) · [声明](RxJS-7.8.2-API清单.md#api-229) | [第 10 章](book/10.md) | [实验 10](labs/10.ts) |

## rxjs/fetch（1）

| 导出名与声明 | 主讲 | 对照实验 |
|---|---|---|
| [`fromFetch`](book/10.md#op-fromfetch) · [声明](RxJS-7.8.2-API清单.md#api-236) | [第 10 章](book/10.md) | [实验 10](labs/10.ts) |

## rxjs/operators（124）

| 导出名与声明 | 主讲 | 对照实验 |
|---|---|---|
| [`BasicGroupByOptions`](RxJS-7.8.2-API清单.md#api-12) | [第 09 章](book/09.md) | [实验 09](labs/09.ts) |
| [`ConnectConfig`](RxJS-7.8.2-API清单.md#api-38) | [第 08 章](book/08.md) | [实验 08](labs/08.ts) |
| [`GroupByOptionsWithElement`](RxJS-7.8.2-API清单.md#api-79) | [第 09 章](book/09.md) | [实验 09](labs/09.ts) |
| [`RepeatConfig`](RxJS-7.8.2-API清单.md#api-149) | [第 11 章](book/11.md) | [实验 11](labs/11.ts) |
| [`RetryConfig`](RxJS-7.8.2-API清单.md#api-153) | [第 11 章](book/11.md) | [实验 11](labs/11.ts) |
| [`ShareConfig`](RxJS-7.8.2-API清单.md#api-165) | [第 08 章](book/08.md) | [实验 08](labs/08.ts) |
| [`ShareReplayConfig`](RxJS-7.8.2-API清单.md#api-167) | [第 08 章](book/08.md) | [实验 08](labs/08.ts) |
| [`TapObserver`](RxJS-7.8.2-API清单.md#api-192) | [第 03 章](book/03.md) | [实验 03](labs/03.ts) |
| [`ThrottleConfig`](RxJS-7.8.2-API清单.md#api-195) | [第 05 章](book/05.md) | [实验 05](labs/05.ts) |
| [`TimeoutConfig`](RxJS-7.8.2-API清单.md#api-202) | [第 11 章](book/11.md) | [实验 11](labs/11.ts) |
| [`TimeoutInfo`](RxJS-7.8.2-API清单.md#api-204) | [第 11 章](book/11.md) | [实验 11](labs/11.ts) |
| [`audit`](book/05.md#op-audit) · [声明](RxJS-7.8.2-API清单.md#api-10) | [第 05 章](book/05.md) | [实验 05](labs/05.ts) |
| [`auditTime`](book/05.md#op-audittime) · [声明](RxJS-7.8.2-API清单.md#api-11) | [第 05 章](book/05.md) | [实验 05](labs/05.ts) |
| [`buffer`](book/09.md#op-buffer) · [声明](RxJS-7.8.2-API清单.md#api-16) · [操作符学习问答](RxJS%20操作符学习问答.md#op-buffer) | [第 09 章](book/09.md) | [实验 09](labs/09.ts) |
| [`bufferCount`](book/09.md#op-buffercount) · [声明](RxJS-7.8.2-API清单.md#api-17) · [操作符学习问答](RxJS%20操作符学习问答.md#op-buffercount) | [第 09 章](book/09.md) | [实验 09](labs/09.ts) |
| [`bufferTime`](book/09.md#op-buffertime) · [声明](RxJS-7.8.2-API清单.md#api-18) · [操作符学习问答](RxJS%20操作符学习问答.md#op-buffertime) | [第 09 章](book/09.md) | [实验 09](labs/09.ts) |
| [`bufferToggle`](book/09.md#op-buffertoggle) · [声明](RxJS-7.8.2-API清单.md#api-19) | [第 09 章](book/09.md) | [实验 09](labs/09.ts) |
| [`bufferWhen`](book/09.md#op-bufferwhen) · [声明](RxJS-7.8.2-API清单.md#api-20) | [第 09 章](book/09.md) | [实验 09](labs/09.ts) |
| [`catchError`](book/11.md#op-catcherror) · [声明](RxJS-7.8.2-API清单.md#api-21) · [操作符学习问答](RxJS%20操作符学习问答.md#op-catcherror) | [第 11 章](book/11.md) | [实验 11](labs/11.ts) |
| [`combineAll`](RxJS-7.8.2-API清单.md#api-22) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`combineLatest`](RxJS-7.8.2-API清单.md#api-237) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`combineLatestAll`](book/07.md#op-combinelatestall) · [声明](RxJS-7.8.2-API清单.md#api-24) · [操作符学习问答](RxJS%20操作符学习问答.md#op-combinelatestall) | [第 07 章](book/07.md) | [实验 07](labs/07.ts) |
| [`combineLatestWith`](book/07.md#op-combinelatestwith) · [声明](RxJS-7.8.2-API清单.md#api-25) · [操作符学习问答](RxJS%20操作符学习问答.md#op-combinelatestwith) | [第 07 章](book/07.md) | [实验 07](labs/07.ts) |
| [`concat`](RxJS-7.8.2-API清单.md#api-238) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`concatAll`](book/04.md#op-concatall) · [声明](RxJS-7.8.2-API清单.md#api-29) · [操作符学习问答](RxJS%20操作符学习问答.md#op-concatall) | [第 06 章](book/06.md) | [实验 06](labs/06.ts) |
| [`concatMap`](book/06.md#op-concatmap) · [声明](RxJS-7.8.2-API清单.md#api-30) · [操作符学习问答](RxJS%20操作符学习问答.md#op-concatmap) | [第 06 章](book/06.md) | [实验 06](labs/06.ts) |
| [`concatMapTo`](RxJS-7.8.2-API清单.md#api-31) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`concatWith`](book/07.md#op-concatwith) · [声明](RxJS-7.8.2-API清单.md#api-32) · [操作符学习问答](RxJS%20操作符学习问答.md#op-concatwith) | [第 07 章](book/07.md) | [实验 07](labs/07.ts) |
| [`connect`](book/08.md#op-connect) · [声明](RxJS-7.8.2-API清单.md#api-34) · [学习问答](RxJS%20学习问答.md#op-connect) | [第 08 章](book/08.md) | [实验 08](labs/08.ts) |
| [`count`](book/04.md#op-count) · [声明](RxJS-7.8.2-API清单.md#api-40) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`debounce`](book/05.md#op-debounce) · [声明](RxJS-7.8.2-API清单.md#api-41) · [操作符学习问答](RxJS%20操作符学习问答.md#op-debounce) | [第 05 章](book/05.md) | [实验 05](labs/05.ts) |
| [`debounceTime`](book/05.md#op-debouncetime) · [声明](RxJS-7.8.2-API清单.md#api-42) · [操作符学习问答](RxJS%20操作符学习问答.md#op-debouncetime) | [第 05 章](book/05.md) | [实验 05](labs/05.ts) |
| [`defaultIfEmpty`](book/04.md#op-defaultifempty) · [声明](RxJS-7.8.2-API清单.md#api-43) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`delay`](book/05.md#op-delay) · [声明](RxJS-7.8.2-API清单.md#api-45) | [第 05 章](book/05.md) | [实验 05](labs/05.ts) |
| [`delayWhen`](book/05.md#op-delaywhen) · [声明](RxJS-7.8.2-API清单.md#api-46) | [第 05 章](book/05.md) | [实验 05](labs/05.ts) |
| [`dematerialize`](book/11.md#op-dematerialize) · [声明](RxJS-7.8.2-API清单.md#api-47) | [第 11 章](book/11.md) | [实验 11](labs/11.ts) |
| [`distinct`](book/03.md#op-distinct) · [声明](RxJS-7.8.2-API清单.md#api-48) · [操作符学习问答](RxJS%20操作符学习问答.md#op-distinct) | [第 03 章](book/03.md) | [实验 03](labs/03.ts) |
| [`distinctUntilChanged`](book/03.md#op-distinctuntilchanged) · [声明](RxJS-7.8.2-API清单.md#api-49) · [操作符学习问答](RxJS%20操作符学习问答.md#op-distinctuntilchanged) | [第 03 章](book/03.md) | [实验 03](labs/03.ts) |
| [`distinctUntilKeyChanged`](book/03.md#op-distinctuntilkeychanged) · [声明](RxJS-7.8.2-API清单.md#api-50) · [操作符学习问答](RxJS%20操作符学习问答.md#op-distinctuntilkeychanged) | [第 03 章](book/03.md) | [实验 03](labs/03.ts) |
| [`elementAt`](book/04.md#op-elementat) · [声明](RxJS-7.8.2-API清单.md#api-51) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`endWith`](book/04.md#op-endwith) · [声明](RxJS-7.8.2-API清单.md#api-55) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`every`](book/04.md#op-every) · [声明](RxJS-7.8.2-API清单.md#api-58) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`exhaust`](RxJS-7.8.2-API清单.md#api-59) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`exhaustAll`](book/06.md#op-exhaustall) · [声明](RxJS-7.8.2-API清单.md#api-60) | [第 06 章](book/06.md) | [实验 06](labs/06.ts) |
| [`exhaustMap`](book/06.md#op-exhaustmap) · [声明](RxJS-7.8.2-API清单.md#api-61) · [学习问答](RxJS%20学习问答.md#op-exhaustmap) · [操作符学习问答](RxJS%20操作符学习问答.md#op-exhaustmap) | [第 06 章](book/06.md) | [实验 06](labs/06.ts) |
| [`expand`](book/06.md#op-expand) · [声明](RxJS-7.8.2-API清单.md#api-62) | [第 06 章](book/06.md) | [实验 06](labs/06.ts) |
| [`filter`](book/00.md#op-filter) · [声明](RxJS-7.8.2-API清单.md#api-65) · [操作符学习问答](RxJS%20操作符学习问答.md#op-filter) | [第 03 章](book/03.md) | [实验 03](labs/03.ts) |
| [`finalize`](book/01.md#op-finalize) · [声明](RxJS-7.8.2-API清单.md#api-66) | [第 01 章](book/01.md) | [实验 01](labs/01.ts) |
| [`find`](book/04.md#op-find) · [声明](RxJS-7.8.2-API清单.md#api-67) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`findIndex`](book/04.md#op-findindex) · [声明](RxJS-7.8.2-API清单.md#api-68) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`first`](book/04.md#op-first) · [声明](RxJS-7.8.2-API清单.md#api-69) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`flatMap`](RxJS-7.8.2-API清单.md#api-71) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`groupBy`](book/09.md#op-groupby) · [声明](RxJS-7.8.2-API清单.md#api-78) | [第 09 章](book/09.md) | [实验 09](labs/09.ts) |
| [`ignoreElements`](book/05.md#op-ignoreelements) · [声明](RxJS-7.8.2-API清单.md#api-83) | [第 11 章](book/11.md) | [实验 11](labs/11.ts) |
| [`isEmpty`](book/04.md#op-isempty) · [声明](RxJS-7.8.2-API清单.md#api-87) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`last`](book/04.md#op-last) · [声明](RxJS-7.8.2-API清单.md#api-89) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`map`](book/03.md#op-map) · [声明](RxJS-7.8.2-API清单.md#api-91) · [操作符学习问答](RxJS%20操作符学习问答.md#op-map) | [第 03 章](book/03.md) | [实验 03](labs/03.ts) |
| [`mapTo`](RxJS-7.8.2-API清单.md#api-92) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`materialize`](book/11.md#op-materialize) · [声明](RxJS-7.8.2-API清单.md#api-93) | [第 11 章](book/11.md) | [实验 11](labs/11.ts) |
| [`max`](book/04.md#op-max) · [声明](RxJS-7.8.2-API清单.md#api-94) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`merge`](RxJS-7.8.2-API清单.md#api-239) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`mergeAll`](book/06.md#op-mergeall) · [声明](RxJS-7.8.2-API清单.md#api-96) | [第 06 章](book/06.md) | [实验 06](labs/06.ts) |
| [`mergeMap`](book/06.md#op-mergemap) · [声明](RxJS-7.8.2-API清单.md#api-97) · [操作符学习问答](RxJS%20操作符学习问答.md#op-mergemap) | [第 06 章](book/06.md) | [实验 06](labs/06.ts) |
| [`mergeMapTo`](RxJS-7.8.2-API清单.md#api-98) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`mergeScan`](book/06.md#op-mergescan) · [声明](RxJS-7.8.2-API清单.md#api-99) | [第 06 章](book/06.md) | [实验 06](labs/06.ts) |
| [`mergeWith`](book/07.md#op-mergewith) · [声明](RxJS-7.8.2-API清单.md#api-100) | [第 07 章](book/07.md) | [实验 07](labs/07.ts) |
| [`min`](book/04.md#op-min) · [声明](RxJS-7.8.2-API清单.md#api-101) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`multicast`](RxJS-7.8.2-API清单.md#api-103) · [学习问答](RxJS%20学习问答.md#op-multicast) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`observeOn`](book/02.md#op-observeon) · [声明](RxJS-7.8.2-API清单.md#api-123) | [第 12 章](book/12.md) | [实验 12](labs/12.ts) |
| [`onErrorResumeNext`](RxJS-7.8.2-API清单.md#api-240) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`pairwise`](book/03.md#op-pairwise) · [声明](RxJS-7.8.2-API清单.md#api-131) | [第 03 章](book/03.md) | [实验 03](labs/03.ts) |
| [`partition`](RxJS-7.8.2-API清单.md#api-241) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`pluck`](book/13.md#op-pluck) · [声明](RxJS-7.8.2-API清单.md#api-135) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`publish`](RxJS-7.8.2-API清单.md#api-136) · [学习问答](RxJS%20学习问答.md#op-publish) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`publishBehavior`](RxJS-7.8.2-API清单.md#api-137) · [学习问答](RxJS%20学习问答.md#op-publishbehavior) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`publishLast`](RxJS-7.8.2-API清单.md#api-138) · [学习问答](RxJS%20学习问答.md#op-publishlast) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`publishReplay`](book/13.md#op-publishreplay) · [声明](RxJS-7.8.2-API清单.md#api-139) · [学习问答](RxJS%20学习问答.md#op-publishreplay) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`race`](RxJS-7.8.2-API清单.md#api-242) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`raceWith`](book/07.md#op-racewith) · [声明](RxJS-7.8.2-API清单.md#api-143) | [第 07 章](book/07.md) | [实验 07](labs/07.ts) |
| [`reduce`](book/04.md#op-reduce) · [声明](RxJS-7.8.2-API清单.md#api-146) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`refCount`](book/13.md#op-refcount) · [声明](RxJS-7.8.2-API清单.md#api-147) · [学习问答](RxJS%20学习问答.md#op-refcount) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`repeat`](book/11.md#op-repeat) · [声明](RxJS-7.8.2-API清单.md#api-148) | [第 11 章](book/11.md) | [实验 11](labs/11.ts) |
| [`repeatWhen`](book/13.md#op-repeatwhen) · [声明](RxJS-7.8.2-API清单.md#api-150) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`retry`](book/11.md#op-retry) · [声明](RxJS-7.8.2-API清单.md#api-152) | [第 11 章](book/11.md) | [实验 11](labs/11.ts) |
| [`retryWhen`](book/13.md#op-retrywhen) · [声明](RxJS-7.8.2-API清单.md#api-154) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`sample`](book/05.md#op-sample) · [声明](RxJS-7.8.2-API清单.md#api-155) | [第 05 章](book/05.md) | [实验 05](labs/05.ts) |
| [`sampleTime`](book/05.md#op-sampletime) · [声明](RxJS-7.8.2-API清单.md#api-156) | [第 05 章](book/05.md) | [实验 05](labs/05.ts) |
| [`scan`](book/04.md#op-scan) · [声明](RxJS-7.8.2-API清单.md#api-157) · [学习问答](RxJS%20学习问答.md#op-scan) · [操作符学习问答](RxJS%20操作符学习问答.md#op-scan) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`sequenceEqual`](book/07.md#op-sequenceequal) · [声明](RxJS-7.8.2-API清单.md#api-162) | [第 07 章](book/07.md) | [实验 07](labs/07.ts) |
| [`share`](book/08.md#op-share) · [声明](RxJS-7.8.2-API清单.md#api-164) · [学习问答](RxJS%20学习问答.md#op-share) · [操作符学习问答](RxJS%20操作符学习问答.md#op-share) | [第 08 章](book/08.md) | [实验 08](labs/08.ts) |
| [`shareReplay`](book/08.md#op-sharereplay) · [声明](RxJS-7.8.2-API清单.md#api-166) · [学习问答](RxJS%20学习问答.md#op-sharereplay) · [操作符学习问答](RxJS%20操作符学习问答.md#op-sharereplay) | [第 08 章](book/08.md) | [实验 08](labs/08.ts) |
| [`single`](book/04.md#op-single) · [声明](RxJS-7.8.2-API清单.md#api-168) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`skip`](book/04.md#op-skip) · [声明](RxJS-7.8.2-API清单.md#api-169) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`skipLast`](book/04.md#op-skiplast) · [声明](RxJS-7.8.2-API清单.md#api-170) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`skipUntil`](book/04.md#op-skipuntil) · [声明](RxJS-7.8.2-API清单.md#api-171) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`skipWhile`](book/04.md#op-skipwhile) · [声明](RxJS-7.8.2-API清单.md#api-172) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`startWith`](book/04.md#op-startwith) · [声明](RxJS-7.8.2-API清单.md#api-173) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`subscribeOn`](book/02.md#op-subscribeon) · [声明](RxJS-7.8.2-API清单.md#api-178) | [第 12 章](book/12.md) | [实验 12](labs/12.ts) |
| [`switchAll`](book/06.md#op-switchall) · [声明](RxJS-7.8.2-API清单.md#api-182) | [第 06 章](book/06.md) | [实验 06](labs/06.ts) |
| [`switchMap`](book/06.md#op-switchmap) · [声明](RxJS-7.8.2-API清单.md#api-183) · [操作符学习问答](RxJS%20操作符学习问答.md#op-switchmap) | [第 06 章](book/06.md) | [实验 06](labs/06.ts) |
| [`switchMapTo`](RxJS-7.8.2-API清单.md#api-184) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`switchScan`](book/06.md#op-switchscan) · [声明](RxJS-7.8.2-API清单.md#api-185) | [第 06 章](book/06.md) | [实验 06](labs/06.ts) |
| [`take`](book/00.md#op-take) · [声明](RxJS-7.8.2-API清单.md#api-187) · [操作符学习问答](RxJS%20操作符学习问答.md#op-take) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`takeLast`](book/04.md#op-takelast) · [声明](RxJS-7.8.2-API清单.md#api-188) · [操作符学习问答](RxJS%20操作符学习问答.md#op-takelast) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`takeUntil`](book/04.md#op-takeuntil) · [声明](RxJS-7.8.2-API清单.md#api-189) · [学习问答](RxJS%20学习问答.md#op-takeuntil) · [操作符学习问答](RxJS%20操作符学习问答.md#op-takeuntil) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`takeWhile`](book/04.md#op-takewhile) · [声明](RxJS-7.8.2-API清单.md#api-190) · [操作符学习问答](RxJS%20操作符学习问答.md#op-takewhile) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`tap`](book/03.md#op-tap) · [声明](RxJS-7.8.2-API清单.md#api-191) | [第 03 章](book/03.md) | [实验 03](labs/03.ts) |
| [`throttle`](book/05.md#op-throttle) · [声明](RxJS-7.8.2-API清单.md#api-194) | [第 05 章](book/05.md) | [实验 05](labs/05.ts) |
| [`throttleTime`](book/05.md#op-throttletime) · [声明](RxJS-7.8.2-API清单.md#api-196) | [第 05 章](book/05.md) | [实验 05](labs/05.ts) |
| [`throwIfEmpty`](book/04.md#op-throwifempty) · [声明](RxJS-7.8.2-API清单.md#api-198) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`timeInterval`](book/05.md#op-timeinterval) · [声明](RxJS-7.8.2-API清单.md#api-199) | [第 05 章](book/05.md) | [实验 05](labs/05.ts) |
| [`timeout`](book/11.md#op-timeout) · [声明](RxJS-7.8.2-API清单.md#api-201) | [第 11 章](book/11.md) | [实验 11](labs/11.ts) |
| [`timeoutWith`](book/13.md#op-timeoutwith) · [声明](RxJS-7.8.2-API清单.md#api-205) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`timestamp`](book/05.md#op-timestamp) · [声明](RxJS-7.8.2-API清单.md#api-207) | [第 05 章](book/05.md) | [实验 05](labs/05.ts) |
| [`toArray`](book/04.md#op-toarray) · [声明](RxJS-7.8.2-API清单.md#api-210) | [第 04 章](book/04.md) | [实验 04](labs/04.ts) |
| [`window`](book/09.md#op-window) · [声明](RxJS-7.8.2-API清单.md#api-220) | [第 09 章](book/09.md) | [实验 09](labs/09.ts) |
| [`windowCount`](book/09.md#op-windowcount) · [声明](RxJS-7.8.2-API清单.md#api-221) | [第 09 章](book/09.md) | [实验 09](labs/09.ts) |
| [`windowTime`](book/09.md#op-windowtime) · [声明](RxJS-7.8.2-API清单.md#api-222) | [第 09 章](book/09.md) | [实验 09](labs/09.ts) |
| [`windowToggle`](book/09.md#op-windowtoggle) · [声明](RxJS-7.8.2-API清单.md#api-223) | [第 09 章](book/09.md) | [实验 09](labs/09.ts) |
| [`windowWhen`](book/09.md#op-windowwhen) · [声明](RxJS-7.8.2-API清单.md#api-224) | [第 09 章](book/09.md) | [实验 09](labs/09.ts) |
| [`withLatestFrom`](book/07.md#op-withlatestfrom) · [声明](RxJS-7.8.2-API清单.md#api-225) · [学习问答](RxJS%20学习问答.md#op-withlatestfrom) · [操作符学习问答](RxJS%20操作符学习问答.md#op-withlatestfrom) | [第 07 章](book/07.md) | [实验 07](labs/07.ts) |
| [`zip`](RxJS-7.8.2-API清单.md#api-243) | [第 13 章](book/13.md) | [实验 13](labs/13.ts) |
| [`zipAll`](book/07.md#op-zipall) · [声明](RxJS-7.8.2-API清单.md#api-227) | [第 07 章](book/07.md) | [实验 07](labs/07.ts) |
| [`zipWith`](book/07.md#op-zipwith) · [声明](RxJS-7.8.2-API清单.md#api-228) | [第 07 章](book/07.md) | [实验 07](labs/07.ts) |

## rxjs/testing（2）

| 导出名与声明 | 主讲 | 对照实验 |
|---|---|---|
| [`RunHelpers`](RxJS-7.8.2-API清单.md#api-244) | [第 12 章](book/12.md) | [实验 12](labs/12.ts) |
| [`TestScheduler`](book/12.md#op-testscheduler) · [声明](RxJS-7.8.2-API清单.md#api-245) | [第 12 章](book/12.md) | [实验 12](labs/12.ts) |

## rxjs/webSocket（3）

| 导出名与声明 | 主讲 | 对照实验 |
|---|---|---|
| [`WebSocketSubject`](book/10.md#op-websocketsubject) · [声明](RxJS-7.8.2-API清单.md#api-247) | [第 10 章](book/10.md) | [实验 10](labs/10.ts) |
| [`WebSocketSubjectConfig`](RxJS-7.8.2-API清单.md#api-248) | [第 10 章](book/10.md) | [实验 10](labs/10.ts) |
| [`webSocket`](book/10.md#op-websocket) · [声明](RxJS-7.8.2-API清单.md#api-246) | [第 10 章](book/10.md) | [实验 10](labs/10.ts) |
