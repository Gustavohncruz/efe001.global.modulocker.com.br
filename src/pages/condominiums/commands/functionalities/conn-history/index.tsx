import { useMemo, type FC } from 'react'
import dayjs from 'dayjs'
import ReactApexChart from 'react-apexcharts'
import type { ApexOptions } from 'apexcharts'
import { DataTable, KeyValueGrid } from '@/components/common'
import { Button } from '@/components/form'
import { FiltersProvider, useListingFilters } from '@/contexts/filters-context'
import { usePalette, useTheme } from '@/theme'
import { CommandPanel } from '../../components'
import { useServicesGetDeviceNetLog } from '../../services'
import type { INetworkLogRead } from '../../types'
import { networkLogColumns } from './network-log-columns'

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

const ConnHistoryContent: FC<{ serialNumber: string }> = ({ serialNumber }) => {
  // ApexCharts calcula gradientes e sombreamentos em runtime, então precisa de
  // valores de cor reais — `theme` só entrega referências a CSS custom properties.
  const palette = usePalette()
  const { isMobile } = useTheme()
  const { activeFilters } = useListingFilters()
  const {
    deviceNetLog,
    deviceNetLogInfo,
    getDeviceNetLog,
    loadingDeviceNetLog,
    refreshingDeviceNetLog
  } = useServicesGetDeviceNetLog(serialNumber, {
    offset: activeFilters.offset,
    limit: activeFilters.limit
  })

  const history: INetworkLogRead[] = useMemo(
    () => deviceNetLog ?? [],
    [deviceNetLog]
  )

  const sorted = useMemo(
    () =>
      [...history].sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      ),
    [history]
  )

  const categories = useMemo(
    () => sorted.map((entry) => dayjs(entry.createdAt).format('DD/MM HH:mm')),
    [sorted]
  )

  const series = useMemo(
    () => [
      {
        name: 'Download (kbps)',
        data: sorted.map((e) => Number(Number(e.downloadSpeed).toFixed(2)))
      },
      {
        name: 'Upload (kbps)',
        data: sorted.map((e) => Number(Number(e.uploadSpeed).toFixed(2)))
      },
      {
        name: 'Latência (ms)',
        data: sorted.map((e) => Number(e.pingLatencyMs))
      }
    ],
    [sorted]
  )

  const chartOptions = useMemo<ApexOptions>(
    () => ({
      chart: {
        type: 'line',
        toolbar: { show: false },
        background: 'transparent'
      },
      colors: [
        palette.decoration.main,
        palette.text.success ?? '#16a34a',
        '#f59e0b'
      ],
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
      yaxis: {
        labels: { style: { colors: palette.text.opacity } }
      },
      legend: { labels: { colors: palette.text.primary } },
      tooltip: { theme: 'dark' }
    }),
    [categories, palette]
  )

  const columns = useMemo(() => networkLogColumns(isMobile), [isMobile])

  const connectionInfo = useMemo(() => {
    if (history.length === 0) return null
    const uniqueOf = (key: keyof INetworkLogRead) =>
      Array.from(
        new Set(
          history
            .map((entry) => entry[key])
            .filter(
              (value) => value !== undefined && value !== null && value !== ''
            )
        )
      ).join(', ')
    return {
      'Tipo de Conexão': uniqueOf('connectionType'),
      Interface: uniqueOf('interfaceName'),
      IP: uniqueOf('ip'),
      MAC: uniqueOf('mac')
    }
  }, [history])

  return (
    <CommandPanel
      title="Histórico da Rede"
      loading={loadingDeviceNetLog}
      refreshing={refreshingDeviceNetLog}
      onAction={() => getDeviceNetLog()}
    >
      <div className="flex w-full flex-col gap-3">
        <Button
          label="Verificar Rede"
          variant="primary"
          fullWidth
          onClick={() => getDeviceNetLog()}
        />

        {history.length > 0 && (
          <Card title="GRÁFICO">
            <ReactApexChart
              options={chartOptions}
              series={series}
              type="line"
              height={320}
            />
          </Card>
        )}

        {connectionInfo && (
          <Card title="CONEXÃO">
            <KeyValueGrid data={connectionInfo} />
          </Card>
        )}

        <Card title="REGISTROS">
          <DataTable
            columns={columns}
            data={history}
            getRowKey={(entry) => entry.id}
            loading={loadingDeviceNetLog || refreshingDeviceNetLog}
            paginationInfo={deviceNetLogInfo}
            minWidth={520}
          />
        </Card>
      </div>
    </CommandPanel>
  )
}

const ConnHistory: FC<{ serialNumber: string }> = ({ serialNumber }) => (
  <FiltersProvider key={serialNumber} replaceHistory>
    <ConnHistoryContent serialNumber={serialNumber} />
  </FiltersProvider>
)

export { ConnHistory }
