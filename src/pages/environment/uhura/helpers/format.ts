/** "38 s", "4 min", "2 h", "6 d": a idade curta de uma pendência. */
export const age = (
  at: string | null | undefined,
  now = Date.now()
): string | null => {
  if (!at) return null
  const seconds = Math.max(0, Math.round((now - new Date(at).getTime()) / 1000))
  if (seconds < 60) return `${seconds} s`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  if (hours < 48) return `${hours} h`
  return `${Math.floor(hours / 24)} d`
}

export const plural = (n: number, one: string, many: string) =>
  `${n.toLocaleString('pt-BR')} ${n === 1 ? one : many}`

/** Número com separador de milhar; `null` vira "-", nunca zero. */
export const count = (n: number | null | undefined): string =>
  n === null || n === undefined ? '-' : n.toLocaleString('pt-BR')

/** Taxa por segundo com uma casa ("46,2"), duas abaixo de 1. */
export const rate = (value: number): string =>
  value.toLocaleString('pt-BR', {
    minimumFractionDigits: value < 1 ? 2 : 1,
    maximumFractionDigits: value < 1 ? 2 : 1
  })

/** "27/09 10:03:40": a primeira morte de uma mensagem do parking. */
export const deathStamp = (at: string | null): string => {
  if (!at) return '-'
  const date = new Date(at)
  if (Number.isNaN(date.getTime())) return at
  return `${date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })} ${date.toLocaleTimeString('pt-BR')}`
}

/** A fila do grupo e o parking dele, pela convenção do uhura-engine. */
export const queueName = (domain: string, group: string) =>
  `uhura.${domain}.${group}.q`

export const parkingQueue = (domain: string, group: string) =>
  `uhura.${domain}.${group}.parking.q`

/** O nome do arquivo exportado do parking, com o dia. */
export const exportFileName = (domain: string, group: string, now: Date) =>
  `${parkingQueue(domain, group).replace(/\./g, '-')}-${now.toISOString().slice(0, 10)}.json`
