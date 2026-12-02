import dayjs from 'dayjs'

/** Tipo de renderização que o campo pede na UI. */
export type EventFieldKind = 'text' | 'qr' | 'progress' | 'json'

export interface EventField {
  /** Chave original em `args`. */
  key: string
  /** Rótulo legível (PT). */
  label: string
  /** Valor já formatado como texto (usado no resumo do card e no export). */
  value: string
  /** Renderiza em fonte monoespaçada (seriais, versões, ids). */
  mono?: boolean
  /** Como a UI deve renderizar o valor. Default: 'text'. */
  kind?: EventFieldKind
  /** Valor cru — usado por QR (string do código), progress (0-100) e json. */
  raw?: unknown
}

const MONO = true

const bytes = (b: number): string => {
  if (!Number.isFinite(b)) return String(b)
  if (b < 1024) return `${b} B`
  if (b < 1048576) return `${(b / 1024).toFixed(1)} KB`
  if (b < 1073741824) return `${(b / 1048576).toFixed(1)} MB`
  return `${(b / 1073741824).toFixed(1)} GB`
}

const shortId = (v: unknown): string => {
  const s = String(v)
  return s.length > 14 ? `${s.slice(0, 8)}…${s.slice(-4)}` : s
}

const yesNo = (v: unknown): string => (v ? 'Sim' : 'Não')

/** Epoch (s ou ms) → data legível; demais valores passam direto. */
const epoch = (v: unknown): string => {
  const n = Number(v)
  if (!Number.isFinite(n) || n <= 0) return String(v)
  const ms = n < 1e12 ? n * 1000 : n
  const d = dayjs(ms)
  return d.isValid() ? d.format('DD/MM/YYYY HH:mm:ss') : String(v)
}

const millis = (v: unknown): string => {
  const n = Number(v)
  if (!Number.isFinite(n)) return String(v)
  return n >= 1000 ? `${(n / 1000).toFixed(n % 1000 ? 1 : 0)} s` : `${n} ms`
}

const prettifyKey = (k: string): string =>
  k
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/^./, (c) => c.toUpperCase())

type Def = {
  label: string
  fmt?: (v: unknown) => string
  mono?: boolean
  kind?: EventFieldKind
}

/**
 * Dicionário das chaves de `args` realmente emitidas pelo firmware. Cada chave
 * define rótulo, formatação e como renderizar.
 */
const KNOWN: Record<string, Def> = {
  version: { label: 'Versão', mono: MONO },
  from_version: { label: 'Versão anterior', mono: MONO },
  to_version: { label: 'Versão alvo', mono: MONO },
  expected_version: { label: 'Versão esperada', mono: MONO },
  firmware: { label: 'Firmware', mono: MONO },
  current: { label: 'Versão atual', mono: MONO },
  target: { label: 'Versão alvo', mono: MONO },
  target_slot: { label: 'Slot alvo' },
  tag: { label: 'Box', fmt: (v) => `#${v}` },
  box: { label: 'Box', fmt: (v) => `#${v}` },
  input: { label: 'Entrada' },
  slot: { label: 'Slot' },
  bridgeSlot: { label: 'Slot da ponte' },
  uniqueId: { label: 'ID único', mono: MONO },
  percent: { label: 'Progresso', kind: 'progress', fmt: (v) => `${v}%` },
  progress: { label: 'Progresso', kind: 'progress', fmt: (v) => `${v}%` },
  bytes: { label: 'Tamanho', fmt: (v) => bytes(Number(v)) },
  size: { label: 'Tamanho', fmt: (v) => bytes(Number(v)) },
  failures: { label: 'Falhas' },
  attempts: { label: 'Tentativas' },
  reason: { label: 'Motivo' },
  system_message: { label: 'Mensagem' },
  last_status: { label: 'Último status' },
  userId: { label: 'Usuário', mono: MONO, fmt: shortId },
  phone: { label: 'Telefone' },
  permissions: { label: 'Permissões' },
  procedure: { label: 'Procedimento', mono: MONO },
  code: { label: 'Código', mono: MONO },
  token: { label: 'Token', mono: MONO },
  counter: { label: 'Contador' },
  raw: { label: 'Conteúdo do QR', mono: MONO, kind: 'qr' },
  evcode: { label: 'Código EZVault', mono: MONO, kind: 'qr' },
  blobName: { label: 'Blob', mono: MONO },
  blobData: { label: 'Dados do blob', kind: 'json' },
  url: { label: 'URL', mono: MONO },
  port: { label: 'Porta' },
  usr: { label: 'Usuário' },
  password: { label: 'Senha', mono: MONO },
  text: { label: 'Texto lido', mono: MONO },
  filename: { label: 'Arquivo', mono: MONO },
  old_filename: { label: 'Arquivo anterior', mono: MONO },
  new_filename: { label: 'Novo arquivo', mono: MONO },
  scheduled_at: { label: 'Agendado para', fmt: epoch },
  type: { label: 'Tipo' },
  database: { label: 'Banco de dados', fmt: yesNo },
  config: { label: 'Configuração', fmt: yesNo },
  mode: { label: 'Modo' },
  delay_ms: { label: 'Atraso', fmt: millis },
  interval: { label: 'Duração', fmt: millis }
}

/** Normaliza `args` que possam vir como string JSON. */
export const normalizeArgs = (raw: unknown): unknown => {
  if (typeof raw !== 'string') return raw
  try {
    return JSON.parse(raw)
  } catch {
    return raw
  }
}

export const hasArgs = (raw: unknown): boolean => {
  const v = normalizeArgs(raw)
  if (v === null || v === undefined) return false
  if (typeof v === 'object') return Object.keys(v).length > 0
  return !!v
}

/**
 * Formatter contextual: dado o `args` de um evento, devolve a lista de campos
 * prontos para a UI (rótulo, valor formatado e modo de renderização).
 */
export const formatEventArgs = (rawArgs: unknown): EventField[] => {
  const args = normalizeArgs(rawArgs)
  if (!args || typeof args !== 'object') return []

  return Object.entries(args as Record<string, unknown>).map(([key, value]) => {
    const def = KNOWN[key]
    const isObject = value !== null && typeof value === 'object'

    if (def) {
      const text = isObject
        ? JSON.stringify(value)
        : def.fmt
          ? def.fmt(value)
          : String(value)
      return {
        key,
        label: def.label,
        value: text,
        mono: def.mono,
        kind: def.kind ?? (isObject ? 'json' : 'text'),
        raw: value
      }
    }

    return {
      key,
      label: prettifyKey(key),
      value: isObject ? JSON.stringify(value) : String(value),
      kind: isObject ? ('json' as const) : ('text' as const),
      raw: value
    }
  })
}

/** Resumo de uma linha (usado no card compacto) — "Box: #12 · Motivo: timeout". */
export const summarizeArgs = (rawArgs: unknown): string => {
  const fields = formatEventArgs(rawArgs)
  if (!fields.length) return 'Sem parâmetros adicionais'
  return fields
    .filter((f) => f.kind !== 'json')
    .map((f) => `${f.label}: ${f.value}`)
    .join('  ·  ')
}
