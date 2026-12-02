import { useContext, useEffect, useRef } from 'react'
import { MQTTContext, type MQTTHandler } from '@/providers/mqtt-provider'

const useMQTTContext = () => {
  const context = useContext(MQTTContext)
  if (!context) {
    throw new Error('useMQTT must be used within an MQTTProvider')
  }
  return context
}

/**
 * Assina `topic` e chama `handler` a cada mensagem recebida nele.
 *
 * A entrega é por callback, síncrona, e não por um estado com a última
 * mensagem: várias PUBLISH podem chegar no mesmo frame websocket, e o
 * auto-batching do React descartaria todas menos a última. O `handler` também
 * só recebe mensagens deste tópico — antes cada consumidor recebia as de todos
 * e precisava filtrar na mão (quem esquecia, processava lixo).
 *
 * Não é preciso esperar a conexão nem memoizar o `handler`: passar `undefined`
 * em `topic` desativa a assinatura, e enquanto houver um tópico ativo o
 * provider mantém a conexão aberta.
 */
export const useMqttTopic = (
  topic: string | undefined,
  handler: MQTTHandler,
) => {
  const { subscribeTopic, acquire } = useMQTTContext()

  // O handler fica numa ref para que o consumidor possa passar uma closure
  // inline sem re-assinar o tópico a cada render. A atualização vai num efeito
  // (e não direto no corpo) porque escrever em ref durante o render é proibido.
  const handlerRef = useRef(handler)
  useEffect(() => {
    handlerRef.current = handler
  })

  useEffect(() => {
    if (!topic) return

    const release = acquire()
    const unsubscribe = subscribeTopic(topic, (message, receivedTopic) =>
      handlerRef.current(message, receivedTopic),
    )

    return () => {
      unsubscribe()
      release()
    }
  }, [topic, subscribeTopic, acquire])
}

/**
 * Estado da conexão MQTT. Apenas leitura — não abre conexão por si só; quem
 * mantém a conexão viva é `useMqttTopic`.
 */
export const useMQTT = () => {
  const { isConnected } = useMQTTContext()
  return { isConnected }
}
