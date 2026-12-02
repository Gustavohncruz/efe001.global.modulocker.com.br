import type { FC } from 'react'
import { ChartCard, SectionCard } from '@/pages/dashboard/components'
import { BatteryChart } from '../../../components'
import { formatVolts } from '../../../helpers'
import { PowerKpis } from './power-kpis'
import type { DeviceTabProps } from './types'

const PowerTab: FC<DeviceTabProps> = (props) => {
  const { data } = props

  return (
    <SectionCard title="Energia e hardware" colunas={5}>
      <PowerKpis {...props} />
      <div className="col-span-full min-w-0">
        <ChartCard
          title="Bateria"
          subtitle={`Tensão mínima sob carga a cada teste; ponto vermelho é teste reprovado. Nas leituras: mínima ${formatVolts(data.resumo?.tensaoMinima ?? null)}, média ${formatVolts(data.resumo?.tensaoMedia ?? null)}`}
        >
          <BatteryChart
            points={data.battery.batteryData}
            loading={data.battery.loadingBattery}
          />
        </ChartCard>
      </div>
    </SectionCard>
  )
}

export { PowerTab }
