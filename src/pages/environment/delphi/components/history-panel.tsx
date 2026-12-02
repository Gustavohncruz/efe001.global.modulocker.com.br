import { useMemo, type FC } from 'react'
import { IconDownload } from '@tabler/icons-react'
import { toast } from 'react-hot-toast'
import {
  DataTable,
  FilterDateRangeField,
  InfoBanner,
  Segmented,
  type DataTableColumn
} from '@/components/common'
import { Button } from '@/components/form'
import { fromYmd, toYmd } from '@/helpers/filters'
import { SectionCard } from '@/pages/dashboard/components'
import type { DelphiHistoryValue } from '@/pages/environment/types'
import {
  CATEGORY_LABELS,
  HISTORY_MAX_DAYS,
  HISTORY_TYPES,
  historyCell,
  historyFileName,
  historyPeriod,
  historyRowKey,
  isHistoryDateKey,
  serviceLabel
} from '../helpers'
import { ALL, useHistoryFilters } from '../hooks'
import {
  useServicesExportDelphiHistory,
  useServicesGetDelphiHistory
} from '../services'

const PAGE = 100
const WIDE = new Set(['text', 'evidence', 'title', 'reason', 'http', 'error'])

type Row = Record<string, DelphiHistoryValue>

interface HistoryPanelProps {
  hostId: string
  hostLabel: string
  services: string[]
}

const HistoryPanel: FC<HistoryPanelProps> = ({
  hostId,
  hostLabel,
  services
}) => {
  const { filters, setFilters } = useHistoryFilters()
  const { type, start, end, service, category, offset } = filters

  const period = useMemo(() => historyPeriod(start, end), [start, end])
  const tooLong = period.days > HISTORY_MAX_DAYS

  const query = {
    type,
    from: period.from,
    to: period.to,
    serviceName: service === ALL ? undefined : service,
    category: type === 'eventos' && category !== ALL ? category : undefined
  }

  const { history, loadingHistory, refreshingHistory } =
    useServicesGetDelphiHistory(
      hostId,
      tooLong ? undefined : { ...query, offset, limit: PAGE }
    )
  const fetchingHistory = loadingHistory || refreshingHistory
  const { exportCsv, exporting } = useServicesExportDelphiHistory()

  const columns = useMemo<DataTableColumn<Row>[]>(
    () =>
      (history?.columns ?? []).map((c) => ({
        id: c.key,
        header: c.label,
        width: WIDE.has(c.key) ? 360 : 140,
        cell: (row) => (
          <span
            className={`text-sm ${WIDE.has(c.key) ? 'break-words' : 'whitespace-nowrap'} ${isHistoryDateKey(c.key) ? 'font-mono' : ''}`}
          >
            {historyCell(c.key, row[c.key])}
          </span>
        )
      })),
    [history?.columns]
  )

  const onExport = () =>
    toast.promise(
      exportCsv(
        hostId,
        query,
        historyFileName(hostLabel, type, query.from, query.to)
      ),
      {
        loading: 'Exportando o CSV…',
        success: 'CSV exportado.',
        error: 'Não foi possível exportar o CSV.'
      }
    )

  const typeLabel = HISTORY_TYPES.find((t) => t.value === type)?.label ?? type

  return (
    <div className="flex flex-col gap-4 text-left">
      <SectionCard title="Histórico do ews038">
        <div className="col-span-full flex flex-col gap-3">
          <Segmented
            value={type}
            options={HISTORY_TYPES}
            onChange={(next) => setFilters({ type: next, category: ALL })}
          />
          <div className="flex flex-row flex-wrap items-end gap-3">
            <FilterDateRangeField
              label="Período"
              startPlaceholder="De"
              endPlaceholder="Até"
              startDate={fromYmd(start) ?? undefined}
              endDate={fromYmd(end) ?? undefined}
              onChange={(from, to) =>
                setFilters({
                  ...(from ? { start: toYmd(from) } : {}),
                  end: toYmd(to ?? undefined)
                })
              }
            />
            <Button
              label={exporting ? 'Exportando' : 'Exportar CSV'}
              variant="outline"
              icon={<IconDownload size={16} />}
              disabled={exporting || tooLong || !history?.total}
              onClick={onExport}
            />
          </div>
          <Segmented
            value={service}
            options={[
              { value: ALL, label: 'Todos os serviços' },
              ...services.map((name) => ({
                value: name,
                label: serviceLabel(name)
              }))
            ]}
            onChange={(next) => setFilters({ service: next })}
            variant="pills"
          />
          {type === 'eventos' && (
            <Segmented
              value={category}
              options={[
                { value: ALL, label: 'Todas as categorias' },
                ...Object.entries(CATEGORY_LABELS).map(([value, label]) => ({
                  value,
                  label
                }))
              ]}
              onChange={(next) => setFilters({ category: next })}
              variant="pills"
            />
          )}
          {tooLong && (
            <InfoBanner variant="error">
              O período vai até {HISTORY_MAX_DAYS} dias. Escolha um intervalo
              menor.
            </InfoBanner>
          )}
        </div>
      </SectionCard>

      <SectionCard
        title={typeLabel}
        badge={
          history
            ? `${history.total.toLocaleString('pt-BR')} registros`
            : undefined
        }
      >
        <div className="col-span-full">
          <DataTable
            data={tooLong ? [] : (history?.rows ?? [])}
            columns={columns}
            loading={fetchingHistory}
            minWidth={1100}
            getRowKey={(row, index) => historyRowKey(row) || `${offset + index}`}
            paginationInfo={
              history
                ? {
                    offset: history.offset,
                    limit: history.limit,
                    size: history.rows.length,
                    total: history.total
                  }
                : undefined
            }
            onPaginationChange={(next) => setFilters({ offset: next })}
            emptyMessage="Nada guardado no período."
          />
        </div>
      </SectionCard>
    </div>
  )
}

export { HistoryPanel }
