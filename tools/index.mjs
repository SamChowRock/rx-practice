import assert from 'node:assert/strict';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import ts from 'typescript';
import { resolve } from 'node:path';

const read = path => readFileSync(path,'utf8');
const outline = read('RxJS-教程大纲.md');
const manifest = JSON.parse(read('node_modules/rxjs/package.json'));
assert.equal(manifest.version,'7.8.2');
const inputs = Object.entries(manifest.exports).filter(([key,value]) => value.types && !key.includes('*')).map(([key,value]) => [key.replace('.','rxjs'),resolve('node_modules/rxjs',value.types)]);
const program = ts.createProgram(inputs.map(([,file]) => file),{skipLibCheck:true,target:ts.ScriptTarget.ES2022});
const checker = program.getTypeChecker();
const exportSymbols = new Map();
for (const [entry, file] of inputs) {
  const module = checker.getSymbolAtLocation(program.getSourceFile(file));
  for (const symbol of checker.getExportsOfModule(module)) {
    const declaration = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
    exportSymbols.set(entry + '|' + symbol.name, declaration);
  }
}
const published = [...exportSymbols.keys()].sort();
const declares = new Map();
let entry = '';
for (const line of read('RxJS-7.8.2-API清单.md').split('\n')) {
  const group = line.match(/^## (rxjs[^（]*)（/);
  if (group) entry = group[1];
  const item = line.match(/^- \[[ xX]\] \[(\w+)\]\(#(api-\d+)\)/);
  if (item) declares.set(entry + '|' + item[1],item[2]);
}
assert.deepEqual([...declares.keys()].sort(),published);
const planned = new Map();
const chapters = new Map();
const lessonByName = new Map();
const lessonHeadings = /^<a id="(op-[\w-]+)"><\/a>\n\s*#{2,4} [^\n`]*`([\w.]+)`[^\n]*$/gm;
for (const file of readdirSync('book').filter(file => /^\d{2}\.md$/.test(file))) {
  const markdown = read('book/' + file);
  for (const [, anchor, name] of markdown.matchAll(lessonHeadings)) {
    assert.ok(!lessonByName.has(name), '首次讲解出现两处：' + name);
    lessonByName.set(name, 'book/' + file + '#' + anchor);
  }
}
const questionLinks = new Map();
for (const title of ['学习问答', '操作符学习问答']) {
  const file = 'RxJS ' + title + '.md';
  for (const [, anchor, name] of read(file).matchAll(lessonHeadings)) {
    const links = questionLinks.get(name) ?? [];
    links.push('[' + title + '](' + file.replaceAll(' ', '%20') + '#' + anchor + ')');
    questionLinks.set(name, links);
  }
}
for (const chunk of outline.split(/^## /m).slice(1,-1)) {
  const id = chunk.startsWith('结业') ? '17' : chunk.slice(0,2);
  if (id === '00') continue; // 导读没有配套实验，也不承担 API 主讲。
  const chapter = read('book/' + id + '.md');
  const lab = read('labs/' + id + '.ts');
  const practice = new Map();
  const tasks = chunk.split('**本章回访（不重复计数）**')[1].split('\n').filter(line => line.startsWith('- '));
  tasks.forEach((task,index) => {
    const [names, ...question] = task.split('：');
    const anchor = 'practice-' + (index+1);
    assert.ok(chapter.includes('<a id="'+anchor+'"></a>') && chapter.includes(question.join('：')),'缺少章节自测题：'+id+' '+anchor);
    for (const [,name] of names.matchAll(/`(\w+)`/g)) practice.set(name,{anchor,index});
  });
  chapters.set(id,{chapter,lab,practice});
  const section = chunk.split('**本章回访')[0];
  for (const match of section.matchAll(/^- `(rxjs[^`]*)`：(.*)$/gm)) {
    for (const [,name] of match[2].matchAll(/`(\w+)`/g)) {
      const key = match[1] + '|' + name;
      assert.ok(!planned.has(key),'重复主讲：' + key);
      planned.set(key,id);
    }
  }
}
assert.deepEqual([...planned.keys()].sort(),published);
const lines = ['# 按 API 查正文和实验','','有基本用法小节的 API，点名字就能直接读例子。两份问答讲到同一名字时，这里也列出那一段，可以换个场景再试一次。「声明」给出 RxJS 7.8.2 的签名。「主讲」和「对照实验」按课程大纲编排。',''];
const methods = [...lessonByName].filter(([name]) => name.includes('.'));
if (methods.length) {
  lines.push('要查实例上的方法，可以点 ' + methods.map(([name, lesson]) => '[`'+name+'`]('+lesson+')').join(' 或 ') + '。', '');
}
const focus = [...outline.matchAll(/^\| `(\w+)` \| (\d+) \| (.*?) \|$/gm)];
assert.equal(focus.length,26);
function found(id, name) {
  const {chapter,lab} = chapters.get(id);
  const word = new RegExp('(?<![A-Za-z0-9_$])'+name+'(?![A-Za-z0-9_$])');
  return [chapter,lab].some(content => word.test(content));
}
lines.push('## 26 个重点的间隔练习','','可以先读用法，再选一道题试试。','','| API | 主讲 | 后续练习 |','|---|---|---|');
const chapterLink = id => '[第 '+id+' 章](book/'+id+'.md)';
for (const [,name,first,refs] of focus) {
  const ids = refs.split('、').map(value => value === '结业' ? '17' : value);
  assert.ok(new Set(ids).size>=5 && ids.every(id=>id>first));
  for (const id of ids) assert.ok(found(id,name),'缺回访正文或实验：' + id + ' ' + name);
  const lesson = lessonByName.get(name);
  const label = lesson ? '[`'+name+'`]('+lesson+')' : '`'+name+'`';
  lines.push('| '+label+' | '+chapterLink(first)+' | '+ids.map(id=>{
    const task=chapters.get(id).practice.get(name);
    assert.ok(task,'缺少回访题：'+id+' '+name);
    return '[第 '+id+' 章 · 题 '+(task.index+1)+'](book/'+id+'.md#'+task.anchor+')';
  }).join('、')+' |');
}
for (const [entry] of inputs) {
  const keys = published.filter(key=>key.split('|')[0]===entry);
  lines.push('','## '+entry+'（'+keys.length+'）','','| 导出名与声明 | 主讲 | 对照实验 |','|---|---|---|');
  for (const key of keys) {
    const id = planned.get(key), name = key.split('|')[1];
    assert.ok(found(id,name),'缺主讲正文或实验：' + key + ' → ' + id);
    const declaration = 'RxJS-7.8.2-API清单.md#' + declares.get(key);
    // Subpath-only exports such as fromFetch also have lessons. A colliding name
    // such as rxjs/operators' legacy concat must keep its own declaration.
    const rootSymbol = exportSymbols.get('rxjs|' + name);
    const sameExport = !rootSymbol || exportSymbols.get(key) === rootSymbol;
    const lesson = sameExport ? lessonByName.get(name) : undefined;
    const referenceLinks = [lesson ? '[`'+name+'`]('+lesson+') · [声明]('+declaration+')' : '[`'+name+'`]('+declaration+')'];
    if (sameExport) referenceLinks.push(...(questionLinks.get(name) ?? []));
    const reference = referenceLinks.join(' · ');
    lines.push('| '+reference+' | '+chapterLink(id)+' | [实验 '+id+'](labs/'+id+'.ts) |');
  }
}
const contents = lines.join('\n')+'\n';
if (process.argv.includes('--check')) assert.equal(read('API-正文索引.md'),contents,'索引过期，请 npm run index');
else writeFileSync('API-正文索引.md',contents);
console.log('已核对：'+published.length+' 个入口导出、'+chapters.size+' 章实验、26 × 至少 5 个跨章回访定位。名称与链接检查不替代读者的独立作答。');
