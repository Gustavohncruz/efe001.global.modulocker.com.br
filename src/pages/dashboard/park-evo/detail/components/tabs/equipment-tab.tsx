import type { FC } from 'react'
import { KeyValueGrid } from '@/components/common'
import { ChartCard, SectionCard } from '@/pages/dashboard/components'
import { CameraDetail } from '../camera-detail'
import { EquipmentSection } from '../equipment-section'
import { rotuloDaLeitura } from '../../helpers'
import type { DeviceTabProps } from './types'

const EquipmentTab: FC<DeviceTabProps> = ({ data, onTab }) => {
  const { equipamento, atual, status } = data
  const leitura = rotuloDaLeitura(status.statusSnapshot?.fetchedAt)

  return (
    <>
      <EquipmentSection
        equipamento={equipamento}
        fallback={{
          appVersion: atual?.appVersion ?? null,
          connectionKind: atual?.connectionKind ?? null,
          carrier: atual?.carrier ?? null,
          iccid: atual?.iccid ?? null
        }}
        loading={status.loadingStatus}
        leitura={leitura}
        onNetwork={() => onTab('conectividade')}
      />

      <SectionCard title="Ficha técnica" badge={leitura}>
        <div className="col-span-full min-w-0">
          <ChartCard title="Software e hardware">
            <KeyValueGrid
              rows={[
                ['APK', equipamento.apk ?? atual?.appVersion],
                ['Banco', equipamento.banco],
                ['Android', equipamento.android.versao],
                ['SDK', equipamento.android.sdk],
                ['Build do Android', equipamento.android.build],
                ['Fabricante', equipamento.hardware.fabricante],
                ['Modelo', equipamento.hardware.modelo],
                ['Placa', equipamento.hardware.placa],
                ['Produto', equipamento.hardware.produto],
                ['Arquitetura', equipamento.hardware.arquitetura],
                ['Build number', equipamento.hardware.buildNumber],
                ['Firmware da controladora', equipamento.controladora.versao],
                ['Placa da controladora', equipamento.controladora.placa],
                ['Build da controladora', equipamento.controladora.build],
                ['Firmware da fonte', equipamento.fonte.versao],
                ['Slot do firmware da fonte', equipamento.fonte.slot]
              ]}
            />
          </ChartCard>
        </div>
      </SectionCard>

      <SectionCard
        title="Câmera"
        badge={equipamento.camera?.rockchip ? 'Rockchip' : undefined}
      >
        <div className="col-span-full min-w-0">
          <ChartCard
            title="Estado da câmera"
            subtitle="Da última leitura de status; o camera check pergunta ao equipamento agora"
          >
            <CameraDetail
              serialNumber={data.serialNumber}
              camera={
                status.statusSnapshot?.payload?.camera as
                  | Record<string, unknown>
                  | undefined
              }
            />
          </ChartCard>
        </div>
      </SectionCard>
    </>
  )
}

export { EquipmentTab }
