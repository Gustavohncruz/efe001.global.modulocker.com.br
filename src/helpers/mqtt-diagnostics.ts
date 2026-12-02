type MqttEventKind =
  | 'connecting'
  | 'connect'
  | 'reconnect'
  | 'offline'
  | 'close'
  | 'error'
  | 'revive'
  | 'teardown'
  | 'hidden'
  | 'visible'

interface MqttLogEntry {
  at: number
  kind: MqttEventKind
  detail?: string
}

interface MqttDiagnosticsSummary {
  connected: boolean
  observedMs: number
  connectedMs: number
  uptime: string
  drops: number
  reconnects: number
  errors: number
  currentSessionMs: number | null
  longestSessionMs: number | null
  shortestSessionMs: number | null
  averageSessionMs: number | null
  lastDropAt: string | null
  entries: { at: string; kind: MqttEventKind; detail?: string }[]
}

const MAX_ENTRIES = 500
const MAX_SESSIONS = 500
const DEBUG_KEY = 'ML-MQTT-DEBUG'

const state = {
  entries: [] as MqttLogEntry[],
  startedAt: null as number | null,
  connectedSince: null as number | null,
  connectedMs: 0,
  sessions: [] as number[],
  drops: 0,
  reconnects: 0,
  errors: 0,
  lastDropAt: null as number | null,
}

const isDebugEnabled = () => {
  try {
    return localStorage.getItem(DEBUG_KEY) === '1'
  } catch {
    return false
  }
}

const closeSession = (at: number) => {
  if (state.connectedSince === null) return

  const duration = at - state.connectedSince
  state.connectedMs += duration
  state.sessions.push(duration)
  if (state.sessions.length > MAX_SESSIONS) state.sessions.shift()
  state.connectedSince = null
  state.drops += 1
  state.lastDropAt = at
}

/**
 * @param kind evento do ciclo de vida da conexão MQTT
 * @param detail texto livre correlacionado ao evento (url, mensagem de erro)
 */
export const logMqttEvent = (kind: MqttEventKind, detail?: string) => {
  const at = Date.now()
  state.startedAt ??= at

  if (kind === 'connect') {
    if (state.connectedSince === null) state.connectedSince = at
  } else if (kind === 'offline' || kind === 'close' || kind === 'teardown') {
    closeSession(at)
  }

  if (kind === 'reconnect') state.reconnects += 1
  if (kind === 'error') state.errors += 1

  state.entries.push({ at, kind, detail })
  if (state.entries.length > MAX_ENTRIES) state.entries.shift()

  if (isDebugEnabled()) {
    console.info(`[mqtt] ${new Date(at).toISOString()} ${kind}`, detail ?? '')
  }
}

const average = (values: number[]) =>
  values.length
    ? Math.round(values.reduce((total, value) => total + value, 0) / values.length)
    : null

/**
 * @returns métricas acumuladas da conexão MQTT desde o carregamento da página,
 * com a janela dos últimos eventos já formatada para leitura no console
 */
export const mqttDiagnostics = (): MqttDiagnosticsSummary => {
  const now = Date.now()
  const observedMs = state.startedAt ? now - state.startedAt : 0
  const currentSessionMs =
    state.connectedSince === null ? null : now - state.connectedSince
  const connectedMs = state.connectedMs + (currentSessionMs ?? 0)
  const sessions = [...state.sessions, ...(currentSessionMs ? [currentSessionMs] : [])]

  return {
    connected: state.connectedSince !== null,
    observedMs,
    connectedMs,
    uptime: observedMs
      ? `${((connectedMs / observedMs) * 100).toFixed(2)}%`
      : '—',
    drops: state.drops,
    reconnects: state.reconnects,
    errors: state.errors,
    currentSessionMs,
    longestSessionMs: sessions.length
      ? sessions.reduce((max, value) => (value > max ? value : max), sessions[0])
      : null,
    shortestSessionMs: sessions.length
      ? sessions.reduce((min, value) => (value < min ? value : min), sessions[0])
      : null,
    averageSessionMs: average(sessions),
    lastDropAt: state.lastDropAt ? new Date(state.lastDropAt).toISOString() : null,
    entries: state.entries.map(({ at, kind, detail }) => ({
      at: new Date(at).toISOString(),
      kind,
      detail,
    })),
  }
}

/**
 * @param enabled quando informado, liga ou desliga o log no console; sem
 * argumento apenas devolve o estado atual
 * @returns `true` se o log verboso está ativo
 */
export const setMqttDebug = (enabled?: boolean) => {
  if (enabled !== undefined) {
    try {
      if (enabled) localStorage.setItem(DEBUG_KEY, '1')
      else localStorage.removeItem(DEBUG_KEY)
    } catch {
      /* empty */
    }
  }
  return isDebugEnabled()
}

declare global {
  interface Window {
    __mqttDiag?: typeof mqttDiagnostics
    __mqttDebug?: typeof setMqttDebug
  }
}

if (typeof window !== 'undefined') {
  window.__mqttDiag = mqttDiagnostics
  window.__mqttDebug = setMqttDebug
}

export type { MqttEventKind, MqttDiagnosticsSummary }
