import { buildTerminalLines, isClearCommand, splitLines } from './helpers'
import type { ITerminalEntry } from './types'

describe('splitLines', () => {
  it('quebra a saída em linhas', () => {
    expect(splitLines('a\nb\nc')).toEqual(['a', 'b', 'c'])
  })

  it('descarta apenas a quebra final, sem criar linha vazia', () => {
    expect(splitLines('a\nb\n')).toEqual(['a', 'b'])
  })

  it('preserva linhas em branco no meio (tabelas do exec-sql dependem disso)', () => {
    expect(splitLines('id  box\n--  ---\n\n1   15')).toEqual([
      'id  box',
      '--  ---',
      '',
      '1   15'
    ])
  })

  it('saída vazia vira uma única linha vazia', () => {
    expect(splitLines('')).toEqual([''])
  })
})

describe('isClearCommand', () => {
  it.each(['clear', 'cls', 'CLEAR', '  Cls  '])('reconhece %s', (cmd) => {
    expect(isClearCommand(cmd)).toBe(true)
  })

  it.each(['ls', 'clearlogs', 'help'])('não confunde %s', (cmd) => {
    expect(isClearCommand(cmd)).toBe(false)
  })
})

describe('buildTerminalLines', () => {
  const ok: ITerminalEntry = {
    command: 'ls -l',
    output: 'arquivo1\narquivo2',
    exitCode: 0,
    durationMs: 120
  }

  it('monta comando, saída e rodapé de exit', () => {
    expect(buildTerminalLines([ok])).toEqual([
      { kind: 'command', text: 'ls -l' },
      { kind: 'output', text: 'arquivo1' },
      { kind: 'output', text: 'arquivo2' },
      { kind: 'exit', exitCode: 0, durationMs: 120 }
    ])
  })

  it('pinta a saída como erro quando o exit code não é zero', () => {
    const fail: ITerminalEntry = {
      command: 'cat nao-existe',
      output: 'cat: nao encontrado: /nao-existe',
      exitCode: 1,
      durationMs: 80
    }

    const lines = buildTerminalLines([fail])

    expect(lines[1]).toEqual({
      kind: 'error',
      text: 'cat: nao encontrado: /nao-existe'
    })
    expect(lines[2]).toEqual({ kind: 'exit', exitCode: 1, durationMs: 80 })
  })

  it('comando sem saída ainda mostra o exit', () => {
    const silent: ITerminalEntry = {
      command: 'mkdir logs',
      output: '',
      exitCode: 0,
      durationMs: 30
    }

    expect(buildTerminalLines([silent])).toEqual([
      { kind: 'command', text: 'mkdir logs' },
      { kind: 'exit', exitCode: 0, durationMs: 30 }
    ])
  })

  it('preserva a ordem entre execuções', () => {
    const lines = buildTerminalLines([
      ok,
      { ...ok, command: 'pwd', output: '/' }
    ])

    expect(lines.filter((l) => l.kind === 'command')).toEqual([
      { kind: 'command', text: 'ls -l' },
      { kind: 'command', text: 'pwd' }
    ])
  })

  it('sem execuções, sem linhas', () => {
    expect(buildTerminalLines([])).toEqual([])
  })
})
