import dayjs from 'dayjs'

/**
 * As datas que a tela de reservas repete.
 *
 * Ficam fora dos componentes porque a listagem e a trilha mostram os mesmos
 * valores: se cada um formatasse do seu jeito, a mesma reserva apareceria com
 * duas datas diferentes conforme onde se olha.
 */

export const formatRentDateTime = (value?: string | null) =>
  value ? dayjs(value).format('DD/MM/YYYY HH:mm:ss') : '-'

/** No cabeçalho o segundo não ajuda a ler a lista, e rouba largura da coluna. */
export const formatRentDateTimeShort = (value?: string | null) =>
  value ? dayjs(value).format('DD/MM/YY HH:mm') : '-'

/**
 * O atraso entre o fato e a chegada ao servidor.
 *
 * O tablet opera offline, então uma reserva pode ter acontecido horas antes de
 * aparecer aqui. Dizer isso evita a conclusão errada de que "a reserva não
 * existe" quando ela só ainda não sincronizou.
 */
export const syncHint = (startedAt: string, receivedAt: string) => {
  const minutes = Math.round(
    (new Date(receivedAt).getTime() - new Date(startedAt).getTime()) / 60000
  )

  if (minutes < 5) return 'Chegou ao servidor logo após acontecer'

  if (minutes < 60) return `Chegou ao servidor ${minutes} min depois do fato`

  return `Chegou ao servidor ${Math.round(minutes / 60)} h depois do fato — o equipamento estava sem rede`
}
