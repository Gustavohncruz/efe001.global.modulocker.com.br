import { useEffect, useState, type FC } from 'react'
import { IconDownload } from '@tabler/icons-react'
import { useMqttTopic } from '@/hooks/useMqtt'
import { Checkbox } from '@/components/form'
import { IconButton, Tooltip } from '@/components/common'
import { LogTerminal } from '@/components/common'
import { useServicesCommands } from '../../services'

const MAX_LOGS = 5000

// Routing key AMQP 'device.sys.logs.view' -> tópico MQTT 'device/sys/logs/view/<serial>'
const logsViewTopic = (serialNumber: string) =>
  `device/sys/logs/view/${serialNumber}`

const AppLogs: FC<{ serialNumber: string }> = ({ serialNumber }) => {
  const { getDownloadLogs, listLogsData, getListLogs, commandsLoading } =
    useServicesCommands()

  const [logs, setLogs] = useState<string[]>([])
  // Quando ativo, a lista acompanha automaticamente as novas mensagens do MQTT.
  const [autoScroll, setAutoScroll] = useState(true)

  const handleDownloadLogs = () => getDownloadLogs({ serialNumber })

  useEffect(() => {
    getListLogs({ serialNumber })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Histórico inicial (REST). Os próximos logs chegam via MQTT.
  useEffect(() => {
    if (listLogsData?.data) {
      setLogs(listLogsData.data.slice(-MAX_LOGS))
    }
  }, [listLogsData])

  // Anexa cada nova mensagem recebida via MQTT ao final da lista.
  useMqttTopic(
    serialNumber ? logsViewTopic(serialNumber) : undefined,
    (message) => {
      // A mensagem chega como JSON { "logs": ["linha1", ...] } ou { "log": "..." }.
      let newLines: string[] = []
      try {
        const parsed = JSON.parse(message)
        if (Array.isArray(parsed?.logs)) newLines = parsed.logs
        else if (typeof parsed?.log === 'string') newLines = [parsed.log]
      } catch {
        newLines = [message]
      }

      if (newLines.length === 0) return

      setLogs((prev) => [...prev, ...newLines].slice(-MAX_LOGS))
    }
  )

  return (
    <div className="flex h-full w-full flex-col gap-3">
      <div className="flex items-center justify-end gap-2">
        <Checkbox
          checked={autoScroll}
          onCheck={() => setAutoScroll((prev) => !prev)}
          label="Rolagem automática"
        />
        <Tooltip text="Baixar">
          <IconButton onClick={handleDownloadLogs} disabled={commandsLoading}>
            <IconDownload size={20} />
          </IconButton>
        </Tooltip>
      </div>
      <div className="min-h-0 flex-1">
        <LogTerminal logs={logs} autoScroll={autoScroll} height="100%" />
      </div>
    </div>
  )
}

export { AppLogs }
