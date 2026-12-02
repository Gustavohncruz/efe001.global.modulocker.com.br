import type { FC } from 'react'
import { KeyValueGrid } from '@/components/common'
import { Button } from '@/components/form'
import { connectionLabel, type EquipamentoRede } from '../../helpers'
import type { ConnectionKind } from '@/pages/dashboard/types'
import { useServicesParkEvoNetworkDiagnostics } from '../../services'

interface NetworkDetailProps {
  serialNumber: string
  rede: EquipamentoRede | null
  fallback: {
    connectionKind: ConnectionKind | null
    carrier: string | null
    iccid: string | null
  }
}

const NetworkDetail: FC<NetworkDetailProps> = ({
  serialNumber,
  rede,
  fallback
}) => {
  const {
    diagnoseNetwork,
    networkSnapshot: snapshot,
    diagnosingNetwork
  } = useServicesParkEvoNetworkDiagnostics()

  return (
    <div className="flex flex-col gap-4">
      <KeyValueGrid
        rows={[
          ['Conexão', connectionLabel(rede?.kind ?? fallback.connectionKind)],
          ['Tecnologia', rede?.networkType],
          ['Operadora', rede?.carrier ?? fallback.carrier],
          ['SIM (ICCID)', rede?.iccid ?? fallback.iccid],
          ['Estado do SIM', rede?.simState],
          ['Sinal (dBm)', rede?.signalDbm],
          ['Rede Wi-Fi (SSID)', rede?.ssid],
          ['BSSID', rede?.bssid],
          ['IP', rede?.ipAddress],
          ['MAC', rede?.macAddress],
          ['Interface', rede?.interfaceName],
          ['Gateway', rede?.gateway],
          ['DNS', rede?.dns.join(', ')]
        ]}
      />

      <div>
        <Button
          label={diagnosingNetwork ? 'Lendo a rede...' : 'Ler rede agora'}
          size="sm"
          variant="primary"
          disabled={diagnosingNetwork}
          onClick={() => diagnoseNetwork(serialNumber).catch(() => null)}
        />
      </div>

      {snapshot && (
        <KeyValueGrid
          rows={[
            ['Conexão (ao vivo)', snapshot.connectionType],
            ['IP (ao vivo)', snapshot.deviceIp],
            ['MAC (ao vivo)', snapshot.deviceMac],
            ['Interface (ao vivo)', snapshot.interfaceName],
            ['Latência (ms)', snapshot.pingLatencyMs],
            ['Download (kbps)', snapshot.downloadSpeedKbps],
            ['Upload (kbps)', snapshot.uploadSpeedKbps],
            ['Atualizado em', snapshot.lastUpdate]
          ]}
        />
      )}
    </div>
  )
}

export { NetworkDetail }
