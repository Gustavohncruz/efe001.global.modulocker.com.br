/* eslint-disable react-hooks/incompatible-library */

import {
  type FC,
  type KeyboardEvent,
  useEffect,
  useRef
} from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import type { TerminalLine } from './types'

const DEFAULT_ROW_HEIGHT = 18

/*
 *  Cores fixas de propósito: o terminal é preto em qualquer tema, como o
 *  console do navegador. Mesma paleta do terminal de logs de aplicação.
 */
const COLORS = {
  container: '#1e1e1e',
  border: '#2d2d2d',
  text: '#e6e6e6',
  prompt: '#27c93f',
  path: '#5fa8ff',
  error: '#f14c4c',
  exitOk: '#6a9955',
  exitFail: '#f14c4c',
  running: '#ffbd2e',
  hint: '#7d7d7d'
} as const

const MONO_FONT =
  '"JetBrains Mono", "Fira Code", "Courier New", monospace'

const TerminalRow = ({
  line,
  promptLabel
}: {
  line: TerminalLine
  promptLabel: string
}) => {
  if (line.kind === 'command') {
    return (
      <pre className="m-0 whitespace-pre-wrap break-words">
        <span style={{ color: COLORS.prompt, marginRight: 8 }}>
          {promptLabel}
        </span>
        <span style={{ color: COLORS.path }}>~$</span> {line.text}
      </pre>
    )
  }

  if (line.kind === 'error') {
    return (
      <pre
        className="m-0 whitespace-pre-wrap break-words"
        style={{ color: COLORS.error }}
      >
        {line.text || ' '}
      </pre>
    )
  }

  if (line.kind === 'exit') {
    return (
      <pre className="m-0 whitespace-pre-wrap break-words">
        <span
          style={{
            color: line.exitCode === 0 ? COLORS.exitOk : COLORS.exitFail,
            fontSize: 11
          }}
        >
          [exit {line.exitCode} · {line.durationMs}ms]
        </span>
      </pre>
    )
  }

  return (
    <pre className="m-0 whitespace-pre-wrap break-words">{line.text || ' '}</pre>
  )
}

interface TerminalProps {
  promptLabel: string
  lines: TerminalLine[]
  input: string
  running: boolean
  onInputChange: (value: string) => void
  onSubmit: (command: string) => void
  onPreviousTyped: () => void
  onNextTyped: () => void
}

const Terminal: FC<TerminalProps> = ({
  promptLabel,
  lines,
  input,
  running,
  onInputChange,
  onSubmit,
  onPreviousTyped,
  onNextTyped
}) => {
  const bodyRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)

  const virtualizer = useVirtualizer({
    count: lines.length,
    getScrollElement: () => bodyRef.current,
    estimateSize: () => DEFAULT_ROW_HEIGHT,
    overscan: 10
  })

  // Mantém o scroll no final a cada nova saída.
  useEffect(() => {
    if (lines.length > 0) {
      virtualizer.scrollToIndex(lines.length - 1, { align: 'end' })
    }
  }, [lines.length, running, virtualizer])

  // Devolve o foco ao input assim que o comando termina.
  useEffect(() => {
    if (!running) inputRef.current?.focus()
  }, [running])

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()

      if (running) return

      const command = input
      onInputChange('')
      onSubmit(command)
      return
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault()
      onPreviousTyped()
      return
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      onNextTyped()
    }
  }

  return (
    <div
      className="flex flex-col w-full h-full overflow-hidden rounded-lg"
      style={{
        minHeight: 320,
        border: `1px solid ${COLORS.border}`,
        backgroundColor: COLORS.container,
        color: COLORS.text,
        fontFamily: MONO_FONT,
        fontSize: 13,
        lineHeight: 1.5
      }}
    >
      <div
        ref={bodyRef}
        onClick={() => inputRef.current?.focus()}
        className="flex-1 min-h-0 overflow-auto p-3 text-left cursor-text"
      >
        {lines.length === 0 ? (
          <div style={{ color: COLORS.hint }}>
            Digite <b>help</b> e pressione Enter para ver os comandos
            disponíveis. Use as setas ↑/↓ para navegar no histórico e
            &quot;clear&quot; para limpar a tela.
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
                data-index={virtualRow.index}
                ref={virtualizer.measureElement}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  transform: `translateY(${virtualRow.start}px)`
                }}
              >
                <TerminalRow
                  line={lines[virtualRow.index]}
                  promptLabel={promptLabel}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center px-3 pb-3">
        {running ? (
          <pre className="m-0" style={{ color: COLORS.running }}>
            Executando…
          </pre>
        ) : (
          <>
            <span style={{ color: COLORS.prompt, marginRight: 8 }}>
              {promptLabel}
            </span>
            <span style={{ color: COLORS.path }}>~$</span>&nbsp;
            <input
              ref={inputRef}
              autoFocus
              spellCheck={false}
              autoComplete="off"
              value={input}
              onChange={(e) => onInputChange(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1 bg-transparent border-none outline-none p-0"
              style={{
                color: COLORS.text,
                fontFamily: 'inherit',
                fontSize: 'inherit',
                caretColor: COLORS.prompt
              }}
            />
          </>
        )}
      </div>
    </div>
  )
}

export { Terminal }
