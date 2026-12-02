import { logMqttEvent, mqttDiagnostics, setMqttDebug } from '../mqtt-diagnostics'

describe('mqttDiagnostics', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    jest.setSystemTime(new Date('2026-01-01T00:00:00Z'))
  })

  afterEach(() => {
    jest.useRealTimers()
    setMqttDebug(false)
  })

  const advance = (ms: number) =>
    jest.setSystemTime(new Date(Date.now() + ms))

  it('contabiliza a sessão em curso como tempo conectado', () => {
    logMqttEvent('connecting')
    logMqttEvent('connect')
    advance(30_000)

    const summary = mqttDiagnostics()

    expect(summary.connected).toBe(true)
    expect(summary.currentSessionMs).toBe(30_000)
    expect(summary.drops).toBe(0)
  })

  it('conta uma queda só uma vez quando offline e close chegam juntos', () => {
    const before = mqttDiagnostics().drops

    logMqttEvent('connect')
    advance(10_000)
    logMqttEvent('offline')
    logMqttEvent('close')

    expect(mqttDiagnostics().drops).toBe(before + 1)
  })

  it('não conta queda quando a conexão nunca chegou a subir', () => {
    const before = mqttDiagnostics().drops

    logMqttEvent('connecting')
    logMqttEvent('close')
    logMqttEvent('close')

    expect(mqttDiagnostics().drops).toBe(before)
  })

  it('não registra a url do broker nos eventos', () => {
    logMqttEvent('connecting')

    const details = mqttDiagnostics().entries.map((entry) => entry.detail)

    expect(details.some((detail) => detail?.includes('wss://'))).toBe(false)
  })

  it('mantém o buffer de eventos limitado', () => {
    for (let index = 0; index < 700; index += 1) logMqttEvent('reconnect')

    expect(mqttDiagnostics().entries.length).toBeLessThanOrEqual(500)
  })
})
