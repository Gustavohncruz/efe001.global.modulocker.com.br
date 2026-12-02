import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'

export const DEVICE_TABS = [
  'visao',
  'armario',
  'encomendas',
  'conectividade',
  'energia',
  'equipamento',
  'eventos',
  'filas',
  'comandos'
] as const

export type DeviceTab = (typeof DEVICE_TABS)[number]

const isDeviceTab = (value: string | null): value is DeviceTab =>
  !!value && (DEVICE_TABS as readonly string[]).includes(value)

/**
 * @returns a aba ativa, guardada em `?aba=` para o link levar à mesma área, e
 * o `?detalhe=` aberto sobre ela
 */
export const useDeviceTab = () => {
  const [searchParams, setSearchParams] = useSearchParams()

  const aba = searchParams.get('aba')
  const tab: DeviceTab = isDeviceTab(aba) ? aba : 'visao'
  const detail = searchParams.get('detalhe')

  const setTab = useCallback(
    (next: DeviceTab) =>
      setSearchParams(
        (params) => {
          if (next === 'visao') params.delete('aba')
          else params.set('aba', next)
          params.delete('detalhe')
          return params
        },
        { replace: true }
      ),
    [setSearchParams]
  )

  const openDetail = useCallback(
    (key: string) =>
      setSearchParams(
        (params) => {
          params.set('detalhe', key)
          return params
        },
        { replace: true }
      ),
    [setSearchParams]
  )

  const closeDetail = useCallback(
    () =>
      setSearchParams(
        (params) => {
          params.delete('detalhe')
          return params
        },
        { replace: true }
      ),
    [setSearchParams]
  )

  return { tab, setTab, detail, openDetail, closeDetail }
}
