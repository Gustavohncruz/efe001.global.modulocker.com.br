import type { FC } from 'react'
import { useTheme } from '@/theme'
import { formatTime, progressLines } from '../helpers'

interface InstallProgressProps {
  log: string | null
  updatedAt: string | null
  live?: boolean
}

const InstallProgress: FC<InstallProgressProps> = ({
  log,
  updatedAt,
  live = false
}) => {
  const { theme } = useTheme()
  const lines = progressLines(log)

  if (!lines.length)
    return (
      <span className="text-xs" style={{ color: theme.text.opacity }}>
        {live ? 'Aguardando o primeiro retorno da máquina' : 'Sem andamento'}
      </span>
    )

  return (
    <div className="flex flex-col gap-1.5 text-left">
      <ol className="m-0 flex list-none flex-col gap-0.5 p-0 font-mono text-xs">
        {lines.map((line, index) => {
          const last = live && index === lines.length - 1
          return (
            <li
              key={index}
              className={last || line.error ? 'font-semibold' : undefined}
              style={{
                color: line.error
                  ? theme.text.error
                  : last
                    ? undefined
                    : theme.text.opacity
              }}
            >
              {line.time && <span className="mr-2">{line.time}</span>}
              {line.text}
            </li>
          )
        })}
      </ol>
      {updatedAt && (
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          atualizado às {formatTime(updatedAt)}
        </span>
      )}
    </div>
  )
}

export { InstallProgress }
