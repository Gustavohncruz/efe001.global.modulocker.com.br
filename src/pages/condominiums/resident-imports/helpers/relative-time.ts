import dayjs from 'dayjs'

/** Tempo relativo em PT, determinístico — o mesmo formato da tela de eventos. */
export const relativeTime = (date?: string): string => {
  if (!date) return ''

  const diff = Math.max(0, dayjs().diff(dayjs(date), 'second'))
  if (diff < 60) return `há ${diff}s`

  const min = Math.round(diff / 60)
  if (min < 60) return `há ${min} min`

  const hours = Math.round(min / 60)
  if (hours < 24) return `há ${hours} h`

  return `há ${Math.round(hours / 24)} d`
}
