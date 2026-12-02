import { useState, type FC } from 'react'
import toast from 'react-hot-toast'
import { InfoBanner, StatusBadge } from '@/components/common'
import { Button } from '@/components/form'
import {
  useGetPipelineIssuesSummaryService,
  usePostResolveIssuesByKindService
} from '@/services/condominiums'
import { useTheme } from '@/theme'
import {
  LEGACY_IMPORT_SEVERITY,
  type IIssueSummaryGroup,
  type LegacyImportSection
} from '../../types'
import { CONFLICT_BLOCKER_KINDS, ISSUE_KIND_LABEL } from '../helpers'

interface ImportTodoProps {
  pipelineId: string
  refreshInterval: number
  /** Em `Applying` e na análise o backend recusa decidir */
  editable: boolean
  /** Abre a etapa onde os registros daquela causa estão */
  onOpenSections: (sections: LegacyImportSection[]) => void
  /** Uma causa foi fechada: o resto da tela precisa reler */
  onResolved: () => Promise<void>
}

const groupKey = (group: IIssueSummaryGroup) =>
  `${group.kind}|${group.severity}|${group.field ?? ''}`

/**
 * O que falta para confirmar, uma linha por causa e não por registro.
 *
 * Bloqueio e aviso ficam separados porque só o primeiro trava a confirmação. A
 * ação de cada linha é a única que fecha aquela causa: preencher o registro
 * quando o backend diz que só fecha assim; marcar como resolvido ou ciente
 * quando é decisão; e, na colisão com outro condomínio, decidir no registro —
 * marcar resolvido ali deixaria a colisão estourar no meio da gravação.
 */
const ImportTodo: FC<ImportTodoProps> = ({
  pipelineId,
  refreshInterval,
  editable,
  onOpenSections,
  onResolved
}) => {
  const { theme } = useTheme()
  const [confirming, setConfirming] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const { data: groups, mutate } = useGetPipelineIssuesSummaryService(
    pipelineId,
    { refreshInterval }
  )
  const { mutate: resolveByKind } = usePostResolveIssuesByKindService()

  const open = (group: IIssueSummaryGroup) => group.count - group.dismissed

  const blockers = groups.filter(
    (group) =>
      group.severity === LEGACY_IMPORT_SEVERITY.Blocker && open(group) > 0
  )
  const warnings = groups.filter(
    (group) =>
      group.severity === LEGACY_IMPORT_SEVERITY.Warning && open(group) > 0
  )

  const blockerCount = blockers.reduce((sum, group) => sum + open(group), 0)
  const warningCount = warnings.reduce((sum, group) => sum + open(group), 0)

  const resolve = async (group: IIssueSummaryGroup) => {
    setBusy(true)
    try {
      const result = await resolveByKind(pipelineId, group.kind, {
        decision:
          group.severity === LEGACY_IMPORT_SEVERITY.Warning
            ? 'ciente'
            : 'resolvido',
        via: 'import-todo'
      })
      toast.success(`${result?.resolved ?? 0} pendência(s) fechada(s).`)
    } finally {
      setBusy(false)
      setConfirming(null)
      await mutate()
      await onResolved()
    }
  }

  const renderGroup = (group: IIssueSummaryGroup) => {
    const key = groupKey(group)
    const warning = group.severity === LEGACY_IMPORT_SEVERITY.Warning
    const conflict = CONFLICT_BLOCKER_KINDS.has(group.kind)
    const decidable = !group.fillable && !conflict
    const title =
      (ISSUE_KIND_LABEL as Record<string, string>)[group.kind] ??
      group.sampleMessage

    const how = group.fillable
      ? 'Fecha preenchendo o registro.'
      : conflict
        ? 'Decida no registro: deixe-o fora da importação ou ajuste no legado e reanalise.'
        : warning
          ? 'Não impede a confirmação. Se está certo, marque como ciente.'
          : 'Fecha por decisão: confira os registros e marque como resolvido.'

    return (
      <div
        key={key}
        className="grid grid-cols-1 gap-3 border-t px-4 py-3 first:border-t-0 md:grid-cols-[96px_1fr_auto]"
        style={{ borderColor: theme.border.secondary }}
      >
        <div>
          <StatusBadge dot tone={warning ? 'warning' : 'error'}>
            {warning ? 'Aviso' : 'Bloqueio'}
          </StatusBadge>
        </div>

        <div className="flex min-w-0 flex-col gap-1">
          <span
            className="text-sm font-semibold"
            style={{ color: theme.text.primary }}
          >
            {`${title} · ${open(group)} registro(s)`}
            {group.dismissed > 0 && (
              <span
                className="font-normal"
                style={{ color: theme.text.opacity }}
              >
                {` · ${group.dismissed} descartado(s)`}
              </span>
            )}
          </span>
          <span className="text-xs" style={{ color: theme.text.opacity }}>
            {`Exemplo: ${group.sampleMessage}`}
          </span>
          {!!group.guidance && (
            <span className="text-xs" style={{ color: theme.text.primary }}>
              {group.guidance}
            </span>
          )}
          <span className="text-xs" style={{ color: theme.text.opacity }}>
            {how}
          </span>
        </div>

        <div className="flex flex-wrap items-start justify-end gap-2">
          {!!group.sections.length && (
            <Button
              label={group.fillable ? 'Preencher' : 'Ver registros'}
              size="sm"
              variant={group.fillable ? 'primary' : 'outline'}
              onClick={() => onOpenSections(group.sections)}
            />
          )}

          {decidable && editable && confirming !== key && (
            <Button
              label={warning ? 'Ciente de todos' : 'Marcar como resolvido'}
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={() => setConfirming(key)}
            />
          )}

          {decidable && editable && confirming === key && (
            <>
              <Button
                label={`Fechar ${open(group)}`}
                size="sm"
                disabled={busy}
                onClick={() => resolve(group)}
              />
              <Button
                label="Voltar"
                size="sm"
                variant="outline"
                disabled={busy}
                onClick={() => setConfirming(null)}
              />
            </>
          )}
        </div>
      </div>
    )
  }

  if (!blockers.length && !warnings.length) {
    return (
      <InfoBanner variant="success">
        Nenhuma pendência aberta. A importação pode ser confirmada.
      </InfoBanner>
    )
  }

  const heading = (label: string) => (
    <div
      className="border-t px-4 py-2 text-xs font-semibold tracking-wide uppercase"
      style={{
        borderColor: theme.border.secondary,
        backgroundColor: theme.background.primary,
        color: theme.text.opacity
      }}
    >
      {label}
    </div>
  )

  return (
    <div
      className="flex flex-col overflow-hidden rounded-lg border"
      style={{
        borderColor: theme.border.secondary,
        backgroundColor: theme.background.secondary
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
        <span
          className="text-sm font-semibold"
          style={{ color: theme.text.primary }}
        >
          O que falta para confirmar
        </span>
        <div className="flex flex-wrap gap-2">
          <StatusBadge dot tone={blockerCount ? 'error' : 'success'}>
            {`${blockerCount} bloqueio(s)`}
          </StatusBadge>
          <StatusBadge dot tone={warningCount ? 'warning' : 'default'}>
            {`${warningCount} aviso(s)`}
          </StatusBadge>
        </div>
      </div>

      {!!blockers.length && heading('Bloqueiam a confirmação')}
      {blockers.map(renderGroup)}

      {!!warnings.length && heading('Avisos · não impedem a confirmação')}
      {warnings.map(renderGroup)}
    </div>
  )
}

export { ImportTodo }
