import { useEffect, useRef } from 'react'
import { useMqttTopic } from '@/hooks/useMqtt'
import { useGetParkHealth } from '../services'

/**
 * Routing key AMQP 'parkhealth.notify' -> tópico MQTT 'parkhealth/notify'.
 *
 * A mensagem publicada nas transições é apenas um sinal; os dados continuam
 * vindo por HTTP — mesmo padrão dos logs de aplicação.
 */
export const parkHealthTopic = 'parkhealth/notify'

/**
 * Intervalo de revalidação como rede de segurança, caso o broker fique
 * indisponível ou uma mensagem se perca.
 */
const REFRESH_INTERVAL_MS = 60_000

/** KPIs do parque com atualização por MQTT + polling de segurança. */
export const useParkHealth = () => {
  const { data, isLoading, isFetched, error, mutate } = useGetParkHealth()

  // `useMqttTopic` já mantém o handler atualizado internamente, então a closure
  // inline pode fechar sobre o `mutate` do render corrente.
  useMqttTopic(parkHealthTopic, () => mutate())

  // O intervalo, esse sim, é criado uma única vez e precisa da ref para não
  // reiniciar o timer a cada render.
  const mutateRef = useRef(mutate)
  useEffect(() => {
    mutateRef.current = mutate
  })

  useEffect(() => {
    const timer = setInterval(() => mutateRef.current(), REFRESH_INTERVAL_MS)

    return () => clearInterval(timer)
  }, [])

  return { summary: data, isLoading, isFetched, error, refresh: mutate }
}
