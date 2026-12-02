import { useState, type FC } from 'react'
import toast from 'react-hot-toast'
import { IconDownload } from '@tabler/icons-react'
import {
  IconButton,
  LogTerminal,
  OffsetPagination,
  RefreshButton,
  Tooltip
} from '@/components/common'
import { useTheme } from '@/theme'
import { useServicesAtrioSyslog } from '../../services'

const LOG_PAGE_SIZE = 1000

const AppLog: FC<{ serialNumber: string }> = ({ serialNumber }) => {
  const { theme } = useTheme()
  const [offset, setOffset] = useState<number | null>(null)

  const {
    syslogLines,
    syslogTotal,
    start,
    getSyslog,
    loadingSyslog,
    refreshingSyslog,
    downloadSyslog,
    downloadingSyslog
  } = useServicesAtrioSyslog(serialNumber, offset, LOG_PAGE_SIZE)

  const fetchingSyslog = loadingSyslog || refreshingSyslog
  const end = start + LOG_PAGE_SIZE

  const handleDownload = () =>
    toast.promise(downloadSyslog(serialNumber), {
      loading: 'Baixando o log...',
      success: 'Log baixado.',
      error: 'Falha ao baixar o log.'
    })

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="flex items-center justify-end gap-2">
        <Tooltip text="Baixar">
          <IconButton
            onClick={handleDownload}
            disabled={downloadingSyslog || !syslogTotal}
          >
            <IconDownload size={20} />
          </IconButton>
        </Tooltip>
        <RefreshButton onClick={getSyslog} loading={fetchingSyslog} />
      </div>
      <span className="text-xs" style={{ color: theme.text.opacity }}>
        {syslogTotal
          ? `Linhas ${start + 1} a ${Math.min(end, syslogTotal)} de ${syslogTotal}`
          : 'Nenhuma linha de log recebida deste equipamento.'}
      </span>

      <div className="min-h-0 flex-1">
        <LogTerminal
          logs={syslogLines}
          autoScroll={offset === null}
          height="100%"
        />
      </div>

      <OffsetPagination
        offset={start}
        limit={LOG_PAGE_SIZE}
        pageCount={end < syslogTotal ? LOG_PAGE_SIZE : 0}
        loading={fetchingSyslog}
        onChange={({ offset: next }) =>
          setOffset(next + LOG_PAGE_SIZE >= syslogTotal ? null : next)
        }
      />
    </div>
  )
}

export { AppLog }
