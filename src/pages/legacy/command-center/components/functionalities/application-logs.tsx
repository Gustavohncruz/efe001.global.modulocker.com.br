/* eslint-disable react-hooks/incompatible-library */

import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import toast from 'react-hot-toast'
import { IconDownload } from '@tabler/icons-react'
import { useMqttTopic } from '@/hooks/useMqtt'
import { useTheme } from '@/theme'
import { Checkbox } from '@/components/form'
import { IconButton, Tooltip } from '@/components/common'
import { useServicesCommandCenter } from '../../services'

const LOG_ROW_HEIGHT = 20
const MAX_LOGS = 2000
const BATCH_INTERVAL_MS = 200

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

type LogsAction = { type: 'add_batch'; logs: string[] } | { type: 'clear' }

const logsReducer = (state: string[], action: LogsAction): string[] => {
  switch (action.type) {
    case 'add_batch': {
      const updated = [...state, ...action.logs]
      return updated.length > MAX_LOGS ? updated.slice(-MAX_LOGS) : updated
    }
    case 'clear':
      return []
  }
}

const ApplicationLogsViewer = ({
  serialNumber,
}: {
  serialNumber: string
}) => {
  const [logs, dispatchLogs] = useReducer(logsReducer, [])
  const [autoScroll, setAutoScroll] = useState(true)
  const [downloading, setDownloading] = useState(false)

  const { theme } = useTheme()
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const bufferRef = useRef<string[]>([])
  const flushTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const { postLegacyDownloadLogs } = useServicesCommandCenter()

  const topic = `device/logs/view/${serialNumber}`

  const virtualizer = useVirtualizer({
    count: logs.length,
    getScrollElement: () => scrollContainerRef.current,
    estimateSize: () => LOG_ROW_HEIGHT,
    overscan: 10,
  })

  const flushBuffer = useCallback(() => {
    if (bufferRef.current.length > 0) {
      dispatchLogs({ type: 'add_batch', logs: bufferRef.current })
      bufferRef.current = []
    }
    flushTimerRef.current = null
  }, [])

  useEffect(() => {
    return () => {
      if (flushTimerRef.current) {
        clearTimeout(flushTimerRef.current)
      }
    }
  }, [])

  useMqttTopic(topic, (message) => {
    try {
      const parsed = JSON.parse(message)

      if (parsed?.log) {
        bufferRef.current.push(parsed.log)

        if (!flushTimerRef.current) {
          flushTimerRef.current = setTimeout(flushBuffer, BATCH_INTERVAL_MS)
        }
      }
    } catch (error) {
      console.error('Erro ao processar log:', error)
    }
  })

  useEffect(() => {
    if (autoScroll && logs.length > 0) {
      virtualizer.scrollToIndex(logs.length - 1, { align: 'end' })
    }
  }, [logs.length, autoScroll, virtualizer])

  const handleDownloadLogs = useCallback(() => {
    setDownloading(true)
    toast
      .promise(postLegacyDownloadLogs(serialNumber), {
        loading: 'Baixando logs...',
        success: 'Logs baixados com sucesso!',
        error: 'Erro ao baixar os logs.',
      })
      .finally(() => setDownloading(false))
  }, [serialNumber, postLegacyDownloadLogs])

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-end gap-2 mb-3">
        <Checkbox
          checked={autoScroll}
          onCheck={() => setAutoScroll((prev) => !prev)}
          label="Rolagem automática"
        />
        <Tooltip text="Download">
          <IconButton onClick={handleDownloadLogs} disabled={downloading}>
            <IconDownload size={20} />
          </IconButton>
        </Tooltip>
      </div>
      <div
        className="min-h-0 flex-1 rounded-lg p-4"
        style={{ backgroundColor: theme.background.primary }}
      >
        <div ref={scrollContainerRef} className="h-full w-full overflow-auto">
          <div
            style={{
              height: `${virtualizer.getTotalSize()}px`,
              width: '100%',
              position: 'relative',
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
                  transform: `translateY(${virtualRow.start}px)`,
                }}
              >
                <pre className="m-0 py-0.5 whitespace-pre-wrap break-words font-mono text-xs leading-4">
                  {formatLogLine(logs[virtualRow.index])}
                </pre>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export { ApplicationLogsViewer }
