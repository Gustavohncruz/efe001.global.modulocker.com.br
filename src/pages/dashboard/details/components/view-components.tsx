import type { FC } from 'react'
import { useTheme } from '@/theme'
import type { IEventsResponse } from '../../types'
import { TdItem } from '@/components/common'
import dayjs from 'dayjs'

const formatTimeSince = (date: string) => {
  const minutes = dayjs().diff(dayjs(date), 'minute')
  if (minutes < 60) return `${minutes}min`
  const hours = dayjs().diff(dayjs(date), 'hour')
  if (hours < 24) return `${hours}h`
  const days = dayjs().diff(dayjs(date), 'day')
  return `${days} ${days > 1 ? 'dias' : 'dia'}`
}

const CondominiumCard: FC<{ data: IEventsResponse }> = ({ data }) => {
  const { theme } = useTheme()
  return (
    <div
      className="rounded-xl border p-4 shadow-sm"
      style={{
        backgroundColor: theme.background.primary,
        borderColor: theme.border.secondary,
      }}
    >
      <div className="grid grid-cols-12 gap-2">
        <TdItem
          attribute={data.condo}
          value={`${data.dataType} há: ${formatTimeSince(data.throubleSince)}`}
          colProps="col-span-12 md:col-span-5"
        />
        <TdItem
          attribute={`Código: ${data.mlId.toString()}`}
          value={data.mlSn}
          colProps="col-span-6 md:col-span-4 code"
        />
        <TdItem
          attribute="Tempo de Instalação"
          value={
            data.installTime
              ? `${data.installTime} ${data.installTime > 1 ? 'meses' : 'mês'}`
              : '-'
          }
          colProps="col-span-6 md:col-span-3"
        />
      </div>
    </div>
  )
}

export { CondominiumCard }
