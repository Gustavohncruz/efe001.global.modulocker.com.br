import type { DeviceTone } from '../helpers'

export const numero = (value: number | null | undefined) =>
  value === null || value === undefined ? '-' : value.toLocaleString('pt-BR')

export const simNao = (
  value: boolean | null | undefined,
  sim: string,
  nao: string
) => (value === null || value === undefined ? '-' : value ? sim : nao)

/**
 * @param valor leitura do equipamento; ausente vira `neutro`
 * @param problema a leitura está fora do esperado
 * @param tom tom quando há problema
 */
export const tomDeEstado = (
  valor: boolean | null | undefined,
  problema: boolean,
  tom: 'atencao' | 'critico'
) => (problema ? tom : valor === null || valor === undefined ? 'neutro' : 'ok')

export const TOM_DO_BADGE: Record<
  DeviceTone,
  'success' | 'warning' | 'error' | 'default'
> = {
  ok: 'success',
  atencao: 'warning',
  critico: 'error',
  neutro: 'default'
}

export const rotuloDoBox = (box: { numero: number | null; tag: number }) =>
  box.numero === null || box.numero === box.tag
    ? `Box ${box.tag}`
    : `Box ${box.numero} (tag ${box.tag})`

export const notas = (linhas: (string | null | undefined)[]) =>
  linhas.filter(Boolean).join(' · ') || undefined

/**
 * @param fetchedAt instante da leitura de status
 * @returns o selo curto `leitura de DD/MM, HH:MM`; `undefined` sem leitura
 */
export const rotuloDaLeitura = (fetchedAt?: string) =>
  fetchedAt
    ? `leitura de ${new Date(fetchedAt).toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })}`
    : undefined
