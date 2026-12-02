import {
  ProgressBar,
  StatusBadge,
  type DataTableColumn
} from '@/components/common'
import type { Theme } from '@/theme'
import {
  SYNC_BUCKETS,
  count,
  type HandlerView,
  type SyncBucket
} from '../helpers'

const MONO = { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }

/**
 * @returns a cor de cada grupo de estado na barra e na legenda
 */
export const bucketColors = (theme: Theme): Record<SyncBucket, string> => ({
  waiting: '#3B82F6',
  running: '#A855F7',
  retry: theme.text.warning ?? theme.decoration.main,
  exhausted: theme.text.error ?? theme.decoration.main,
  done: theme.border.secondary
})

export const handlerColumns = (
  theme: Theme
): DataTableColumn<HandlerView>[] => {
  const colors = bucketColors(theme)
  return [
    {
      id: 'handler',
      header: 'Handler',
      cell: (handler) => (
        <div className="flex min-w-0 flex-col items-start text-left">
          <span className="truncate text-sm font-semibold" style={MONO}>
            {handler.service}
          </span>
          <span className="text-xs" style={{ color: theme.text.opacity }}>
            {handler.origin}
          </span>
        </div>
      )
    },
    {
      id: 'modo',
      header: 'Modo',
      width: 190,
      cell: (handler) => <span className="text-sm">{handler.mode}</span>
    },
    {
      id: 'despacho',
      header: 'Quem despacha',
      width: 150,
      cell: (handler) => (
        <StatusBadge tone={handler.managed ? 'success' : 'default'} dot>
          {handler.dispatch}
        </StatusBadge>
      )
    },
    {
      id: 'itens',
      header: 'Itens por estado',
      width: 320,
      cell: (handler) => (
        <div className="flex w-full flex-col gap-1 text-left">
          {handler.buckets && (
            <ProgressBar
              variant="flat"
              height={8}
              segments={SYNC_BUCKETS.map((bucket) => ({
                value: handler.buckets?.[bucket.id] ?? 0,
                color: colors[bucket.id],
                label: bucket.label
              }))}
            />
          )}
          <span className="text-xs" style={{ color: theme.text.opacity }}>
            {handler.summary}
          </span>
        </div>
      )
    },
    {
      id: 'esgotados',
      header: 'Esgotados',
      width: 110,
      cell: (handler) => (
        <span
          className="text-sm font-semibold"
          style={{
            color: handler.exhausted ? theme.text.error : theme.text.opacity
          }}
        >
          {count(handler.exhausted)}
        </span>
      )
    },
    {
      id: 'anuncio',
      header: 'Último anúncio',
      width: 140,
      cell: (handler) => (
        <span
          className="text-sm"
          style={{
            color: handler.staleAnnounce
              ? theme.text.warning
              : theme.text.primary
          }}
        >
          {handler.announced}
        </span>
      )
    }
  ]
}
