import test from 'node:test';
import assert from 'node:assert/strict';
import { Subject, NEVER, of, map } from 'rxjs';
import { comboSkills, stages, type Lane } from './campaign.ts';
import { advance, gates, initial, useSkill, voyageStates, type State } from './game.ts';
import { newLogbook, readLogbook, recordVoyage } from './save.ts';

test('十条航线都可逐关交接通关，日志保留每关的成绩',()=>{
  let book=newLogbook();
  for (const [index,stage] of stages.entries()) {
    let s=advance(initial('rescue',index+1),{type:'resume',now:0});
    const path=stage.route.map(event=>({at:event.at,signal:false,
      lane:(event.kind==='raft'?event.lane:event.lane===0?-1:0) as Lane}));
    path.push(...gates.map(at=>({at,signal:true,lane:0 as Lane})));
    for (const step of path.sort((a,b)=>a.at-b.at)) {
      s=advance(s,{type:'helm',lane:step.lane,now:s.last+1});
      s=advance(s,{type:step.signal?'flash':'frame',now:step.at*45000});
    }
    s=advance(s,{type:'frame',now:45000});
    assert.equal(s.phase,'arrived',stage.name);
    assert.ok(s.delivered>=stage.goal,stage.name);
    book=readLogbook(JSON.stringify(recordVoyage(book,s)));
    assert.equal(book.best[index],s.score);
  }
  assert.equal(book.best.filter(n=>n!==null).length,10);
});

test('技能必须先学，不能越级；清礁只生效一次，加速跨过结束点按两段计时',()=>{
  const base=initial('rescue');
  assert.deepEqual(useSkill(base,{type:'learn',skill:'sailfish'}).learned,[]);
  let s=advance(initial('rescue',2),{type:'resume',now:0});
  assert.equal(useSkill(s,{type:'cast',skill:'breaker'}),s);
  for (const skill of ['breaker','sailfish'] as const) s=useSkill(s,{type:'learn',skill});
  s=advance(s,{type:'cast',skill:'breaker',now:100});
  s=advance(s,{type:'cast',skill:'breaker',now:200});
  assert.deepEqual(s.cleared,[1]);
  s=advance(s,{type:'cast',skill:'sailfish',now:300});
  const saved=readLogbook(JSON.stringify(recordVoyage(newLogbook(),s))).voyage;
  assert.deepEqual([saved.phase,saved.learned,saved.cleared,saved.boostUntil,saved.readyAt],
    ['paused',s.learned,[1],3900,s.readyAt]);
  let restored=advance(saved,{type:'resume',now:90000});
  restored=advance(restored,{type:'frame',now:92500});
  assert.equal(restored.elapsed,4600); // 1800×2 + 700，再加存档前的 300。
  restored=advance(restored,{type:'frame',now:98000});
  assert.equal(restored.groundings,0);
  assert.deepEqual(readLogbook('{').voyage,base);
});

test('手挫要连续且限时，暂停前的半招不会传给恢复后的航程',()=>{
  const keys=new Subject<string>(), toggles=new Subject<void>();
  let now=0;
  const issued:string[]=[];
  const combos=comboSkills(keys,()=>now);
  const sub=combos.subscribe(skill=>issued.push(skill));
  function press(code:string,at:number){now=at;keys.next(code);}
  press('ArrowDown',0);press('ArrowRight',500);press('KeyA',801);
  press('ArrowDown',820);press('ArrowRight',850);press('KeyA',900);
  press('ArrowLeft',1000);press('ArrowRight',1100);press('KeyA',1200);
  assert.deepEqual(issued,['breaker','sailfish']);sub.unsubscribe();
  let seen:State=initial('rescue',2,['breaker']);
  const run=voyageStates(of(seen),toggles,NEVER,NEVER,NEVER,()=>now,NEVER,
    combos.pipe(map(skill=>({type:'cast' as const,skill})))).subscribe(s=>seen=s);
  press('ArrowDown',1300);toggles.next();toggles.next();
  press('ArrowRight',1350);press('KeyA',1400);
  assert.deepEqual(seen.cleared,[]);run.unsubscribe();
});
