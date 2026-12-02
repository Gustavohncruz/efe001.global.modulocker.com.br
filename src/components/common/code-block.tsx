import type { FC } from 'react'
import { IconCopy } from '@tabler/icons-react'
import toast from 'react-hot-toast'
import { useTheme } from '@/theme'
import { IconButton } from './icon-button'
import { Tooltip } from './tooltip'

export interface CodeBlockLine {
  number: number
  text: string
}

interface CodeBlockProps {
  lines: CodeBlockLine[]
  title?: string
  highlightLine?: number
  copyable?: boolean
}

const CodeBlock: FC<CodeBlockProps> = ({
  lines,
  title,
  highlightLine,
  copyable = false
}) => {
  const { theme } = useTheme()

  const copy = () => {
    navigator.clipboard.writeText(lines.map((line) => line.text).join('\n'))
    toast.success('Conteúdo copiado!')
  }

  return (
    <div className="flex flex-col gap-1">
      {(title || copyable) && (
        <div className="flex items-center justify-between gap-2">
          <div
            className="truncate font-mono text-sm"
            style={{ color: theme.text.opacity }}
          >
            {title}
          </div>
          {copyable && (
            <Tooltip text="Copiar">
              <IconButton onClick={copy} aria-label="Copiar código">
                <IconCopy size={16} color={theme.text.secondary} />
              </IconButton>
            </Tooltip>
          )}
        </div>
      )}
      <pre
        className="max-h-[60vh] overflow-auto rounded-lg border py-2 font-mono text-sm leading-relaxed"
        style={{
          backgroundColor: theme.background.secondary,
          borderColor: theme.border.secondary,
          color: theme.text.primary,
          tabSize: 4
        }}
      >
        {lines.map((line) => {
          const highlighted = line.number === highlightLine

          return (
            <div
              key={line.number}
              data-highlighted={highlighted || undefined}
              className="flex min-w-max"
              style={
                highlighted
                  ? {
                      backgroundColor: `${theme.text.error}22`,
                      boxShadow: `inset 3px 0 0 ${theme.text.error}`
                    }
                  : undefined
              }
            >
              <span
                className="w-14 shrink-0 pr-3 text-right select-none"
                style={{
                  color: highlighted ? theme.text.error : theme.text.opacity
                }}
              >
                {line.number}
              </span>
              <span className="pr-3 whitespace-pre">{line.text || ' '}</span>
            </div>
          )
        })}
      </pre>
    </div>
  )
}

export { CodeBlock }
