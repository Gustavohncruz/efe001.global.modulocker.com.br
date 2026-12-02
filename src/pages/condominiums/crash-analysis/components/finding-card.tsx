import type { FC } from 'react'
import { IconAlertTriangle } from '@tabler/icons-react'
import {
  Accordion,
  CodeBlock,
  EntityCard,
  JsonViewer,
  StatusBadge
} from '@/components/common'
import { useTheme } from '@/theme'
import type { ICrashFinding, ICrashFrame } from '../../types'
import {
  CATEGORY_LABELS,
  CATEGORY_TONES,
  SYMBOLS_STATUS_LABELS,
  formatDateTime
} from '../helpers'

interface FindingCardProps {
  data: ICrashFinding
}

const frameText = (frame: ICrashFrame) => {
  const where = frame.file ? `  ${frame.file}:${frame.line}` : ''
  const name = frame.function ?? frame.symbol ?? ''
  return `pc ${frame.pc}  ${frame.lib}  ${name}${where}`
}

const FindingCard: FC<FindingCardProps> = ({ data }) => {
  const { theme } = useTheme()
  const symbolsLabel = SYMBOLS_STATUS_LABELS[data.symbolsStatus]
  const hasDetails = Object.keys(data.details ?? {}).length > 0
  const sourceFrame = data.frames.find(
    (frame) =>
      !!data.sourceFile &&
      frame.line === data.sourceLine &&
      !!frame.file?.endsWith(data.sourceFile)
  )

  return (
    <div data-testid="crash-finding-card">
      <EntityCard
        icon={<IconAlertTriangle size={20} />}
        title={data.title}
        subtitle={
          <div
            className="mt-1 flex flex-wrap items-center gap-2 text-xs"
            style={{ color: theme.text.opacity }}
          >
            <StatusBadge tone={CATEGORY_TONES[data.category]} dot>
              {CATEGORY_LABELS[data.category] ?? data.category}
            </StatusBadge>
            {symbolsLabel && (
              <StatusBadge
                tone={
                  data.symbolsStatus === 'resolvido' ? 'success' : 'default'
                }
              >
                {symbolsLabel}
              </StatusBadge>
            )}
            <span>{formatDateTime(data.occurredAt)}</span>
            <span>{`Versão ${data.appVersion || '-'}`}</span>
            {data.process && <span>{data.process}</span>}
          </div>
        }
      >
        <div className="flex flex-col gap-3">
          {data.snippet && (
            <CodeBlock
              title={`${data.snippet.file}:${data.snippet.line}`}
              lines={data.snippet.lines}
              highlightLine={data.snippet.line}
              copyable
            />
          )}

          {data.frames.length > 0 && (
            <Accordion title={`Pilha da thread (${data.frames.length} frames)`}>
              <CodeBlock
                lines={data.frames.map((frame) => ({
                  number: frame.index,
                  text: frameText(frame)
                }))}
                highlightLine={sourceFrame?.index}
              />
            </Accordion>
          )}

          {hasDetails && (
            <Accordion title="Detalhes">
              <JsonViewer
                data={JSON.stringify(data.details)}
                highlight
                copyable
              />
            </Accordion>
          )}
        </div>
      </EntityCard>
    </div>
  )
}

export { FindingCard }
