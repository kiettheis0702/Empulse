import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

const css = readFileSync('src/index.css', 'utf8')
function luminance(hex: string) {
  const [r, g, b] = hex.match(/../g)!.map((pair) => {
    const value = parseInt(pair, 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

test.each([':root', '.dark'])('%s token contrast', (selector) => {
  const block = css.split(selector + ' {')[1].split('}')[0]
  const colors = new Map(
    Array.from(
      block.matchAll(/--([\w-]+):\s*#([\da-f]{6});/gi),
      ([, token, hex]) => [token, luminance(hex)] as const,
    ),
  )
  function check(fg: string, bg: string, min = 4.5) {
    const [a, b] = [fg, bg].map((key) => {
      expect(colors.has(key), key).toBe(true)
      return colors.get(key)!
    })
    expect((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), fg + '/' + bg).toBeGreaterThanOrEqual(min)
  }
  for (const bg of ['background', 'surface', 'raised', 'field']) {
    for (const fg of ['foreground', 'muted', 'accent', 'warning']) check(fg, bg)
    for (const fg of ['faint', 'gold']) check(fg, bg, 3)
  }
  check('ink', 'gold')
  check('ink', 'gold-hi')
})
