import type { FC } from 'react'
import { IconBattery2 } from '@tabler/icons-react'
import { KpiItem } from '@/pages/dashboard/components'
import {
  PARK_EVO_FILTERS,
  formatBytes,
  formatRatio,
  formatSkew,
  formatVolts,
  mvParaVolts,
  storagePercent
} from '../../../helpers'
import { numero, simNao, tomDeEstado } from '../../helpers'
import type { DeviceTabProps } from './types'

interface PowerKpisProps extends Omit<DeviceTabProps, 'onTab'> {
  compact?: boolean
}

const PowerKpis: FC<PowerKpisProps> = ({ data, onDetail, compact }) => {
  const { atual, ultimoTeste, bateriaConectada } = data
  const loading = data.device.loadingDetail
  const disco = atual ? storagePercent(atual) : null
  const confere = (filtro: keyof typeof PARK_EVO_FILTERS) =>
    !!atual && PARK_EVO_FILTERS[filtro].matches(atual)

  return (
    <>
      <KpiItem
        label="Bateria"
        value={simNao(bateriaConectada, 'Conectada', 'Desconectada')}
        tone={tomDeEstado(
          bateriaConectada,
          bateriaConectada === false,
          'critico'
        )}
        icon={<IconBattery2 size={21} />}
        loading={data.status.loadingStatus}
        note={
          bateriaConectada === null
            ? undefined
            : `${formatVolts(data.tensaoBateria)} · carga ${data.correnteCarga === null ? '-' : `${numero(data.correnteCarga)} mA`}`
        }
      />
      <KpiItem
        label="Último teste de bateria"
        value={
          ultimoTeste ? (ultimoTeste.passed ? 'Aprovado' : 'Reprovado') : '-'
        }
        tone={tomDeEstado(
          ultimoTeste?.passed,
          ultimoTeste?.passed === false,
          'critico'
        )}
        loading={data.battery.loadingBattery}
        note={
          ultimoTeste
            ? `${formatVolts(mvParaVolts(ultimoTeste.minBatteryMv))} · mínimo ${formatVolts(mvParaVolts(ultimoTeste.minPassMv))}`
            : `nenhum em ${data.dias} dias`
        }
        {...(data.battery.batteryData.length
          ? { onClick: () => onDetail('bateria'), hint: 'Detalhes' }
          : {})}
      />
      <KpiItem
        label="Rede AC"
        value={simNao(atual?.semRedeAc, 'Ausente', 'Presente')}
        tone={tomDeEstado(
          atual?.semRedeAc,
          atual?.semRedeAc === true,
          'critico'
        )}
        loading={loading}
      />
      <KpiItem
        label="Disco livre"
        value={formatBytes(atual?.storageFreeBytes ?? null)}
        tone={tomDeEstado(
          disco === null ? null : true,
          confere('disco-baixo'),
          'atencao'
        )}
        loading={loading}
        note={
          disco === null
            ? undefined
            : `de ${formatBytes(atual?.storageTotalBytes ?? null)}`
        }
      />
      <KpiItem
        label="Relógio"
        value={formatSkew(atual?.clockSkewSeconds ?? null)}
        tone={tomDeEstado(
          atual?.clockSkewSeconds == null ? null : true,
          confere('relogio-desviado') || confere('sem-hora-automatica'),
          'atencao'
        )}
        loading={loading}
        note={simNao(atual?.autoTimeEnabled, 'hora automática', 'hora manual')}
      />
      {!compact && (
        <>
          <KpiItem
            label="Fonte"
            value={simNao(atual?.powerAlive, 'Respondendo', 'Sem resposta')}
            tone={tomDeEstado(
              atual?.powerAlive,
              confere('fonte-muda'),
              'critico'
            )}
            loading={loading}
          />
          <KpiItem
            label="Barramento"
            value={formatRatio(atual?.moduleMaxRxTxRatio ?? null)}
            tone={tomDeEstado(
              atual?.moduleMaxRxTxRatio == null ? null : true,
              confere('barramento-ruidoso'),
              'atencao'
            )}
            loading={loading}
            note="retransmissão do pior módulo"
          />
          <KpiItem
            label="Bridges offline"
            value={atual?.modulosOffline ?? '-'}
            tone="critico"
            loading={loading}
          />
          <KpiItem
            label="Sensor de temperatura"
            value={simNao(
              atual?.sensorTemperaturaComErro,
              'Com erro',
              'Normal'
            )}
            tone={tomDeEstado(
              atual?.sensorTemperaturaComErro,
              atual?.sensorTemperaturaComErro === true,
              'atencao'
            )}
            loading={loading}
          />
          <KpiItem
            label="Versão do banco"
            value={atual?.dbVersion == null ? '-' : String(atual.dbVersion)}
            loading={loading}
          />
        </>
      )}
    </>
  )
}

export { PowerKpis }
