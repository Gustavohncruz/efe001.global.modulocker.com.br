import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
// `import type` é obrigatório aqui: qualquer import de valor de 'mqtt' no topo
// do módulo traria os ~356 KB da lib para o bundle inicial. O client real entra
// por `import('mqtt')` dinâmico, só quando alguém de fato precisa de MQTT.
import type { IClientOptions, MqttClient } from 'mqtt'
import { appDataStore, getBrokerAccess } from '@/store'
import { refreshSession } from '@/services/authentication'
import type { IBrokerAccess } from '@/pages/authentication/types'
import { logMqttEvent } from '@/helpers/mqtt-diagnostics'

type MQTTHandler = (message: string, topic: string) => void

interface MQTTContextValue {
  /**
   * Registra `handler` para as mensagens de `topic` e assina no broker se for
   * o primeiro interessado. Devolve a função que cancela o registro.
   */
  subscribeTopic: (topic: string, handler: MQTTHandler) => () => void
  isConnected: boolean
  /** Registra interesse em MQTT; devolve a função de liberação. */
  acquire: () => () => void
}

const MQTTContext = createContext<MQTTContextValue | null>(null)

/**
 * Janela de tolerância antes de derrubar a conexão quando o último consumidor
 * desmonta. Navegar entre duas telas de MQTT desmonta a origem antes de montar
 * o destino; sem isso, cada navegação faria um ciclo completo de
 * desconexão/reconexão (e nova negociação TLS) à toa.
 */
const DISCONNECT_GRACE_MS = 10_000

const buildOptions = (broker: IBrokerAccess): IClientOptions => ({
  clientId: `mqttjs_${Math.random().toString(16).substring(2, 8)}`,
  keepalive: 20,
  clean: true,
  reconnectPeriod: 4000,
  connectTimeout: 10000,
  rejectUnauthorized: false,
  protocolVersion: 4, // MQTT 3.1.1
  username: broker.user,
  password: broker.password,
})

const MQTTProvider = ({ children }: { children: ReactNode }) => {
  const [isConnected, setIsConnected] = useState(false)

  // Número de componentes montados que consomem MQTT. Enquanto for zero não há
  // conexão aberta — a maioria das telas da aplicação não usa MQTT.
  const [demand, setDemand] = useState(0)
  const [shouldConnect, setShouldConnect] = useState(false)

  const clientRef = useRef<MqttClient | null>(null)
  /**
   * Handlers registrados por tópico. Duas decisões importantes aqui:
   *
   * 1. É um registro por tópico, e não um contador. O modelo anterior guardava
   *    um único tópico, então com dois consumidores simultâneos só o último era
   *    lembrado — e numa reconexão os demais não eram reassinados, parando de
   *    receber mensagens em silêncio.
   * 2. A entrega é por callback, e não por um estado `payload` com a última
   *    mensagem. Aquele modelo perdia mensagens: várias PUBLISH podem chegar no
   *    mesmo frame websocket e o parser do mqtt.js as emite em sequência
   *    síncrona; com o auto-batching do React, só a última sobrevivia ao
   *    re-render. Numa rajada de 5 mensagens o consumidor via 1.
   */
  const handlersRef = useRef<Map<string, Set<MQTTHandler>>>(new Map())

  // Dados de acesso ao broker vêm do response do login (brokerAccess) e ficam
  // só em memória (criptografados), não persistidos — ver app-data.store.
  const cfg = appDataStore((state) => state.cfg)
  const tk = appDataStore((state) => state.tk)

  // cfg é o ciphertext: muda a cada setAppData (nonce aleatório) mesmo quando as
  // credenciais são as mesmas. Decriptamos e usamos url/user/password como deps
  // para não derrubar a conexão à toa — igual ao legado.
  //
  // Guardamos o último acesso válido em estado: `brokerAccess` é anulável na
  // resposta do login, e um refresh de sessão que venha sem ele zeraria o `cfg`
  // e derrubaria o socket de quem está na tela, sem caminho de volta. O
  // fallback vale só enquanto houver sessão: sem `tk` (logout ou troca de
  // conta) a credencial é descartada e a conexão cai junto, porque ela é da
  // sessão. Devolver `previous` quando nada mudou evita o re-render à toa.
  const [broker, setBroker] = useState<IBrokerAccess | null>(() =>
    appDataStore.getState().tk ? getBrokerAccess() : null,
  )

  useEffect(() => {
    if (!tk) {
      setBroker(null)
      return
    }

    const current = getBrokerAccess()
    if (!current?.url) return

    setBroker((previous) =>
      previous?.url === current.url &&
      previous?.user === current.user &&
      previous?.password === current.password
        ? previous
        : current,
    )
  }, [cfg, tk])

  // Bootstrap de sessão: renova a sessão ao recarregar a aplicação já
  // autenticada. Não é específico de MQTT — repopula tokens e loginStore —, mas
  // é o que garante um brokerAccess válido antes de qualquer conexão, já que o
  // cfg não é persistido.
  useEffect(() => {
    const isAuthRoute = window.location.pathname.startsWith('/authentication')
    if (isAuthRoute) return

    const { rtk } = appDataStore.getState()
    if (!rtk) return

    refreshSession()
  }, [])

  const acquire = useCallback(() => {
    setDemand((current) => current + 1)
    return () => setDemand((current) => current - 1)
  }, [])

  useEffect(() => {
    if (demand > 0) {
      setShouldConnect(true)
      return
    }

    const timer = setTimeout(() => setShouldConnect(false), DISCONNECT_GRACE_MS)
    return () => clearTimeout(timer)
  }, [demand])

  useEffect(() => {
    if (!shouldConnect || !broker?.url) return

    let disposed = false
    let client: MqttClient | null = null

    const handleUnload = () => client?.end(true)

    const start = async () => {
      // É aqui que os ~356 KB da lib entram — sob demanda, e uma única vez
      // (o browser cacheia o módulo).
      const { default: mqtt } = await import('mqtt')
      if (disposed) return

      logMqttEvent('connecting')
      client = mqtt.connect(broker.url, buildOptions(broker))
      clientRef.current = client

      client.on('connect', () => {
        if (disposed) return

        logMqttEvent('connect')
        setIsConnected(true)
        // Reassina tudo que estiver registrado: cobre tanto a conexão inicial
        // quanto as reconexões automáticas do cliente.
        for (const topic of handlersRef.current.keys()) {
          client?.subscribe(topic, { qos: 0 }, (error) => {
            if (error) console.error('MQTT subscribe error', topic, error)
          })
        }
      })
      client.on('message', (topic: string, message: Buffer) => {
        if (disposed) return

        const handlers = handlersRef.current.get(topic)
        if (!handlers?.size) return

        const text = message.toString()
        // Cópia defensiva: um handler pode se desregistrar durante o despacho.
        for (const handler of [...handlers]) {
          try {
            handler(text, topic)
          } catch (error) {
            console.error('MQTT handler error', topic, error)
          }
        }
      })
      client.on('error', (error) => {
        logMqttEvent('error', error?.message)
        console.error('MQTT error', error)
      })
      client.on('reconnect', () => {
        if (disposed) return

        logMqttEvent('reconnect')
        setIsConnected(false)
      })
      client.on('offline', () => {
        if (disposed) return

        logMqttEvent('offline')
        setIsConnected(false)
      })
      client.on('close', () => {
        if (disposed) return

        logMqttEvent('close')
        setIsConnected(false)
      })

      window.addEventListener('beforeunload', handleUnload)
    }

    start().catch((error) => console.error('MQTT connect error', error))

    return () => {
      disposed = true
      logMqttEvent('teardown')
      window.removeEventListener('beforeunload', handleUnload)
      // `end(false)` envia o DISCONNECT: sem ele o broker só liberaria a sessão
      // no timeout do keepalive, deixando conexão fantasma a cada logout ou
      // troca de credencial. Os listeners ficam — a guarda `disposed` já ignora
      // o que chegar — porque removê-los aqui cortaria o próprio fluxo de
      // encerramento do mqtt.js.
      client?.end(false)
      clientRef.current = null
      setIsConnected(false)
    }
    // Deps são os campos, não o objeto `broker`: ele é recriado a cada troca do
    // ciphertext `cfg`, e depender dele derrubaria a conexão sem necessidade.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shouldConnect, broker?.url, broker?.user, broker?.password])

  // Em aba de segundo plano o browser estrangula os timers: o PINGREQ do
  // keepalive atrasa, o broker fecha a conexão e o próprio timer de reconexão
  // do mqtt.js fica estrangulado junto. Ao voltar para a aba (ou ao voltar a
  // rede) forçamos a tentativa imediata, em vez de esperar o próximo tique.
  useEffect(() => {
    if (!shouldConnect) return

    const revive = () => {
      if (document.visibilityState !== 'visible') {
        logMqttEvent('hidden')
        return
      }

      logMqttEvent('visible')

      const client = clientRef.current
      if (!client || client.connected || client.disconnecting) return

      logMqttEvent('revive')
      client.reconnect()
    }

    document.addEventListener('visibilitychange', revive)
    window.addEventListener('online', revive)

    return () => {
      document.removeEventListener('visibilitychange', revive)
      window.removeEventListener('online', revive)
    }
  }, [shouldConnect])

  const subscribeTopic = useCallback((topic: string, handler: MQTTHandler) => {
    const registry = handlersRef.current
    let handlers = registry.get(topic)
    const isFirst = !handlers

    if (!handlers) {
      handlers = new Set()
      registry.set(topic, handlers)
    }
    handlers.add(handler)

    // Só assina no broker no primeiro interessado; se ainda não há conexão, o
    // handler de 'connect' assina tudo que estiver registrado.
    const client = clientRef.current
    if (isFirst && client?.connected) {
      client.subscribe(topic, { qos: 0 }, (error) => {
        if (error) console.error('MQTT subscribe error', topic, error)
      })
    }

    return () => {
      const current = handlersRef.current.get(topic)
      if (!current) return

      current.delete(handler)
      if (current.size > 0) return

      handlersRef.current.delete(topic)
      clientRef.current?.unsubscribe(topic, (error) => {
        if (error) console.error('MQTT unsubscribe error', topic, error)
      })
    }
  }, [])

  // Sem `payload` no contexto, o value só muda quando a conexão cai ou volta —
  // e não a cada mensagem recebida.
  const value = useMemo<MQTTContextValue>(
    () => ({ subscribeTopic, acquire, isConnected }),
    [subscribeTopic, acquire, isConnected],
  )

  return <MQTTContext.Provider value={value}>{children}</MQTTContext.Provider>
}

export { MQTTProvider, MQTTContext }
export type { MQTTContextValue, MQTTHandler }
