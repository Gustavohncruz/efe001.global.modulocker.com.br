/* eslint-disable react-hooks/incompatible-library */

import { useEffect, useRef } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import { useTheme } from '@/theme'

const DEFAULT_HEIGHT = 480
const LOG_ROW_HEIGHT = 20

const formatLogLine = (log: string) => {
  const match = log.match(/^(\[[^\]]+\])\s*(\[[^\]]+\])(.*)/)
  if (match) {
    const [, firstBracket, secondBracket, rest] = match
    return (
      <>
        <span className="text-red-500">{firstBracket}</span>{' '}
        <span className="text-green-600">{secondBracket}</span>
        {rest}
      </>
    )
  }

  const singleMatch = log.match(/^(\[[^\]]+\])(.*)/)
  if (singleMatch) {
    const [, firstBracket, rest] = singleMatch
    return (
      <>
        <span className="text-red-500">{firstBracket}</span>
        {rest}
      </>
    )
  }

  return log
}

interface LogTerminalProps {
  logs: string[]
  height?: number | string
  autoScroll?: boolean
}

const LogTerminal = ({
  logs,
  height = DEFAULT_HEIGHT,
  autoScroll = true
}: LogTerminalProps) => {
  const { theme } = useTheme()
  const scrollRef = useRef<HTMLDivElement>(null)

  const virtualizer = useVirtualizer({
    count: logs.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => LOG_ROW_HEIGHT,
    overscan: 10
  })

  useEffect(() => {
    if (autoScroll && logs.length > 0) {
      virtualizer.scrollToIndex(logs.length - 1, { align: 'end' })
    }
  }, [logs.length, autoScroll, virtualizer])

  return (
    <div
      className="w-full rounded-lg p-4 text-left"
      style={{
        backgroundColor: theme.background.primary,
        height: typeof height === 'number' ? `${height}px` : height
      }}
    >
      {logs.length === 0 ? (
        <div
          className="font-mono text-xs"
          style={{ color: theme.text.secondary }}
        >
          Nenhum log disponível.
        </div>
      ) : (
        <div
          ref={scrollRef}
          style={{ height: '100%', width: '100%', overflow: 'auto' }}
        >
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
                <pre className="m-0 py-0.5 font-mono text-xs leading-4 break-words whitespace-pre-wrap">
                  {formatLogLine(logs[virtualRow.index])}
                </pre>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export { LogTerminal }
