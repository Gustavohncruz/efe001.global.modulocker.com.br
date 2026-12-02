import { useEffect, useMemo, useState, type FC } from 'react'
import dayjs from 'dayjs'
import ReactApexChart from 'react-apexcharts'
import type { ApexOptions } from 'apexcharts'
import { usePalette, useTheme } from '@/theme'
import { OffsetPagination } from '@/components/common'
import { CommandPanel } from '../../components'
import { useServicesCommands } from '../../services'
import type { ICommandsPowerInfo } from '../../types'
import { BooleanScatter } from './boolean-scatter'
import { PowerCommandsList } from './power-commands-list'

const DEFAULT_LIMIT = 100

type PowerInfoEntry = ICommandsPowerInfo['response']['data'][number]

interface ChartSeries {
  key: keyof PowerInfoEntry
  label: string
  color: string
}

interface ChartConfig {
  id: string
  label: string
  series: ChartSeries[]
}

const CHARTS: ChartConfig[] = [
  {
    id: 'batteryMv',
    label: 'Tensão da Bateria (mV)',
    series: [{ key: 'batteryMv', label: 'Tensão (mV)', color: '#2563eb' }]
  },
  {
    id: 'current',
    label: 'Corrente (mA)',
    series: [
      { key: 'chargeMa', label: 'Carga (mA)', color: '#16a34a' },
      { key: 'dischargeMa', label: 'Descarga (mA)', color: '#f59e0b' }
    ]
  }
]

const PowerInfo: FC<{ serialNumber: string }> = ({ serialNumber }) => {
  const { theme } = useTheme()
  // ApexCharts calcula gradientes e sombreamentos em runtime, então precisa de
  // valores de cor reais — `theme` só entrega referências a CSS custom properties.
  const palette = usePalette()
  const { powerInfo, postPowerInfo, postPowerCommand, commandsLoading } =
    useServicesCommands()

  const [pagination, setPagination] = useState({
    offset: 0,
    limit: DEFAULT_LIMIT
  })

  const fetchPowerInfo = (params: { offset: number; limit: number }) => {
    setPagination(params)
    postPowerInfo({ serialNumber, ...params })
  }

  const records: PowerInfoEntry[] = useMemo(
    () => powerInfo?.response?.data ?? [],
    [powerInfo]
  )

  const sorted = useMemo(
    () =>
      [...records].sort(
        (a, b) =>
          new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      ),
    [records]
  )

  const categories = useMemo(
    () => sorted.map((entry) => dayjs(entry.timestamp).format('DD/MM HH:mm')),
    [sorted]
  )

  useEffect(() => {
    postPowerInfo({ serialNumber, ...pagination })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const paginationControl = records.length > 0 && (
    <OffsetPagination
      offset={pagination.offset}
      limit={pagination.limit}
      pageCount={records.length}
      loading={commandsLoading}
      onChange={fetchPowerInfo}
    />
  )

  const chartOptions = (label: string, colors: string[]): ApexOptions => ({
    chart: {
      type: 'line',
      toolbar: { show: false },
      background: 'transparent'
    },
    title: {
      text: label,
      style: { fontSize: '13px', color: palette.text.secondary }
    },
    colors,
    stroke: { curve: 'smooth', width: 2 },
    dataLabels: { enabled: false },
    grid: { borderColor: palette.border.primary, strokeDashArray: 3 },
    xaxis: {
      categories,
      labels: {
        rotate: -35,
        style: { fontSize: '9px', colors: palette.text.opacity }
      }
    },
    yaxis: { labels: { style: { colors: palette.text.opacity } } },
    legend: { labels: { colors: palette.text.primary } },
    tooltip: { theme: 'dark' }
  })

  return (
    <CommandPanel
      title="Informações da Fonte"
      loading={commandsLoading}
      onAction={() => fetchPowerInfo({ offset: 0, limit: pagination.limit })}
    >
      <div className="flex w-full flex-col gap-3">
        <PowerCommandsList
          serialNumber={serialNumber}
          loading={commandsLoading}
          postPowerCommand={postPowerCommand}
          onExecuted={() => postPowerInfo({ serialNumber, ...pagination })}
        />

        {records.length === 0 && (
          <div
            className="my-4 text-sm font-semibold"
            style={{ color: theme.text.secondary }}
          >
            Não há dados disponíveis, ou o dispositivo está desconectado.
          </div>
        )}

        {paginationControl}

        {sorted.length > 0 &&
          CHARTS.map(({ id, label, series }) => (
            <div
              key={id}
              className="rounded-xl border p-3 text-left"
              style={{
                borderColor: theme.border.secondary,
                backgroundColor: theme.background.primary
              }}
            >
              <ReactApexChart
                options={chartOptions(
                  label,
                  series.map((s) => s.color)
                )}
                series={series.map((s) => ({
                  name: s.label,
                  data: sorted.map((entry) => Number(entry[s.key] ?? 0))
                }))}
                type="line"
                height={240}
              />
            </div>
          ))}

        {records.length > 0 && <BooleanScatter records={sorted} />}

        {paginationControl}
      </div>
    </CommandPanel>
  )
}

export { PowerInfo }
