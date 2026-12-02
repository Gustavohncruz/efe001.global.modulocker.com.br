import type { FC } from 'react'
import { Button } from '@/components/form'
import { SectionCard } from '@/pages/dashboard/components'
import { useDeviceConsoleStore } from '@/store'
import { CommandCard } from '../command-card'
import { DeviceSyncActions } from '../device-sync-actions'
import { RemoteShell } from '../remote-shell'
import type { DeviceTabProps } from './types'

const CommandsTab: FC<DeviceTabProps> = ({ data, onTab }) => {
  const { camera } = useDeviceConsoleStore()
  const rockchip = data.equipamento.camera?.rockchip ?? false

  return (
    <>
      <SectionCard
        title="Comandos"
        colunas={3}
        badge="tudo vai para o audit log"
      >
        <CommandCard
          risk="leitura"
          title="Ler rede agora"
          description="IP, MAC, interface, latência e velocidade, perguntados ao equipamento."
        >
          <Button
            label="Abrir"
            size="sm"
            variant="outline"
            onClick={() => onTab('conectividade')}
          />
        </CommandCard>
        <CommandCard
          risk="leitura"
          title="Camera check"
          description="Relatório da câmera: Rockchip, preview, /dev/video e decode."
        >
          <Button
            label="Abrir"
            size="sm"
            variant="outline"
            onClick={() => onTab('equipamento')}
          />
        </CommandCard>
        <CommandCard
          risk="acao"
          title="Reset da câmera"
          description="Corta a alimentação da câmera por alguns segundos; só em hardware Rockchip."
        >
          <Button
            label="Executar"
            size="sm"
            variant="outline"
            disabled={!rockchip}
            onClick={() => camera.setCameraResetOpen(true)}
          />
        </CommandCard>
        <CommandCard
          risk="acao"
          title="Normalizar violados"
          description="Limpa a violação dos boxes escolhidos; o resultado de cada box chega no sininho."
        >
          <Button
            label="Escolher boxes"
            size="sm"
            variant="outline"
            onClick={() => onTab('armario')}
          />
        </CommandCard>
        <div className="md:col-span-2">
          <CommandCard
            risk="destrutivo"
            title="Sincronizar destinatários"
            description="Reenvia os destinatários deste Modulocker; apagar unidades zera o cadastro no equipamento antes de reenviar."
          >
            <DeviceSyncActions serialNumber={data.serialNumber} />
          </CommandCard>
        </div>
      </SectionCard>

      <SectionCard title="Shell remoto">
        <div className="col-span-full min-w-0">
          <RemoteShell
            serialNumber={data.serialNumber}
            condominium={
              data.device.deviceData?.device.ownerDescription ?? undefined
            }
          />
        </div>
      </SectionCard>
    </>
  )
}

export { CommandsTab }
