import { useMemo, useState, type FC } from 'react'
import {
  IconAlertTriangle,
  IconBan,
  IconCheck,
  IconListDetails,
  IconSend,
  IconUserCheck,
  IconUserPlus
} from '@tabler/icons-react'
import { DataViewerComponent, SectionTitle } from '@/components/common'
import { useTheme } from '@/theme'
import {
  PLAN_ROW_DECISION,
  type IPlanBucket,
  type IPlanRow,
  type IResidentImportPlan,
  type PlanRowDecision
} from '../../types'
import {
  matchesRowFilter,
  matchesRowSearch,
  needsWhatsappConfirm,
  planEnrollsDirectly,
  plural,
  sharedSignals,
  sortPlanRows,
  type PlanCounts,
  type PlanRowFilter
} from '../helpers/plan-rows'
import { ConformanceSection } from './conformance-section'
import { FilterStatCard } from './filter-stat-card'
import { planRowColumns, sharedSignalsNote } from './plan-row-columns'
import { PlanRowFilters } from './plan-row-filters'
import { PlanRowActions } from './plan-row-actions'

interface PlanReviewProps {
  plan: IResidentImportPlan
  counts: PlanCounts
  looseCount: number
  kindNames: string[]
  groupsOpen: boolean
  onToggleGroups: (open: boolean) => void
  savingConformance: boolean
  onSaveConformance: (
    kindId: string
  ) => (buckets: IPlanBucket[], loose: string[]) => Promise<void>
  onDirtyChange: (kindId: string, dirty: boolean) => void
  onEdit: (row: IPlanRow) => void
  onDecide: (row: IPlanRow, decision: PlanRowDecision) => void
  onConfirmWhatsapp?: (row: IPlanRow) => void
  onConfirmWhatsappAll?: (rows: IPlanRow[]) => void
}

const PlanReview: FC<PlanReviewProps> = ({
  plan,
  counts,
  looseCount,
  kindNames,
  groupsOpen,
  onToggleGroups,
  savingConformance,
  onSaveConformance,
  onDirtyChange,
  onEdit,
  onDecide,
  onConfirmWhatsapp,
  onConfirmWhatsappAll
}) => {
  const { theme } = useTheme()
  const direct = planEnrollsDirectly(plan)

  const [filter, setFilter] = useState<PlanRowFilter>('all')
  const [search, setSearch] = useState('')

  const rows = useMemo(() => plan.rows ?? [], [plan])
  const conformance = useMemo(() => plan.conformance ?? [], [plan])

  const shared = useMemo(
    () => sharedSignals(rows, plan.report?.globalSignals),
    [rows, plan.report?.globalSignals]
  )

  const whatsappRows = useMemo(
    () =>
      rows.filter(
        (row) =>
          needsWhatsappConfirm(row) && row.decision !== PLAN_ROW_DECISION.Drop
      ),
    [rows]
  )

  const visibleRows = useMemo(
    () =>
      sortPlanRows(
        rows.filter(
          (row) =>
            matchesRowFilter(row, filter, shared, conformance) &&
            matchesRowSearch(row, search)
        )
      ),
    [rows, filter, search, shared, conformance]
  )

  const fields = useMemo(
    () =>
      planRowColumns(theme, {
        kindNames,
        showSheet: (plan.report?.sheets?.length ?? 0) > 1,
        shared,
        direct
      }),
    [theme, kindNames, plan.report?.sheets, shared, direct]
  )

  const toggleFilter = (value: PlanRowFilter) =>
    setFilter((current) => (current === value ? 'all' : value))

  const cards = [
    {
      key: 'all' as const,
      icon: <IconListDetails size={18} />,
      label: 'Linhas',
      value: plan.report?.total ?? rows.length,
      shown: true
    },
    {
      key: 'in' as const,
      icon: <IconCheck size={18} />,
      label: 'Entram',
      value: counts.goingIn,
      shown: true
    },
    {
      key: 'invite' as const,
      icon: <IconUserPlus size={18} />,
      label: direct ? 'Cadastrar' : 'Convidar',
      value: counts.invite,
      shown: true
    },
    {
      key: 'out' as const,
      icon: <IconBan size={18} />,
      label: 'Fora',
      value: counts.out,
      tone: counts.out ? ('error' as const) : undefined,
      shown: true
    },
    {
      key: 'existing' as const,
      icon: <IconUserCheck size={18} />,
      label: 'Já cadastrados',
      value: counts.existing,
      shown: counts.existing > 0
    },
    {
      key: 'invited' as const,
      icon: <IconSend size={18} />,
      label: 'Convite pendente',
      value: counts.invited,
      shown: counts.invited > 0
    },
    {
      key: 'loose' as const,
      icon: <IconAlertTriangle size={18} />,
      label: 'Sem grupo',
      value: looseCount,
      tone: 'warning' as const,
      shown: looseCount > 0
    }
  ]

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-3 md:flex md:flex-wrap">
          {cards
            .filter((card) => card.shown)
            .map((card) => (
              <FilterStatCard
                key={card.key}
                icon={card.icon}
                label={card.label}
                value={card.value}
                tone={card.tone}
                active={filter === card.key && card.key !== 'all'}
                onClick={() => {
                  toggleFilter(card.key)
                  if (card.key === 'loose') onToggleGroups(true)
                }}
              />
            ))}
        </div>

        <div
          className="flex flex-col gap-1 text-sm"
          style={{ color: theme.text.opacity }}
        >
          <span>
            {`${plural(counts.invite, 'pessoa', 'pessoas')} · ${plural(
              counts.invitePhones,
              'telefone',
              'telefones'
            )}`}
          </span>
          <span>
            {direct
              ? 'Já cadastrados e com convite pendente não são alterados.'
              : 'Já cadastrados não recebem convite nem são alterados.'}
          </span>
        </div>
      </section>

      <ConformanceSection
        conformance={conformance}
        open={groupsOpen}
        onToggle={() => onToggleGroups(!groupsOpen)}
        saving={savingConformance}
        onSave={onSaveConformance}
        onDirtyChange={onDirtyChange}
      />

      <section className="flex flex-col gap-3">
        <SectionTitle
          title={`Linhas (${rows.length})`}
          icon={<IconListDetails size={20} />}
        />

        <PlanRowFilters
          direct={direct}
          filter={filter}
          search={search}
          onFilter={setFilter}
          onSearch={setSearch}
          whatsappPending={whatsappRows.length}
          onConfirmWhatsappAll={
            onConfirmWhatsappAll && (() => onConfirmWhatsappAll(whatsappRows))
          }
        />

        {shared.length > 0 && (
          <span className="text-sm" style={{ color: theme.text.opacity }}>
            {`Em todas as linhas: ${sharedSignalsNote(shared)}.`}
          </span>
        )}

        <DataViewerComponent<IPlanRow>
          fields={fields}
          data={visibleRows}
          getRowKey={(row) => String(row.id)}
          paginated
          renderRowAction={(row) => (
            <PlanRowActions
              row={row}
              onEdit={onEdit}
              onDecide={onDecide}
              onConfirmWhatsapp={onConfirmWhatsapp}
            />
          )}
        />
      </section>
    </div>
  )
}

export { PlanReview }
