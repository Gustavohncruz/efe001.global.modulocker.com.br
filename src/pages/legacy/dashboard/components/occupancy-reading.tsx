import type { FC } from 'react'
import dayjs from 'dayjs'
import { IconAlertTriangle } from '@tabler/icons-react'
import { relativeTime } from '@/pages/condominiums/resident-imports/helpers/relative-time'
import type { ILegacyDashboardKpis } from '@/pages/legacy/types'
import { useTheme } from '@/theme'

const STALE_HOURS = 24

const formatReading = (value: string) => dayjs(value).format('DD/MM [às] HH:mm')

interface OccupancyReadingProps {
  occupancy?: ILegacyDashboardKpis['occupancy']
  modulockersTotal?: number
}

const OccupancyReading: FC<OccupancyReadingProps> = ({
  occupancy,
  modulockersTotal
}) => {
  const { theme } = useTheme()

  const oldest = occupancy?.oldestReadingAt
  const newest = occupancy?.newestReadingAt

  if (!oldest || !newest) return <>Sem leitura de ocupação</>

  const stale = dayjs().diff(dayjs(oldest), 'hour') >= STALE_HOURS

  const reading =
    oldest === newest
      ? `Leitura de ${formatReading(newest)} (${relativeTime(newest)})`
      : `Leituras entre ${formatReading(oldest)} e ${formatReading(newest)}`

  const withReading = occupancy.modulockersWithReading
  const coverage =
    modulockersTotal && withReading < modulockersTotal
      ? ` · ${withReading} de ${modulockersTotal} modulockers com leitura`
      : ''

  return (
    <span
      className="inline-flex items-center gap-1"
      style={{ color: stale ? theme.text.secondary : undefined }}
    >
      {stale && <IconAlertTriangle size={14} />}
      {reading}
      {coverage}
    </span>
  )
}

export { OccupancyReading }
