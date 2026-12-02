import { useMemo, useState, type FC, type ReactNode } from 'react'
import {
  IconAlertTriangle,
  IconClockPause,
  IconHourglass,
  IconPlayerPlay,
  IconRefreshAlert,
  IconRoute
} from '@tabler/icons-react'
import {
  DataTable,
  EmptyState,
  FilterButton,
  SkeletonCard
} from '@/components/common'
import { InputSearch } from '@/components/form'
import { KpiItem, SectionCard } from '@/pages/dashboard/components'
import { useTheme } from '@/theme'
import {
  SYNC_BUCKETS,
  filterHandlers,
  kpiTone,
  type HandlerFilter,
  type SyncablesView
} from '../helpers'
import { bucketColors, handlerColumns } from './handler-columns'
import { ProblemsBanner } from './problems-banner'

const kpiIcon: Record<string, ReactNode> = {
  'Aguardando a vez': <IconHourglass size={21} />,
  'Em execução': <IconPlayerPlay size={21} />,
  'Esperando retry': <IconClockPause size={21} />,
  Esgotados: <IconRefreshAlert size={21} />,
  'Despachados pelo gestor': <IconRoute size={21} />
}

interface SyncablesPanelProps {
  view: SyncablesView | null
  loading: boolean
}

const SyncablesPanel: FC<SyncablesPanelProps> = ({ view, loading }) => {
  const { theme } = useTheme()
  const [filter, setFilter] = useState<HandlerFilter>('todos')
  const [search, setSearch] = useState('')

  const columns = useMemo(() => handlerColumns(theme), [theme])
  const colors = useMemo(() => bucketColors(theme), [theme])
  const handlers = useMemo(
    () => (view ? filterHandlers(view.handlers, filter, search) : []),
    [view, filter, search]
  )

  if (loading && !view) return <SkeletonCard mode="section" />
  if (!view)
    return (
      <EmptyState
        message="Não foi possível ler o gestor de syncables."
        icon={<IconAlertTriangle size={32} />}
      />
    )

  return (
    <>
      <ProblemsBanner title={view.title} chips={view.chips} />

      <SectionCard title="Indicadores" colunas={5}>
        {view.kpis.map((kpi) => (
          <KpiItem
            key={kpi.name}
            label={kpi.name}
            value={kpi.value}
            note={kpi.note}
            tone={kpiTone[kpi.tone]}
            icon={kpiIcon[kpi.name]}
          />
        ))}
      </SectionCard>

      <SectionCard title="Handlers" badge={`${view.handlers.length} no total`}>
        <div className="col-span-full flex flex-col gap-3">
          <div className="flex flex-row flex-wrap items-center gap-2">
            <div className="w-full sm:w-72">
              <InputSearch
                placeholder="Buscar handler ou database"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            {view.filters.map((option) => (
              <FilterButton
                key={option.id}
                size="md"
                tone="tinted"
                active={filter === option.id}
                onClick={() => setFilter(option.id)}
              >
                {option.label} · {option.total}
              </FilterButton>
            ))}
          </div>

          {handlers.length ? (
            <DataTable
              data={handlers}
              paginated={false}
              minWidth={980}
              getRowKey={(handler) => handler.key}
              columns={columns}
            />
          ) : (
            <EmptyState message="Nenhum handler neste filtro." />
          )}

          <div
            className="flex flex-row flex-wrap gap-4 text-xs"
            style={{ color: theme.text.opacity }}
          >
            {SYNC_BUCKETS.map((bucket) => (
              <span
                key={bucket.id}
                className="inline-flex items-center gap-1.5"
              >
                <span
                  className="inline-block h-2.5 w-2.5 rounded-[3px]"
                  style={{ backgroundColor: colors[bucket.id] }}
                />
                {bucket.label}
              </span>
            ))}
          </div>
        </div>
      </SectionCard>
    </>
  )
}

export { SyncablesPanel }
