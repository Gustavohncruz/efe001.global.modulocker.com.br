import { type FC, type ReactNode, useMemo } from 'react'
import dayjs from 'dayjs'
import { useTheme } from '@/theme'

type KeyValueRow = [label: string, value: string | number | null | undefined]

interface KeyValueGridProps {
  data?: Record<string, unknown>
  rows?: KeyValueRow[]
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const DATETIME_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z?$/

/** Formata valores conhecidos: datas ISO, corrente (mA→A) e tensão (mV→V). */
const handleValue = (key: string, value: unknown): string => {
  if (key === 'current')
    return `${(Number(value) / 1000).toFixed(1).replace('.', ',')} A`
  if (key === 'voltage')
    return `${(Number(value) / 1000).toFixed(1).replace('.', ',')} V`
  if (typeof value === 'string' && DATETIME_RE.test(value))
    return dayjs(value).format('DD/MM/YYYY HH:mm:ss')
  return String(value)
}

/** Converte um valor simples em texto exibível ('-' para vazio). */
const formatSimple = (key: string, value: unknown): string => {
  if (value === undefined) return 'undefined'
  if (value === null) return 'null'
  if (value === '') return '-'
  return handleValue(key, value)
}

interface RowProps {
  label: string
  index: number
  children: ReactNode
}

const Row: FC<RowProps> = ({ label, index, children }) => {
  const { theme } = useTheme()
  return (
    <div
      className="grid grid-cols-2 gap-2 rounded-md px-3 py-2"
      style={{
        backgroundColor:
          index % 2 === 0 ? 'transparent' : theme.background.primary
      }}
    >
      <span
        className="text-sm break-words"
        style={{ color: theme.text.opacity }}
      >
        {label}
      </span>
      <span
        className="text-right text-sm font-semibold break-words whitespace-pre-line"
        style={{ color: theme.text.primary }}
      >
        {children}
      </span>
    </div>
  )
}

/** Renderiza o valor de uma entrada: simples, objeto aninhado ou array. */
const renderValue = (key: string, value: unknown): ReactNode => {
  if (Array.isArray(value)) {
    if (!value.length) return '-'
    return (
      <div className="flex flex-col gap-1">
        {value.map((item, idx) =>
          isObject(item) ? (
            <NestedObject key={idx} index={idx} data={item} />
          ) : (
            <span key={idx}>
              [{idx}] {formatSimple(key, item)}
            </span>
          )
        )}
      </div>
    )
  }

  if (isObject(value)) return <NestedObject data={value} />

  return formatSimple(key, value)
}

const sortedEntries = (data: Record<string, unknown>) =>
  Object.entries(data).sort(([a], [b]) => a.localeCompare(b))

interface NestedObjectProps {
  data: Record<string, unknown>
  index?: number
}

const NestedObject: FC<NestedObjectProps> = ({ data, index }) => {
  const { theme } = useTheme()
  return (
    <div className="flex flex-col gap-0.5">
      {index !== undefined && (
        <span
          className="text-xs font-semibold"
          style={{ color: theme.text.success ?? theme.decoration.main }}
        >
          [{index}]
        </span>
      )}
      {sortedEntries(data).map(([k, v]) => (
        <div key={k} className="flex justify-between gap-2">
          <span style={{ color: theme.text.opacity }}>{k}</span>
          <span>{isObject(v) || Array.isArray(v) ? renderValue(k, v) : formatSimple(k, v)}</span>
        </div>
      ))}
    </div>
  )
}

/**
 * Mostrador de chave/valor reutilizável — lista as entradas de um objeto
 * (ordenadas), tratando valores aninhados, arrays e formatação de data/corrente.
 */
const rowValue = (value: KeyValueRow[1]) =>
  value === null || value === undefined || value === '' ? '-' : String(value)

const KeyValueGrid: FC<KeyValueGridProps> = ({ data, rows }) => {
  const { theme } = useTheme()

  const entries = useMemo(() => (data ? sortedEntries(data) : []), [data])

  if (rows)
    return (
      <div
        className="flex flex-col rounded-lg border p-2"
        style={{ borderColor: theme.border.secondary }}
      >
        {rows.map(([label, value], index) => (
          <Row key={label} label={label} index={index}>
            {rowValue(value)}
          </Row>
        ))}
      </div>
    )

  if (!entries.length)
    return (
      <div
        className="rounded-lg border p-4 text-center text-sm italic"
        style={{ borderColor: theme.border.secondary, color: theme.text.opacity }}
      >
        Sem dados disponíveis
      </div>
    )

  return (
    <div
      className="flex flex-col rounded-lg border p-2"
      style={{ borderColor: theme.border.secondary }}
    >
      {entries.map(([key, value], index) => (
        <Row key={key} label={key} index={index}>
          {renderValue(key, value)}
        </Row>
      ))}
    </div>
  )
}

export { KeyValueGrid }
export type { KeyValueRow }
