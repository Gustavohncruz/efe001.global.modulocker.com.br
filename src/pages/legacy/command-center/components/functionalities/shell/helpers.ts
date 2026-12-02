import type { ITerminalEntry, TerminalLine } from './types'

/** Comandos resolvidos no navegador, sem ida ao device */
export const LOCAL_CLEAR_COMMANDS = ['clear', 'cls']

/**
 * Quebra a saída em linhas para a lista virtualizada medir cada uma.
 * Descarta só a quebra final, para não gerar uma linha vazia no fim.
 */
export const splitLines = (value: string) => value.replace(/\n$/, '').split('\n')

export const isClearCommand = (command: string) =>
  LOCAL_CLEAR_COMMANDS.includes(command.trim().toLowerCase())

/**
 * @brief Converte execuções em linhas renderizáveis.
 *
 * O device manda saída e erro num campo só (`output`). Então quem decide a cor
 * é o exitCode: != 0 pinta a saída inteira de vermelho.
 */
export const buildTerminalLines = (
  entries: ITerminalEntry[]
): TerminalLine[] => {
  const lines: TerminalLine[] = []

  for (const entry of entries) {
    lines.push({ kind: 'command', text: entry.command })

    if (entry.output) {
      const kind = entry.exitCode === 0 ? 'output' : 'error'

      for (const text of splitLines(entry.output)) {
        lines.push({ kind, text })
      }
    }

    lines.push({
      kind: 'exit',
      exitCode: entry.exitCode,
      durationMs: entry.durationMs
    })
  }

  return lines
}
