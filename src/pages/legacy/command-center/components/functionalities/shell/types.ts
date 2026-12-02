/** Uma execução concluída, do jeito que o terminal precisa exibir */
export interface ITerminalEntry {
  command: string
  output: string
  exitCode: number
  durationMs: number
}

/**
 * Linha renderizada. A saída é quebrada em linhas para a lista virtualizada
 * conseguir medir cada uma.
 */
export type TerminalLine =
  | { kind: 'command'; text: string }
  | { kind: 'output'; text: string }
  | { kind: 'error'; text: string }
  | { kind: 'exit'; exitCode: number; durationMs: number }
