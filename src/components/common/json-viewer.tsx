import { useMemo, type FC, type ReactNode } from 'react'
import { IconCopy } from '@tabler/icons-react'
import toast from 'react-hot-toast'
import { useTheme } from '@/theme'
import { IconButton } from './icon-button'
import { Tooltip } from './tooltip'

interface JsonViewerProps {
  title?: string
  data: string
  /** Use quando o bloco precisa se ler como código: moldura, altura máxima e cor por token. */
  highlight?: boolean
  /** Use quando o conteúdo é grande o bastante para o usuário querer levá-lo para fora da tela. */
  copyable?: boolean
}

const TOKEN_REGEX =
  /("(?:\\.|[^"\\])*"\s*:)|("(?:\\.|[^"\\])*")|\b(true|false)\b|\b(null)\b|(-?\d+\.?\d*(?:[eE][+-]?\d+)?)/g

const JsonViewer: FC<JsonViewerProps> = ({
  title,
  data,
  highlight = false,
  copyable = false
}) => {
  const { theme } = useTheme()

  const formatted = useMemo(() => {
    try {
      const parsed = JSON.parse(data)
      return JSON.stringify(parsed, null, 2)
    } catch {
      return data
    }
  }, [data])

  const tokenColor: Record<string, { color?: string; italic?: boolean }> = {
    key: { color: theme.text.secondary },
    string: { color: theme.text.success },
    boolean: { color: theme.text.error },
    null: { color: theme.text.opacity, italic: true },
    number: { color: theme.text.warning }
  }

  const content = useMemo<ReactNode>(() => {
    if (!highlight) return formatted

    const nodes: ReactNode[] = []
    let lastIndex = 0
    let match: RegExpExecArray | null

    TOKEN_REGEX.lastIndex = 0

    while ((match = TOKEN_REGEX.exec(formatted)) !== null) {
      const [token, key, string, boolean, nullish, number] = match
      const kind = key
        ? 'key'
        : string
          ? 'string'
          : boolean
            ? 'boolean'
            : nullish
              ? 'null'
              : number
                ? 'number'
                : ''

      if (match.index > lastIndex)
        nodes.push(formatted.slice(lastIndex, match.index))

      const style = tokenColor[kind]

      nodes.push(
        <span
          key={`${kind}-${match.index}`}
          style={{
            color: style?.color,
            fontStyle: style?.italic ? 'italic' : undefined
          }}
        >
          {token}
        </span>
      )

      lastIndex = match.index + token.length
    }

    if (lastIndex < formatted.length) nodes.push(formatted.slice(lastIndex))

    return nodes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formatted, highlight])

  return (
    <div>
      {(title || copyable) && (
        <div className="flex items-center justify-between">
          <div className="uppercase text-sm" style={{ color: theme.text.opacity }}>
            {title}
          </div>
          {copyable && (
            <Tooltip text="Copiar">
              <IconButton
                onClick={() => {
                  navigator.clipboard.writeText(formatted)
                  toast.success('Conteúdo copiado!')
                }}
              >
                <IconCopy size={16} color={theme.text.secondary} />
              </IconButton>
            </Tooltip>
          )}
        </div>
      )}
      <pre
        className={
          highlight
            ? 'max-h-[60vh] overflow-auto rounded-lg border p-3 text-sm font-mono leading-relaxed whitespace-pre'
            : 'overflow-auto rounded-lg py-1 px-0 text-sm font-mono whitespace-pre'
        }
        style={{
          backgroundColor: theme.background.secondary,
          color: theme.text.primary,
          borderColor: highlight ? theme.border.secondary : undefined,
          tabSize: 2
        }}
      >
        {content}
      </pre>
    </div>
  )
}

export { JsonViewer }
