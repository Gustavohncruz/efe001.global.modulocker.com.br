import type { FC } from 'react'
import { IconBox } from '@tabler/icons-react'
import { EmptyState, SkeletonBlock } from '@/components/common'
import { ChartCard, SectionCard } from '@/pages/dashboard/components'
import { useDeviceConsoleStore } from '@/store'
import { BoxSizes } from '../box-sizes'
import { BoxesPanel } from '../boxes-panel'
import { LockerStatus } from '../locker-status'
import { rotuloDaLeitura } from '../../helpers'
import { LockerKpis } from './locker-kpis'
import type { DeviceTabProps } from './types'

const LockerTab: FC<DeviceTabProps> = (props) => {
  const { data } = props
  const { selection, box } = useDeviceConsoleStore()
  const { status, cadastro, deliveries } = data
  const disponibilidade =
    deliveries.deliveryStats?.boxesAvailable?.payload?.items?.find(
      (item) => item?.serialNumber === data.serialNumber
    )
  const leitura = rotuloDaLeitura(status.statusSnapshot?.fetchedAt)

  return (
    <>
      <SectionCard title="Armário" colunas={6} badge={leitura}>
        <LockerKpis {...props} />
      </SectionCard>

      <SectionCard title="Desenho do armário">
        <div className="col-span-full min-w-0">
          <ChartCard
            title="Módulos"
            subtitle="Cadastro do equipamento pintado pela última leitura; clique num box para abrir"
          >
            {cadastro.loadingModulocker || status.loadingStatus ? (
              <SkeletonBlock className="h-64 animate-pulse rounded" />
            ) : cadastro.modulocker?.modules?.length ? (
              <LockerStatus
                modules={cadastro.modulocker.modules}
                boxes={data.boxesDaLeitura}
                selected={selection.selectedTags}
                onBoxClick={box.openBox}
              />
            ) : (
              <EmptyState
                message="Sem módulos no cadastro deste Modulocker"
                icon={<IconBox size={32} />}
              />
            )}
          </ChartCard>
        </div>
      </SectionCard>

      <SectionCard
        title="Livres por tamanho"
        colunas={5}
        badge="livres / total"
      >
        <BoxSizes
          total={disponibilidade?.total}
          available={disponibilidade?.available}
          loading={deliveries.loadingDeliveryStats}
        />
      </SectionCard>

      <SectionCard title="Boxes" badge={leitura}>
        <div className="col-span-full min-w-0">
          {status.loadingStatus ? (
            <SkeletonBlock className="h-40 animate-pulse rounded-[13px]" />
          ) : (
            <BoxesPanel
              serialNumber={data.serialNumber}
              boxes={[...data.boxesDaLeitura].sort(
                (a, b) => (a.numero ?? a.tag) - (b.numero ?? b.tag)
              )}
            />
          )}
        </div>
      </SectionCard>
    </>
  )
}

export { LockerTab }
