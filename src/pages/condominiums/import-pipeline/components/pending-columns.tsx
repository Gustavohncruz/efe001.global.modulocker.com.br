import type { DataTableColumn } from '@/components/common'
import { StatusBadge } from '@/components/common'
import { Button, Checkbox, Input } from '@/components/form'
import type { Theme } from '@/theme'
import {
  LEGACY_IMPORT_DECISION,
  LEGACY_IMPORT_SEVERITY,
  type IPipelineIssue,
  type IResultRow
} from '../../types'
import type { IEditableField } from '../editor-fields'
import { describeRecord } from '../record-label'
import { OriginalValues } from './original-values'

interface PendingColumnsOptions {
  theme: Theme
  editable: boolean
  selected: Set<string>
  drafts: Record<string, Record<string, string>>
  editorsOf: (issue: IPipelineIssue) => { fields: IEditableField[] }
  kindLabels: Map<string, string>
  onToggle: (issueId: string) => void
  onDraft: (issueId: string, key: string, value: string) => void
  onDiscard: (itemIds: string[], description: string) => void
  onRestore?: (itemId: string) => void
}

export const pendingColumns = ({
  theme,
  editable,
  selected,
  drafts,
  editorsOf,
  kindLabels,
  onToggle,
  onDraft,
  onDiscard,
  onRestore
}: PendingColumnsOptions): DataTableColumn<IPipelineIssue>[] => [
  {
    id: 'select',
    width: 44,
    cell: (issue) => (
      <Checkbox
        checked={selected.has(issue.id)}
        onCheck={() => editable && onToggle(issue.id)}
      />
    )
  },
  {
    id: 'record',
    header: 'Registro',
    width: 260,
    cell: (issue) => {
      const label = describeRecord(issue as unknown as IResultRow, kindLabels)

      return (
        <div className="min-w-0">
          <div
            className="text-sm font-semibold"
            style={{ color: theme.text.primary }}
          >
            {label.title}
          </div>
          {!!label.detail && (
            <div className="text-xs" style={{ color: theme.text.opacity }}>
              {label.detail}
            </div>
          )}
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <StatusBadge
              tone={
                issue.severity === LEGACY_IMPORT_SEVERITY.Warning
                  ? 'warning'
                  : 'error'
              }
            >
              {issue.severity === LEGACY_IMPORT_SEVERITY.Warning
                ? 'Aviso'
                : 'Bloqueio'}
            </StatusBadge>
            <span className="text-xs" style={{ color: theme.text.opacity }}>
              {issue.message}
            </span>
          </div>
        </div>
      )
    }
  },
  {
    id: 'field',
    header: 'Campo pendente',
    width: 340,
    cell: (issue) => {
      const { fields } = editorsOf(issue)
      const draft = drafts[issue.id]
      const discarded = issue.decision === LEGACY_IMPORT_DECISION.Skipped

      if (discarded)
        return (
          <span className="text-xs" style={{ color: theme.text.opacity }}>
            Fora da importação por decisão sua. Devolva para voltar a editar.
          </span>
        )

      if (!fields.length)
        return (
          <StatusBadge tone="default">
            ajuste no legado — aqui só dá para descartar
          </StatusBadge>
        )

      return (
        <div className="flex min-w-0 flex-col gap-2">
          {fields.map((field) => (
            <Input
              key={field.key}
              name={`${issue.id}-${field.key}`}
              label={field.label}
              value={draft?.[field.key] ?? field.value}
              disabled={!editable}
              onChange={(event) =>
                onDraft(issue.id, field.key, event.target.value)
              }
            />
          ))}

          <OriginalValues
            data={issue.sourceData ?? {}}
            fields={fields}
            theme={theme}
          />
        </div>
      )
    }
  },
  {
    id: 'state',
    header: 'Situação',
    width: 120,
    cell: (issue) => {
      const { fields } = editorsOf(issue)
      const draft = drafts[issue.id]
      const discarded = issue.decision === LEGACY_IMPORT_DECISION.Skipped
      const ready =
        fields.length > 0 &&
        fields.every(
          (field) =>
            (draft?.[field.key] ?? field.value ?? '').toString().trim().length >
            0
        )

      return (
        <StatusBadge
          dot
          tone={discarded ? 'default' : ready ? 'success' : 'error'}
        >
          {discarded ? 'Descartado' : ready ? 'Pronto' : 'Pendente'}
        </StatusBadge>
      )
    }
  },
  {
    id: 'actions',
    align: 'right',
    width: 200,
    cell: (issue) => {
      const itemId = issue.itemId as string
      const label = describeRecord(issue as unknown as IResultRow, kindLabels)
      const discarded = issue.decision === LEGACY_IMPORT_DECISION.Skipped

      if (!editable) return <StatusBadge tone="default">gravando</StatusBadge>

      if (discarded && onRestore)
        return (
          <Button
            label="Devolver à importação"
            size="sm"
            variant="outline"
            onClick={() => onRestore(itemId)}
          />
        )

      if (discarded) return null

      return (
        <Button
          label="Descartar"
          size="sm"
          variant="outline"
          onClick={() => onDiscard([itemId], `o registro "${label.title}"`)}
        />
      )
    }
  }
]
