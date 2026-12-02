import { readFileSync } from 'fs'
import { join } from 'path'
import { hexChannels, palettes, theme, withAlpha } from './theme'

const css = readFileSync(join(__dirname, '..', 'index.css'), 'utf8')

const declarations = (selector: string) => {
  const start = css.indexOf(`${selector} {`)
  const body = css.slice(start, css.indexOf('}', start))
  return Object.fromEntries(
    [...body.matchAll(/(--app-[a-z-]+):\s*([^;]+);/g)].map(([, name, value]) => [
      name,
      value.trim()
    ])
  )
}

const tokens = (refs: object, raw: object): [string, string][] =>
  Object.entries(refs).flatMap(([key, ref]) => {
    const value = (raw as Record<string, unknown>)[key]
    if (typeof ref === 'object') return tokens(ref, value as object)
    const name = /^var\((--app-[a-z-]+)\)$/.exec(ref)?.[1]
    return name && typeof value === 'string' ? [[name, value]] : []
  })

describe('withAlpha', () => {
  it('não usa color-mix sobre tokens do tema', () => {
    expect(withAlpha(theme.text.error, 0.1)).toBe(
      'rgb(var(--app-text-error-rgb) / 0.1)'
    )
  })

  it('multiplica o alpha próprio dos tokens translúcidos', () => {
    expect(withAlpha(theme.text.opacity, 0.5)).toBe(
      'rgb(var(--app-text-opacity-rgb) / calc(var(--app-text-opacity-a) * 0.5))'
    )
  })

  it('resolve hex literal em rgb', () => {
    expect(withAlpha('#94a3b8', 0.15)).toBe('rgb(148 163 184 / 0.15)')
    expect(withAlpha('#FF650080', 0.5)).toBe('rgb(255 101 0 / 0.251)')
  })

  it('trata cor ausente como transparente', () => {
    expect(withAlpha(undefined, 0.3)).toBe('transparent')
  })
})

describe('index.css espelha a paleta', () => {
  it.each([
    ['light', ':root'],
    ['dark', "[data-theme='dark']"]
  ] as const)('%s', (mode, selector) => {
    const light = declarations(':root')
    const vars = mode === 'light' ? light : { ...light, ...declarations(selector) }

    tokens(theme, palettes[mode]).forEach(([name, value]) => {
      const channels = hexChannels(value)!
      expect([name, vars[name]?.toLowerCase()]).toEqual([name, value.toLowerCase()])
      expect([name, vars[`${name}-rgb`]]).toEqual([name, channels.rgb])
      if (vars[`${name}-a`] !== undefined || channels.alpha < 1) {
        expect([name, Number(vars[`${name}-a`])]).toEqual([name, channels.alpha])
      }
    })
  })
})
