/* eslint-disable @typescript-eslint/no-explicit-any */
import { useMemo, useState } from 'react'
import { useServicesCommandCenter } from '../../../services'
import { buildTerminalLines, isClearCommand } from './helpers'
import type { ITerminalEntry } from './types'

/**
 * @brief Estado do terminal: histórico de execuções, histórico de digitação
 *        (setas ↑/↓) e disparo do comando no device.
 *
 * A saída do device vem num campo único (`output`), então o que colore a
 * linha é o exitCode, não a origem do texto.
 */
export const useShell = (serialNumber: string) => {
  const { postLegacyShell } = useServicesCommandCenter()

  const [entries, setEntries] = useState<ITerminalEntry[]>([])
  const [input, setInput] = useState('')
  const [running, setRunning] = useState(false)
  const [typed, setTyped] = useState<string[]>([])
  const [typedIndex, setTypedIndex] = useState<number | null>(null)

  const lines = useMemo(() => buildTerminalLines(entries), [entries])

  const runCommand = async (command: string) => {
    const trimmed = command.trim()

    if (!trimmed) return

    setTyped((prev) => [...prev, trimmed])
    setTypedIndex(null)

    if (isClearCommand(trimmed)) {
      setEntries([])
      return
    }

    setRunning(true)

    // O backend não mede duração, então cronometramos aqui — inclui a rede.
    const startedAt = Date.now()

    try {
      const result = await postLegacyShell({ serialNumber, command: trimmed })

      setEntries((prev) => [
        ...prev,
        {
          command: trimmed,
          output: result?.output ?? '',
          exitCode: result?.exitCode ?? -1,
          durationMs: Date.now() - startedAt
        }
      ])
    } catch (err: any) {
      // O erro já virou toast no handleError global; aqui só deixamos rastro
      // na tela para o operador não ficar sem resposta na linha.
      setEntries((prev) => [
        ...prev,
        {
          command: trimmed,
          output:
            err?.response?.data?.message ??
            'Falha ao executar o comando. O device pode estar offline.',
          exitCode: -1,
          durationMs: Date.now() - startedAt
        }
      ])
    } finally {
      setRunning(false)
    }
  }

  /** ↑ — anda para trás no histórico de digitação */
  const previousTyped = () => {
    if (!typed.length) return

    const next =
      typedIndex === null ? typed.length - 1 : Math.max(0, typedIndex - 1)

    setTypedIndex(next)
    setInput(typed[next])
  }

  /** ↓ — anda para frente; ao passar do fim, limpa a linha */
  const nextTyped = () => {
    if (typedIndex === null) return

    const next = typedIndex + 1

    if (next >= typed.length) {
      setTypedIndex(null)
      setInput('')
      return
    }

    setTypedIndex(next)
    setInput(typed[next])
  }

  const clear = () => setEntries([])

  return {
    lines,
    entries,
    input,
    setInput,
    running,
    runCommand,
    previousTyped,
    nextTyped,
    clear
  }
}
