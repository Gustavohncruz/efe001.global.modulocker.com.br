import { useMemo, type FC } from 'react'
import { IconWifi, IconWifiOff } from '@tabler/icons-react'
import type { IStatusHistory, StatusBridges } from '@/pages/legacy/types'
import { useTheme } from '@/theme'

const busStats = {
  rx: 0,
  tx: 0,
  errorRate: 0,
  errors: 0
}

const IconStatus: FC<{ status: number }> = ({ status }) => {
  const { theme } = useTheme()
  return (
    <div className="flex flex-col items-start gap-0.5">
      {status ? (
        <IconWifi size={22} style={{ color: theme.text.success }} />
      ) : (
        <IconWifiOff size={22} style={{ color: theme.text.error }} />
      )}
      <div className="flex text-sm font-medium">
        {status ? 'Online' : 'Offline'}
      </div>
    </div>
  )
}

const ModuleInfo: FC<{ label: number }> = ({ label }) => {
  const { isMobile } = useTheme()
  return (
    <div className="flex flex-col">
      <div className="text-sm font-medium">{isMobile ? 'Mód.' : 'Módulo'}</div>
      <div className="text-md text-right font-semibold">
        {label === 0 ? '-' : label}
      </div>
    </div>
  )
}

const ModuleDataFlow: FC<{
  stats: {
    rx: number
    tx: number
    errorRate: number
    errors: number
  }
}> = ({ stats }) => {
  const { theme, isMobile } = useTheme()
  const formatNumber = (num: number): string => num.toLocaleString('pt-BR')
  const data = [
    {
      label: isMobile ? 'Err.' : 'Taxa de Erro',
      value: `${stats.errorRate.toFixed(2).replace('.', ',')}%`
    },
    {
      label: 'TX',
      value: formatNumber(stats.tx) ?? 0
    },
    {
      label: 'RX',
      value: formatNumber(stats.rx) ?? 0
    }
  ]
  return (
    <>
      <div className="flex flex-col gap-0.5">
        {data.map((item, idx) => (
          <div className="flex justify-between gap-2.5" key={idx}>
            <div className="text-xs" style={{ color: theme.text.opacity }}>
              {item.label}
            </div>
            <div className="text-right text-xs">{item.value}</div>
          </div>
        ))}
      </div>
    </>
  )
}

const Container: FC<{
  address: number
  online: number
  hasBusStats: boolean
  modules: StatusBridges[]
}> = ({ address, online, hasBusStats, modules }) => {
  const { theme } = useTheme()
  return (
    <div
      className="flex min-h-32 w-30 flex-col items-center justify-between rounded-lg border p-2 md:w-36"
      style={{ borderColor: theme.border.secondary }}
    >
      <div className="flex w-full items-center justify-between">
        <div>
          <IconStatus status={online} />
        </div>
        <div>
          <ModuleInfo label={address} />
        </div>
      </div>
      {hasBusStats && (
        <div style={{ width: '100%' }}>
          <ModuleDataFlow
            stats={
              modules.find((mod) => mod.address === address)?.bus_stats ??
              busStats
            }
          />
        </div>
      )}
    </div>
  )
}

const Modules = ({ data }: { data: IStatusHistory }) => {
  const hasBusStats = useMemo(
    () =>
      data
        ? data?.results?.bridges?.some(
            (bridge: StatusBridges) =>
              bridge?.bus_stats?.errorRate !== undefined
          )
        : false,
    [data]
  )

  const modules: StatusBridges[] = useMemo(
    () =>
      data
        ? data?.results?.bridges?.map((bridge: StatusBridges) => bridge)
        : [],
    [data]
  )

  if (modules?.length) {
    return (
      <div className="flex flex-wrap gap-2">
        {modules?.map(({ address, online }, idx) => (
          <Container
            key={idx}
            address={address}
            online={online}
            hasBusStats={hasBusStats}
            modules={modules}
          />
        ))}
      </div>
    )
  }
  return (
    <Container
      address={0}
      online={0}
      hasBusStats={hasBusStats}
      modules={modules}
    />
  )
}

export { Modules }
