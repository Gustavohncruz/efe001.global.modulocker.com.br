export interface StateChange {
  occurredAt: string
  on: boolean
  previous: boolean | null
}

interface Faixa {
  x: string
  y: [number, number]
  fillColor: string
}

/**
 * @param changes transições em ordem cronológica; cada uma abre um período que
 *   se fecha na transição seguinte
 * @returns faixas prontas para o rangeBar, fechadas no fim da janela
 */
export const buildFaixas = (
  changes: StateChange[],
  label: string,
  from: string,
  to: string,
  ligado: string,
  desligado: string
): Faixa[] => {
  if (!changes.length) return []

  const fim = new Date(to).getTime()
  const primeiro = changes[0]
  const faixas: Faixa[] = []

  if (primeiro.previous !== null) {
    faixas.push({
      x: label,
      y: [new Date(from).getTime(), new Date(primeiro.occurredAt).getTime()],
      fillColor: primeiro.previous ? ligado : desligado
    })
  }

  changes.forEach((change, index) => {
    const inicio = new Date(change.occurredAt).getTime()
    const proximo = changes[index + 1]

    faixas.push({
      x: label,
      y: [inicio, proximo ? new Date(proximo.occurredAt).getTime() : fim],
      fillColor: change.on ? ligado : desligado
    })
  })

  return faixas
}
