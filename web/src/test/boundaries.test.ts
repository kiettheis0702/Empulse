import { expect, test } from 'vitest'
import { resolve, relative, sep } from 'node:path'
import ts from 'typescript'

test('features do not import one another', () => {
  const root = resolve('src/features')
  const files = import.meta.glob('../features/**/*.{ts,tsx}', { query: '?raw', import: 'default', eager: true })
  for (const [file, source] of Object.entries(files)) {
    const path = resolve('src/test', file)
    const group = relative(root, path).split(sep)[0]
    for (const { fileName } of ts.preProcessFile(String(source), true, true).importedFiles) {
      if (!fileName.startsWith('.')) continue
      const target = relative(root, resolve(path, '..', fileName)).split(sep)[0]
      expect([group, '..'], file + ' → ' + fileName).toContain(target)
    }
  }
})
