import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FC,
  type KeyboardEvent
} from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'

interface TerminalEntry {
  command: string
  stdout: string
  stderr: string
  exitCode: number
  durationMs: number
}

type TerminalLine =
  | { kind: 'command'; text: string }
  | { kind: 'stdout'; text: string }
  | { kind: 'stderr'; text: string }
  | { kind: 'exit'; exitCode: number; durationMs: number }

const splitLines = (value: string) => value.replace(/\n$/, '').split('\n')

interface ShellResult {
  stdout: string
  stderr: string
  exitCode: number
  durationMs: number
}

interface ShellTerminalProps {
  serialNumber: string
  run: (command: string) => Promise<ShellResult | undefined>
}

/**
 * @param run envia o comando ao equipamento e devolve a saída
 */
const ShellTerminal: FC<ShellTerminalProps> = ({ serialNumber, run }) => {
  const [history, setHistory] = useState<TerminalEntry[]>([])
  const [input, setInput] = useState('')
  const [running, setRunning] = useState(false)
  const [cmdHistory, setCmdHistory] = useState<string[]>([])
  const [historyIndex, setHistoryIndex] = useState<number | null>(null)

  const bodyRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)

  const promptLabel = `root@${serialNumber}`

  const lines = useMemo<TerminalLine[]>(() => {
    const acc: TerminalLine[] = []
    for (const entry of history) {
      acc.push({ kind: 'command', text: entry.command })
      if (entry.stdout) {
        for (const text of splitLines(entry.stdout)) {
          acc.push({ kind: 'stdout', text })
        }
      }
      if (entry.stderr) {
        for (const text of splitLines(entry.stderr)) {
          acc.push({ kind: 'stderr', text })
        }
      }
      acc.push({
        kind: 'exit',
        exitCode: entry.exitCode,
        durationMs: entry.durationMs
      })
    }
    return acc
  }, [history])

  const virtualizer = useVirtualizer({
    count: lines.length,
    getScrollElement: () => bodyRef.current,
    estimateSize: () => 20,
    overscan: 10
  })

  useEffect(() => {
    if (lines.length > 0) {
      virtualizer.scrollToIndex(lines.length - 1, { align: 'end' })
    }
  }, [lines.length, running, virtualizer])

  const runCommand = async (command: string) => {
    const trimmed = command.trim()
    if (!trimmed) return

    setCmdHistory((prev) => [...prev, trimmed])
    setHistoryIndex(null)

    if (trimmed === 'clear' || trimmed === 'cls') {
      setHistory([])
      return
    }

    setRunning(true)
    try {
      const res = await run(trimmed)
      setHistory((prev) => [
        ...prev,
        {
          command: trimmed,
          stdout: res?.stdout ?? '',
          stderr: res?.stderr ?? '',
          exitCode: res?.exitCode ?? -1,
          durationMs: res?.durationMs ?? 0
        }
      ])
    } catch {
      setHistory((prev) => [
        ...prev,
        {
          command: trimmed,
          stdout: '',
          stderr: 'Falha ao executar o comando.',
          exitCode: -1,
          durationMs: 0
        }
      ])
    } finally {
      setRunning(false)
    }
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      if (running) return
      const command = input
      setInput('')
      runCommand(command)
      return
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (!cmdHistory.length) return
      const nextIndex =
        historyIndex === null
          ? cmdHistory.length - 1
          : Math.max(0, historyIndex - 1)
      setHistoryIndex(nextIndex)
      setInput(cmdHistory[nextIndex])
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (historyIndex === null) return
      const nextIndex = historyIndex + 1
      if (nextIndex >= cmdHistory.length) {
        setHistoryIndex(null)
        setInput('')
        return
      }
      setHistoryIndex(nextIndex)
      setInput(cmdHistory[nextIndex])
    }
  }

  const renderLine = (line: TerminalLine) => {
    if (line.kind === 'command') {
      return (
        <pre className="m-0 break-words whitespace-pre-wrap">
          <span className="mr-2 text-[#27c93f]">{promptLabel}</span>
          <span className="text-[#5fa8ff]">~$</span> {line.text}
        </pre>
      )
    }
    if (line.kind === 'stderr') {
      return (
        <pre className="m-0 break-words whitespace-pre-wrap text-[#f14c4c]">
          {line.text || ' '}
        </pre>
      )
    }
    if (line.kind === 'exit') {
      return (
        <pre className="m-0 break-words whitespace-pre-wrap">
          <span
            className="text-[11px]"
            style={{ color: line.exitCode === 0 ? '#6a9955' : '#f14c4c' }}
          >
            [exit {line.exitCode} · {line.durationMs}ms]
          </span>
        </pre>
      )
    }
    return (
      <pre className="m-0 break-words whitespace-pre-wrap">
        {line.text || ' '}
      </pre>
    )
  }

  return (
    <div className="flex h-full min-h-0 w-full flex-col overflow-hidden rounded-lg border border-[#2d2d2d] bg-[#1e1e1e] font-mono text-[13px] leading-normal text-[#e6e6e6]">
      <div
        ref={bodyRef}
        className="min-h-0 flex-1 cursor-text overflow-auto p-3 text-left"
        onClick={() => inputRef.current?.focus()}
      >
        {lines.length === 0 ? (
          <div className="text-[#7d7d7d]">
            Digite um comando e pressione Enter. Use as setas ↑/↓ para navegar
            no histórico e "clear" para limpar.
          </div>
        ) : (
          <div
            style={{
              height: `${virtualizer.getTotalSize()}px`,
              width: '100%',
              position: 'relative'
            }}
          >
            {virtualizer.getVirtualItems().map((virtualRow) => (
              <div
                key={virtualRow.key}
                ref={virtualizer.measureElement}
                data-index={virtualRow.index}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  transform: `translateY(${virtualRow.start}px)`
                }}
              >
                {renderLine(lines[virtualRow.index])}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center px-3 pb-3">
        {running ? (
          <pre className="m-0 text-[#ffbd2e]">Executando…</pre>
        ) : (
          <>
            <span className="mr-2 text-[#27c93f]">{promptLabel}</span>
            <span className="text-[#5fa8ff]">~$</span>&nbsp;
            <input
              ref={inputRef}
              autoFocus
              spellCheck={false}
              autoComplete="off"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1 border-none bg-transparent p-0 font-mono text-[13px] text-[#e6e6e6] caret-[#27c93f] outline-none"
            />
          </>
        )}
      </div>
    </div>
  )
}

export { ShellTerminal }
export type { ShellResult }
