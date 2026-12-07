import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import * as rxjs from 'rxjs'

const chapters = Array.from({ length: 7 }, (_, index) => {
  const file = String(index).padStart(2, '0') + '.md'
  const [body, reference] = readFileSync(new URL('../book/' + file, import.meta.url), 'utf8').split('## 章末附录')
  assert.ok(reference, file + ' 缺少章末速查')
  const links = new Set([...reference.matchAll(/\]\(((?:\d{2}\.md)?#op-[\w-]+)\)/g)].map(match => match[1]))
  return { file, body, links }
})

const lessons = new Map<string, { file: string, index: number, anchor: string }>()
for (const { file, body, links } of chapters) {
  const heading = /^<a id="(op-[\w-]+)"><\/a>\n\s*#{2,4} ([^`\n]*)`([\w.]+)`([^`\n]*)$/gm
  for (const match of body.matchAll(heading)) {
    const [, anchor, before, name, after] = match
    assert.match(before + after, /[\p{Script=Han}]/u, name + ' 的标题需要写明用途')
    assert.ok(!lessons.has(name), name + ' 的首次讲解重复')
    lessons.set(name, { file, index: match.index, anchor })
    assert.ok(links.has('#' + anchor), file + ' 章末速查缺少 ' + name + ' 的正文链接')
    const section = body.slice(match.index + match[0].length).split(/^#{2,4} /m, 1)[0]
    const localDiagram = /!\[|<img\b|^```(?:text|plaintext|mermaid)$|^\|\s*(?:输入|时刻|时间)\s*\|/m
    assert.match(section, localDiagram, name + ' 小节需要就地展示图或输入输出时间线')
  }
}

for (const { file, body, links } of chapters) {
  test(file + ' 示例用到的 RxJS API 可以从章末直达首次讲解', () => {
    const namespaces = new Set<string>()
    function check(name: string, position: number) {
      // Type-only imports and the interop symbol have no callable example.
      const value = Reflect.get(rxjs, name)
      if (typeof value !== 'function' && (typeof value !== 'object' || value === null)) return
      const lesson = lessons.get(name)
      assert.ok(lesson, file + ' 示例中的 ' + name + ' 缺少独立小节')
      const sameChapter = lesson.file === file
      assert.ok(lesson.file < file || (sameChapter && lesson.index < position), name + ' 应先讲再用')
      const target = (sameChapter ? '' : lesson.file) + '#' + lesson.anchor
      assert.ok(links.has(target), file + ' 章末速查应链接到 ' + target)
    }
    for (const block of body.matchAll(/^```(?:js|ts)\n([\s\S]*?)^```$/gm)) {
      const code = block[1]
      const requireRx = /\bconst\s*\{([^{}]+)\}\s*=\s*require\(['"]rxjs(?:\/operators)?['"]\)/g
      const importRx = /\bimport\s*\{([^{}]+)\}\s*from\s*['"]rxjs(?:\/operators)?['"]/g
      for (const binding of [...code.matchAll(requireRx), ...code.matchAll(importRx)]) {
        for (const item of binding[1].split(',')) {
          const name = item.trim().split(/\s*(?::|\bas\b)\s*/)[0]
          check(name, block.index)
        }
      }
      for (const binding of code.matchAll(/\bconst (\w+) = require\(['"]rxjs['"]\)/g)) namespaces.add(binding[1])
      for (const member of code.matchAll(/\b(\w+)\.(\w+)/g)) {
        if (namespaces.has(member[1])) check(member[2], block.index)
      }
    }
  })
}
