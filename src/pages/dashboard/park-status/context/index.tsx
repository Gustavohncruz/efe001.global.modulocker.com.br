import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { ParkStatusContext } from './park-status-context'
import type { ParkStatusItem } from '../../types'

/**
 * Guarda os indicadores de parque que chegam por MQTT, fora das telas que os
 * leem: park-health e events montam e desmontam, e o valor precisa atravessar a
 * navegação entre elas. Não dispara requisição nem assina tópico — quem faz isso
 * é `notificationsMqttData`, para que só as telas do dashboard paguem por isso.
 *
 * O estado é só de memória, por decisão: telemetria persistida reabriria o
 * painel com contadores antigos pintados de crítico, e a UI não mostra a idade
 * do dado. Um `GET /parkstatus` repovoa os mesmos indicadores no mount.
 */
export const ParkStatusProvider = ({ children }: { children: ReactNode }) => {
  const [data, setState] = useState<ParkStatusItem[]>([])

  const setData = useCallback((values: ParkStatusItem[]) => {
    setState((current) => {
      const currentNetworkIssue = current?.find(
        (item) => item?.type === 'NetworkIssue'
      )
      const newNetworkIssue = values?.find(
        (item) => item?.type === 'NetworkIssue'
      )

      // Uma instabilidade de rede já contabilizada não é zerada por uma carga
      // seguinte que venha com 0: o valor anterior é mantido até chegar outro
      // maior que zero. Regra herdada da store, preservada na migração.
      if (
        currentNetworkIssue &&
        currentNetworkIssue?.sumary?.affectedCount > 0 &&
        newNetworkIssue?.sumary?.affectedCount === 0
      ) {
        return [
          ...(values?.filter((item) => item?.type !== 'NetworkIssue') ?? []),
          currentNetworkIssue
        ]
      }

      return values
    })
  }, [])

  const value = useMemo(() => ({ data, setData }), [data, setData])

  return (
    <ParkStatusContext.Provider value={value}>
      {children}
    </ParkStatusContext.Provider>
  )
}
