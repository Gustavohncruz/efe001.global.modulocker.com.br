import { useEffect, useMemo, type FC } from 'react'
import dayjs from 'dayjs'
import { KeyValueGrid } from '@/components/common'
import { Button } from '@/components/form'
import { useTheme } from '@/theme'
import { CommandPanel } from '../../components'
import { useServicesCommands } from '../../services'

const Card: FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children
}) => {
  const { theme } = useTheme()
  return (
    <div
      className="rounded-xl border p-3 text-left"
      style={{
        borderColor: theme.border.secondary,
        backgroundColor: theme.background.primary
      }}
    >
      <div
        className="mb-2 text-xs font-semibold"
        style={{ color: theme.text.secondary }}
      >
        {title}
      </div>
      {children}
    </div>
  )
}

const ConnQuality: FC<{ serialNumber: string }> = ({ serialNumber }) => {
  const { commandsLoading, deviceDiagnostics, postDeviceDiagnostics } =
    useServicesCommands()

  const snapshot = useMemo(
    () => deviceDiagnostics?.response?.snapshot ?? null,
    [deviceDiagnostics]
  )

  const lastBrokerEvent = useMemo(() => {
    const events = deviceDiagnostics?.response?.brokerEvents ?? []
    return events.length ? events[events.length - 1] : null
  }, [deviceDiagnostics])

  const handleVerify = () => postDeviceDiagnostics(serialNumber)

  useEffect(() => {
    handleVerify()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serialNumber])

  return (
    <CommandPanel title="Qualidade da Rede" loading={commandsLoading}>
      <div className="flex w-full flex-col gap-3">
        <Button
          label="Verificar Rede"
          variant="primary"
          fullWidth
          onClick={handleVerify}
        />

        {snapshot && (
          <Card title="SNAPSHOT">
            <KeyValueGrid
              data={{
                'Tipo de Conexão': snapshot.connectionType,
                Interface: snapshot.interfaceName,
                IP: snapshot.deviceIp,
                MAC: snapshot.deviceMac,
                Download: `${Number(snapshot.downloadSpeedKbps).toFixed(2)} kbps`,
                Upload: `${Number(snapshot.uploadSpeedKbps).toFixed(2)} kbps`,
                Latência: `${snapshot.pingLatencyMs} ms`,
                'Última Atualização': dayjs(snapshot.lastUpdate).format(
                  'DD/MM/YYYY HH:mm'
                )
              }}
            />
          </Card>
        )}

        {lastBrokerEvent && (
          <Card title="BROKER">
            <KeyValueGrid
              data={{
                Status: lastBrokerEvent.isConnected
                  ? 'Conectado'
                  : 'Desconectado',
                Mensagem: lastBrokerEvent.message,
                Timestamp: dayjs(lastBrokerEvent.timestamp).format(
                  'DD/MM/YYYY HH:mm:ss'
                )
              }}
            />
          </Card>
        )}
      </div>
    </CommandPanel>
  )
}

export { ConnQuality }
