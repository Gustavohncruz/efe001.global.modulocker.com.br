import type { CSSProperties, FC, ReactNode } from 'react'
import { Divider } from '@/components/common'
import { useTheme } from '@/theme'
import { Container } from './container'

interface BlockProps {
  className?: string
  style?: CSSProperties
}

/** Bloco cinza base de todos os skeletons desta tela. */
const Block: FC<BlockProps> = ({ className = '', style }) => {
  const { theme } = useTheme()
  return (
    <div
      className={`rounded ${className}`}
      style={{ backgroundColor: theme.border.secondary, ...style }}
    />
  )
}

/** Skeleton do cabeçalho (TransactionHeader): dados, chips e observação. */
const TransactionHeaderSkeleton: FC = () => (
  <div className="flex w-full animate-pulse flex-col gap-2 overflow-hidden text-left">
    <div className="grid grid-cols-12 items-start gap-2">
      {[
        'col-span-6 md:col-span-2',
        'col-span-6 md:col-span-3',
        'col-span-6 md:col-span-4',
        'col-span-8 md:col-span-2',
        'col-span-4 md:col-span-1'
      ].map((colProps, i) => (
        <div key={i} className={`flex flex-col gap-2 ${colProps}`}>
          <Block className="h-2.5 w-16" />
          <Block className="h-4 w-3/4" />
          <Block className="h-2.5 w-1/2 opacity-50" />
        </div>
      ))}
    </div>

    <Divider />

    <div className="flex flex-wrap gap-2">
      {[112, 108, 84, 76, 68, 104, 80].map((width, i) => (
        <Block key={i} className="h-6" style={{ width }} />
      ))}
    </div>

    <Block className="mt-3 h-3 w-56 opacity-50" />
  </div>
)

interface SkeletonLinesProps {
  lineCount?: number
}

/** Skeleton da timeline do histórico (TransactionHistory). */
const TransactionHistorySkeleton: FC<SkeletonLinesProps> = ({
  lineCount = 6
}) => {
  const { theme } = useTheme()

  return (
    <div className="mt-3 flex animate-pulse flex-col gap-4">
      {Array.from({ length: lineCount }).map((_, i) => (
        <div key={i} className="flex gap-3">
          <div className="flex flex-col items-center">
            <Block className="h-4 w-4 rounded-full" />
            {i < lineCount - 1 && (
              <div
                className="mt-1 w-px flex-1"
                style={{ backgroundColor: theme.border.secondary }}
              />
            )}
          </div>
          <div className="flex flex-1 flex-col gap-1.5 pb-1">
            <div className="flex items-center justify-between gap-3">
              <Block
                className="h-3.5"
                style={{ width: `${40 + ((i * 17) % 30)}%` }}
              />
              <Block className="h-3 w-24 opacity-50" />
            </div>
            <Block
              className="h-2.5 opacity-50"
              style={{ width: `${55 + ((i * 13) % 25)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

/** Skeleton dos cards de mensagem enviada (TransactionMessage). */
const TransactionMessagesSkeleton: FC<SkeletonLinesProps> = ({
  lineCount = 2
}) => {
  const { theme } = useTheme()

  return (
    <div className="flex animate-pulse flex-col gap-3">
      {Array.from({ length: lineCount }).map((_, i) => (
        <div
          key={i}
          className="rounded-xl border p-3"
          style={{ borderColor: theme.border.secondary }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Block className="h-5 w-5" />
              <div className="flex flex-col gap-1">
                <Block className="h-3 w-40" />
                <Block className="h-2 w-24 opacity-50" />
              </div>
            </div>
            <Block className="h-4 w-16" />
          </div>

          <div className="mt-3 flex items-start gap-3">
            <Block className="h-[90px] w-[90px] shrink-0 rounded-md" />
            <div className="flex flex-1 flex-col gap-3">
              <div
                className="min-h-20 rounded-md border p-2.5"
                style={{
                  borderColor: theme.border.secondary,
                  backgroundColor: theme.background.primary
                }}
              >
                <div className="flex flex-col gap-1.5">
                  <Block className="h-2.5 w-full opacity-50" />
                  <Block className="h-2.5 w-11/12 opacity-50" />
                  <Block className="h-2.5 w-2/3 opacity-50" />
                </div>
              </div>
              <div
                className="flex items-center justify-between rounded-md border p-2.5"
                style={{
                  borderColor: theme.border.secondary,
                  backgroundColor: theme.background.primary
                }}
              >
                <Block className="h-4 w-32" />
                <Block className="h-4 w-4" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

interface TransactionDetailsSkeletonProps {
  /** Ação real desenhada no lugar do placeholder — o `RefreshButton` girando. */
  actions?: ReactNode
}

/** Skeleton da tela inteira de detalhes, no mesmo layout do conteúdo real. */
const TransactionDetailsSkeleton: FC<TransactionDetailsSkeletonProps> = ({
  actions
}) => (
  <>
    <div className="flex w-full flex-col gap-2">
      <TransactionHeaderSkeleton />
      <div className="flex justify-end">
        {actions ?? <Block className="h-8 w-8 animate-pulse rounded-full" />}
      </div>
    </div>

    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <Container>
        <Block className="h-3 w-40 animate-pulse" />
        <TransactionHistorySkeleton />
      </Container>

      <Container>
        <Block className="mb-3 h-3 w-40 animate-pulse" />
        <TransactionMessagesSkeleton />
      </Container>
    </div>
  </>
)

export {
  TransactionDetailsSkeleton,
  TransactionHeaderSkeleton,
  TransactionHistorySkeleton,
  TransactionMessagesSkeleton
}
