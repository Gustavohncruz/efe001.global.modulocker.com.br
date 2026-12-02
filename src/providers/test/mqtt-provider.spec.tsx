import { act, render, waitFor } from '@testing-library/react'
import { MQTTProvider } from '../mqtt-provider'
import { useMqttTopic } from '@/hooks/useMqtt'

const connect = jest.fn()

jest.mock('mqtt', () => ({
  __esModule: true,
  default: {
    connect: (...args: unknown[]) => connect(...args),
  },
}))

jest.mock('@/services/authentication', () => ({
  refreshSession: jest.fn(),
}))

const mockState: { cfg: string | null; tk: string | null; rtk: null } = {
  cfg: 'cfg-ciphertext',
  tk: 'tk',
  rtk: null,
}

let mockBroker: { url: string; user: string; password: string } | null = {
  url: 'wss://broker.test',
  user: 'u',
  password: 'p',
}

jest.mock('@/store/app-data.store', () => ({
  appDataStore: Object.assign(
    (selector: (state: typeof mockState) => unknown) => selector(mockState),
    { getState: () => mockState },
  ),
  getBrokerAccess: () => mockBroker,
}))

/** Client MQTT falso, com os métodos que o provider usa. */
const createFakeClient = () => {
  const handlers: Record<string, ((...args: never[]) => void)[]> = {}
  return {
    connected: false,
    disconnecting: false,
    subscribe: jest.fn(),
    unsubscribe: jest.fn(),
    end: jest.fn(),
    reconnect: jest.fn(),
    removeAllListeners: jest.fn(),
    on(event: string, handler: (...args: never[]) => void) {
      ;(handlers[event] ??= []).push(handler)
      return this
    },
    emit(event: string, ...args: unknown[]) {
      handlers[event]?.forEach((h) => h(...(args as never[])))
    },
  }
}

/** Componente que assina `topic` e registra tudo que recebe em `onMessage`. */
const Consumer = ({
  topic,
  onMessage,
}: {
  topic: string
  onMessage?: (message: string, topic: string) => void
}) => {
  useMqttTopic(topic, (message, receivedTopic) =>
    onMessage?.(message, receivedTopic),
  )
  return null
}

const flush = () => act(async () => { await Promise.resolve() })

/** @param value estado a reportar em `document.visibilityState` */
const setVisibility = (value: 'visible' | 'hidden') => {
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    get: () => value,
  })
}

describe('MQTTProvider', () => {
  let client: ReturnType<typeof createFakeClient>

  beforeEach(() => {
    jest.clearAllMocks()
    jest.useFakeTimers()
    mockState.cfg = 'cfg-ciphertext'
    mockState.tk = 'tk'
    mockBroker = { url: 'wss://broker.test', user: 'u', password: 'p' }
    setVisibility('visible')
    client = createFakeClient()
    connect.mockImplementation(() => client)
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('não conecta enquanto nenhum consumidor estiver montado', async () => {
    render(<MQTTProvider><div /></MQTTProvider>)
    await flush()

    expect(connect).not.toHaveBeenCalled()
  })

  it('conecta quando um consumidor monta', async () => {
    render(
      <MQTTProvider>
        <Consumer topic="a/b" />
      </MQTTProvider>,
    )
    await flush()

    await waitFor(() => expect(connect).toHaveBeenCalledTimes(1))
    expect(connect).toHaveBeenCalledWith(
      'wss://broker.test',
      expect.objectContaining({ username: 'u', password: 'p' }),
    )
  })

  it('assina no broker os tópicos registrados ao conectar', async () => {
    render(
      <MQTTProvider>
        <Consumer topic="a/b" />
      </MQTTProvider>,
    )
    await flush()
    await waitFor(() => expect(connect).toHaveBeenCalled())

    act(() => {
      client.connected = true
      client.emit('connect')
    })

    expect(client.subscribe).toHaveBeenCalledWith(
      'a/b',
      { qos: 0 },
      expect.any(Function),
    )
  })

  it('reassina todos os tópicos após uma reconexão', async () => {
    render(
      <MQTTProvider>
        <Consumer topic="a/b" />
        <Consumer topic="c/d" />
      </MQTTProvider>,
    )
    await flush()
    await waitFor(() => expect(connect).toHaveBeenCalled())

    act(() => {
      client.connected = true
      client.emit('connect')
    })
    client.subscribe.mockClear()

    // Queda e volta da conexão.
    act(() => client.emit('offline'))
    act(() => client.emit('connect'))

    const resubscribed = client.subscribe.mock.calls.map((c) => c[0])
    expect(resubscribed).toEqual(expect.arrayContaining(['a/b', 'c/d']))
  })

  it('só desassina quando o último interessado no tópico sai', async () => {
    const { rerender } = render(
      <MQTTProvider>
        <Consumer topic="a/b" />
        <Consumer topic="a/b" />
      </MQTTProvider>,
    )
    await flush()
    await waitFor(() => expect(connect).toHaveBeenCalled())

    act(() => {
      client.connected = true
      client.emit('connect')
    })

    // Um dos dois desmonta: o tópico continua assinado.
    rerender(
      <MQTTProvider>
        <Consumer topic="a/b" />
      </MQTTProvider>,
    )
    expect(client.unsubscribe).not.toHaveBeenCalled()

    // O último sai: agora sim desassina.
    rerender(
      <MQTTProvider>
        <div />
      </MQTTProvider>,
    )
    expect(client.unsubscribe).toHaveBeenCalledWith(
      'a/b',
      expect.any(Function),
    )
  })

  it('mantém a conexão durante a janela de tolerância e encerra depois', async () => {
    const { rerender } = render(
      <MQTTProvider>
        <Consumer topic="a/b" />
      </MQTTProvider>,
    )
    await flush()
    await waitFor(() => expect(connect).toHaveBeenCalled())

    rerender(
      <MQTTProvider>
        <div />
      </MQTTProvider>,
    )

    // Ainda dentro da janela: conexão preservada (navegação entre telas MQTT).
    act(() => { jest.advanceTimersByTime(9_000) })
    expect(client.end).not.toHaveBeenCalled()

    act(() => { jest.advanceTimersByTime(2_000) })
    expect(client.end).toHaveBeenCalled()
  })

  it('encerra com DISCONNECT limpo, sem force', async () => {
    const { rerender } = render(
      <MQTTProvider>
        <Consumer topic="a/b" />
      </MQTTProvider>,
    )
    await flush()
    await waitFor(() => expect(connect).toHaveBeenCalledTimes(1))

    act(() => {
      client.connected = true
      client.emit('connect')
    })

    mockBroker = null
    mockState.cfg = null
    mockState.tk = null

    rerender(
      <MQTTProvider>
        <Consumer topic="a/b" />
      </MQTTProvider>,
    )
    await flush()

    expect(client.end).toHaveBeenCalledWith(false)
  })

  it('entrega todas as mensagens de uma rajada, sem descartar as intermediárias', async () => {
    const received: string[] = []

    render(
      <MQTTProvider>
        <Consumer topic="a/b" onMessage={(m) => received.push(m)} />
      </MQTTProvider>,
    )
    await flush()
    await waitFor(() => expect(connect).toHaveBeenCalled())

    act(() => {
      client.connected = true
      client.emit('connect')
    })

    // Vários PUBLISH no mesmo tick, como quando chegam no mesmo frame websocket.
    // Com o `payload` em estado, o auto-batching do React deixava passar só o
    // último — numa rajada de 5, o consumidor via 1.
    act(() => {
      for (let i = 1; i <= 5; i++) {
        client.emit('message', 'a/b', Buffer.from(`log-${i}`))
      }
    })

    expect(received).toEqual([
      'log-1',
      'log-2',
      'log-3',
      'log-4',
      'log-5',
    ])
  })

  it('entrega a cada consumidor apenas as mensagens do seu tópico', async () => {
    const fromA: string[] = []
    const fromC: string[] = []

    render(
      <MQTTProvider>
        <Consumer topic="a/b" onMessage={(m) => fromA.push(m)} />
        <Consumer topic="c/d" onMessage={(m) => fromC.push(m)} />
      </MQTTProvider>,
    )
    await flush()
    await waitFor(() => expect(connect).toHaveBeenCalled())

    act(() => {
      client.connected = true
      client.emit('connect')
    })

    act(() => {
      client.emit('message', 'a/b', Buffer.from('para-a'))
      client.emit('message', 'c/d', Buffer.from('para-c'))
    })

    expect(fromA).toEqual(['para-a'])
    expect(fromC).toEqual(['para-c'])
  })

  it('um handler que lança não impede os demais de receberem', async () => {
    const received: string[] = []
    const consoleError = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {})

    render(
      <MQTTProvider>
        <Consumer
          topic="a/b"
          onMessage={() => {
            throw new Error('boom')
          }}
        />
        <Consumer topic="a/b" onMessage={(m) => received.push(m)} />
      </MQTTProvider>,
    )
    await flush()
    await waitFor(() => expect(connect).toHaveBeenCalled())

    act(() => {
      client.connected = true
      client.emit('connect')
    })

    act(() => client.emit('message', 'a/b', Buffer.from('ok')))

    expect(received).toEqual(['ok'])
    consoleError.mockRestore()
  })
  it('mantém a conexão quando o refresh da sessão vem sem brokerAccess', async () => {
    const { rerender } = render(
      <MQTTProvider>
        <Consumer topic="a/b" />
      </MQTTProvider>,
    )
    await flush()
    await waitFor(() => expect(connect).toHaveBeenCalledTimes(1))

    act(() => {
      client.connected = true
      client.emit('connect')
    })

    mockBroker = null
    mockState.cfg = null

    rerender(
      <MQTTProvider>
        <Consumer topic="a/b" />
      </MQTTProvider>,
    )
    await flush()

    expect(client.end).not.toHaveBeenCalled()
    expect(connect).toHaveBeenCalledTimes(1)
  })

  it('derruba a conexão quando a sessão é encerrada', async () => {
    const { rerender } = render(
      <MQTTProvider>
        <Consumer topic="a/b" />
      </MQTTProvider>,
    )
    await flush()
    await waitFor(() => expect(connect).toHaveBeenCalledTimes(1))

    act(() => {
      client.connected = true
      client.emit('connect')
    })

    mockBroker = null
    mockState.cfg = null
    mockState.tk = null

    rerender(
      <MQTTProvider>
        <Consumer topic="a/b" />
      </MQTTProvider>,
    )
    await flush()

    expect(client.end).toHaveBeenCalled()
  })

  it('força a reconexão ao voltar para a aba com a conexão caída', async () => {
    render(
      <MQTTProvider>
        <Consumer topic="a/b" />
      </MQTTProvider>,
    )
    await flush()
    await waitFor(() => expect(connect).toHaveBeenCalled())

    act(() => {
      client.connected = true
      client.emit('connect')
    })

    act(() => {
      client.connected = false
      client.emit('close')
    })

    act(() => document.dispatchEvent(new Event('visibilitychange')))

    expect(client.reconnect).toHaveBeenCalledTimes(1)
  })

  it('não força reconexão quando a conexão já está de pé', async () => {
    render(
      <MQTTProvider>
        <Consumer topic="a/b" />
      </MQTTProvider>,
    )
    await flush()
    await waitFor(() => expect(connect).toHaveBeenCalled())

    act(() => {
      client.connected = true
      client.emit('connect')
    })

    act(() => document.dispatchEvent(new Event('visibilitychange')))

    expect(client.reconnect).not.toHaveBeenCalled()
  })
})
