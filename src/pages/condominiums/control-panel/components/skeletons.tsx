import type { FC } from 'react'
import { useTheme } from '@/theme'

// Mesmo template de colunas do BoxesStatus, para o skeleton alinhar igual.
const GRID_COLS =
  'minmax(72px,0.7fr) minmax(64px,0.7fr) minmax(80px,0.8fr) minmax(110px,1fr) minmax(110px,1fr) minmax(100px,1fr) minmax(140px,1.3fr) 36px'

/** Skeleton dos cards de estatísticas (ControlPanelStats). */
const ControlPanelStatsSkeleton: FC = () => {
  const { theme } = useTheme()

  return (
    <div className="flex flex-wrap gap-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="flex min-w-[150px] flex-1 animate-pulse flex-col gap-3 rounded-xl border p-4"
          style={{
            backgroundColor: theme.background.primary,
            borderColor: theme.border.secondary
          }}
        >
          <div className="flex items-center gap-2">
            <div
              className="h-4 w-4 rounded"
              style={{ backgroundColor: theme.border.secondary }}
            />
            <div
              className="h-3 w-20 rounded"
              style={{ backgroundColor: theme.border.secondary }}
            />
          </div>
          <div
            className="h-8 w-14 rounded"
            style={{ backgroundColor: theme.border.secondary }}
          />
        </div>
      ))}
    </div>
  )
}

/** Skeleton do grid de status dos boxes (BoxesStatus). */
const BoxesStatusSkeleton: FC = () => {
  const { theme } = useTheme()

  const block = theme.border.secondary

  return (
    <div
      className="flex animate-pulse flex-col overflow-hidden rounded-xl border"
      style={{
        backgroundColor: theme.background.secondary,
        borderColor: theme.border.secondary
      }}
    >
      {/* Cabeçalho: título + "atualizado em" + refresh */}
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-2">
          <div
            className="h-5 w-5 rounded"
            style={{ backgroundColor: block }}
          />
          <div
            className="h-4 w-32 rounded"
            style={{ backgroundColor: block }}
          />
        </div>
        <div className="flex items-center gap-3">
          <div
            className="h-3 w-40 rounded"
            style={{ backgroundColor: block }}
          />
          <div
            className="h-8 w-8 rounded-full"
            style={{ backgroundColor: block }}
          />
        </div>
      </div>

      <div className="overflow-hidden">
        <div className="min-w-[820px]">
          {/* Cabeçalho da grade */}
          <div
            className="grid gap-3 px-4 py-3"
            style={{
              gridTemplateColumns: GRID_COLS,
              backgroundColor: theme.background.primary
            }}
          >
            {Array.from({ length: 7 }).map((_, i) => (
              <div
                key={i}
                className="h-3 rounded"
                style={{ backgroundColor: block, width: `${50 + ((i * 13) % 40)}%` }}
              />
            ))}
            <span />
          </div>

          {/* Linhas */}
          {Array.from({ length: 6 }).map((_, r) => (
            <div
              key={r}
              className="grid items-center gap-3 px-4 py-4"
              style={{
                gridTemplateColumns: GRID_COLS,
                borderTop: `1px solid ${theme.border.secondary}`
              }}
            >
              <div className="h-3 w-8 rounded" style={{ backgroundColor: block }} />
              <div className="h-3 w-6 rounded" style={{ backgroundColor: block }} />
              <div className="h-3 w-8 rounded" style={{ backgroundColor: block }} />
              <div className="h-3 w-12 rounded" style={{ backgroundColor: block }} />
              <div className="h-5 w-20 rounded-full" style={{ backgroundColor: block }} />
              <div className="h-5 w-16 rounded-full" style={{ backgroundColor: block }} />
              <div className="h-5 w-24 rounded-full" style={{ backgroundColor: block }} />
              <div className="ml-auto h-4 w-4 rounded" style={{ backgroundColor: block }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export { BoxesStatusSkeleton, ControlPanelStatsSkeleton }
