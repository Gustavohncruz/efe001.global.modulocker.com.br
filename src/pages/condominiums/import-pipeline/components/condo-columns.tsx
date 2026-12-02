import type { DataTableColumn } from '@/components/common'
import { StatusBadge } from '@/components/common'
import { Button } from '@/components/form'
import { MigrationStateBadge } from '@/pages/migrations/platform/components'
import type { Theme } from '@/theme'
import { formatCNPJ } from '@/utils'
import { MIGRATION_STATE } from '../../types'
import {
  SECTION_LABEL,
  STATE_LABEL,
  STATE_TONE,
  currentSectionOf,
  deliveryProgressOf,
  isImported,
  type ICondoEntry
} from '../helpers'

/**
 * @returns o que falta naquele condomínio em uma frase, para a lista dizer onde
 * está o trabalho sem abrir cada importação
 */
const pendingOf = (entry: ICondoEntry): string => {
  const { pipeline, state } = entry
  const counters = pipeline?.counters

  switch (state) {
    case MIGRATION_STATE.Blocked:
      return `${counters?.openBlockers ?? 0} bloqueio(s), ${counters?.openWarnings ?? 0} aviso(s)`

    case MIGRATION_STATE.ReadyToConfirm:
      return (counters?.openWarnings ?? 0) > 0
        ? `pronta para confirmar · ${counters?.openWarnings} aviso(s)`
        : 'pronta para confirmar'

    case MIGRATION_STATE.WaitingDevice:
      return 'armário sem resposta na análise'

    case MIGRATION_STATE.Analyzing:
      return 'lendo o legado'

    case MIGRATION_STATE.Applying: {
      const delivery = deliveryProgressOf(pipeline)
      const current = pipeline ? currentSectionOf(pipeline) : null

      if (delivery?.known)
        return `encomendas ${delivery.processed.toLocaleString('pt-BR')} de ${delivery.total.toLocaleString('pt-BR')}`

      return current
        ? `${SECTION_LABEL[current.section]} ${current.applied} de ${current.total}`
        : 'gravando'
    }

    case MIGRATION_STATE.AppliedPartial:
      return `${(counters?.failures ?? 0) + (counters?.notAttempted ?? 0)} registro(s) não gravado(s)`

    case MIGRATION_STATE.AnalysisFailed:
    case MIGRATION_STATE.ApplyStopped:
      return 'parou com erro'

    case MIGRATION_STATE.Applied:
      return 'nada'

    default:
      return '—'
  }
}

interface CondoColumnsOptions {
  theme: Theme
  starting?: boolean
  onOpen: (entry: ICondoEntry) => void
  onStart: (entry: ICondoEntry) => void
}

export const condoColumns = ({
  theme,
  starting,
  onOpen,
  onStart
}: CondoColumnsOptions): DataTableColumn<ICondoEntry>[] => [
  {
    id: 'condo',
    header: 'Condomínio',
    width: 320,
    cell: ({ condo }) => (
      <div className="min-w-0">
        <div
          className="text-sm font-semibold"
          style={{ color: theme.text.primary }}
        >
          {condo.description}
        </div>
        <div className="text-xs" style={{ color: theme.text.opacity }}>
          {[
            condo.site && `site ${condo.site}`,
            condo.cnpj && formatCNPJ(condo.cnpj)
          ]
            .filter(Boolean)
            .join(' · ')}
        </div>
      </div>
    )
  },
  {
    id: 'state',
    header: 'Importação',
    width: 200,
    cell: (entry) =>
      entry.state === MIGRATION_STATE.NotStarted && isImported(entry) ? (
        <StatusBadge dot tone="success">
          Importado
        </StatusBadge>
      ) : (
        <StatusBadge dot tone={STATE_TONE[entry.state]}>
          {STATE_LABEL[entry.state]}
        </StatusBadge>
      )
  },
  {
    id: 'pending',
    header: 'O que falta',
    width: 240,
    cell: (entry) => (
      <span className="text-sm" style={{ color: theme.text.primary }}>
        {pendingOf(entry)}
      </span>
    )
  },
  {
    id: 'migration',
    header: 'Migração EVO',
    width: 220,
    cell: (entry) => {
      if (!isImported(entry))
        return <span style={{ color: theme.text.opacity }}>—</span>

      if (!entry.migration)
        return (
          <StatusBadge dot tone="warning">
            Não disparada
          </StatusBadge>
        )

      return (
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs">
            {entry.migration.publicCode}
          </span>
          <MigrationStateBadge state={entry.migration.migrationState} />
        </div>
      )
    }
  },
  {
    id: 'actions',
    align: 'right',
    width: 160,
    cell: (entry) =>
      entry.pipeline ? (
        <Button
          label="Abrir"
          size="sm"
          variant="outline"
          onClick={() => onOpen(entry)}
        />
      ) : isImported(entry) ? null : (
        <Button
          label="Iniciar importação"
          size="sm"
          disabled={starting}
          onClick={() => onStart(entry)}
        />
      )
  }
]
