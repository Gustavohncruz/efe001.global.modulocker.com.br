import { useMemo, useState, type FC } from 'react'
import { InfoBanner, ModalContainer, StatusBadge } from '@/components/common'
import { Checkbox } from '@/components/form'
import { useGetPipelineIssuesService } from '@/services/condominiums'
import { useTheme } from '@/theme'
import {
  LEGACY_IMPORT_DECISION,
  LEGACY_IMPORT_SEVERITY,
  type IBlockerReport,
  type IPipelineCounters
} from '../../types'

/** Teto da varredura de bloqueantes — acima disso a dispensa em lote é recusada. */
const BLOCKER_SCAN_LIMIT = 500

interface ConfirmDialogProps {
  open: boolean
  pipelineId: string
  counters?: IPipelineCounters
  loading?: boolean
  onClose: () => void
  /** Recebe os registros que o operador aceitou deixar de fora */
  onConfirm: (discardIds: string[]) => void
  /**
   * A recusa detalhada do backend, quando a confirmação foi barrada — chega
   * depois da tentativa, com o que ajustar em cada bloqueante e por onde ele
   * fecha.
   */
  report?: IBlockerReport | null
}

/**
 * O portão da confirmação, com os dois desfechos que a regra prevê: ou está
 * tudo resolvido, ou o operador declara que os registros não resolvidos não
 * serão importados.
 *
 * Sem o segundo caminho, uma pendência num morador segura o condomínio inteiro
 * e a saída prática vira inventar dado — o que é pior que não importar o
 * registro, porque o valor inventado entra no destino e ninguém mais sabe que
 * foi inventado.
 */
const ConfirmDialog: FC<ConfirmDialogProps> = ({
  open,
  pipelineId,
  counters,
  loading,
  onClose,
  onConfirm,
  report
}) => {
  const { theme } = useTheme()
  const [acknowledged, setAcknowledged] = useState(false)

  const openBlockers = counters?.openBlockers ?? 0
  const hasBlockers = openBlockers > 0

  const { data: blockerPage, isLoading: loadingBlockers } =
    useGetPipelineIssuesService(
      pipelineId,
      {
        severity: LEGACY_IMPORT_SEVERITY.Blocker,
        limit: BLOCKER_SCAN_LIMIT
      },
      { enabled: open && hasBlockers }
    )

  const blockers = useMemo(
    () =>
      (blockerPage?.data ?? []).filter(
        (issue) => issue.decision !== LEGACY_IMPORT_DECISION.Skipped
      ),
    [blockerPage]
  )

  const withoutRecord = blockers.filter((issue) => !issue.itemId)

  const discardIds = useMemo(
    () => [
      ...new Set(
        blockers
          .map((issue) => issue.itemId)
          .filter((itemId): itemId is string => !!itemId)
      )
    ],
    [blockers]
  )

  /** O teto compara com o que trava, não com o total da consulta. */
  const truncated = openBlockers > blockers.length

  const canDiscard =
    hasBlockers &&
    !loadingBlockers &&
    !truncated &&
    withoutRecord.length === 0 &&
    discardIds.length > 0

  return (
    <ModalContainer
      open={open}
      title="Confirmar a importação"
      onClose={() => {
        setAcknowledged(false)
        onClose()
      }}
      closeText={hasBlockers ? 'Voltar e resolver' : 'Cancelar'}
      onConfirm={() => {
        setAcknowledged(false)
        onConfirm(hasBlockers ? discardIds : [])
      }}
      confirmText={
        hasBlockers ? `Confirmar sem os ${discardIds.length}` : 'Iniciar importação'
      }
      confirmDisabled={hasBlockers && (!canDiscard || !acknowledged)}
      loading={loading}
    >
      <div className="flex flex-col gap-4">
        {!!report?.blockers?.length && (
          <div className="flex flex-col gap-2.5">
            <InfoBanner variant="error">{report.message}</InfoBanner>

            {report.blockers.map((blocker) => (
              <div
                key={blocker.id}
                className="rounded-lg border p-3"
                style={{ borderColor: theme.border.secondary }}
              >
                <div
                  className="text-sm font-semibold"
                  style={{ color: theme.text.primary }}
                >
                  {blocker.guidance ?? blocker.message}
                </div>
                {!!blocker.legacyRef && (
                  <div className="text-xs" style={{ color: theme.text.opacity }}>
                    {blocker.legacyRef}
                  </div>
                )}
                {!!blocker.howToClose && (
                  <div className="text-xs" style={{ color: theme.text.opacity }}>
                    {blocker.howToClose}
                  </div>
                )}
              </div>
            ))}

            {report.truncated && (
              <span className="text-xs" style={{ color: theme.text.opacity }}>
                As demais estão nas etapas, abaixo.
              </span>
            )}
          </div>
        )}

        {!hasBlockers && (
          <>
            <span className="text-sm" style={{ color: theme.text.primary }}>
              {`${counters?.items ?? 0} registro(s) entram no destino. Nenhuma pendência bloqueante em aberto.`}
            </span>
            <InfoBanner variant="warning">
              A gravação começa agora e leva minutos. A partir daqui a curadoria
              não pode mais ser refeita.
            </InfoBanner>
          </>
        )}

        {hasBlockers && (
          <>
            <span className="text-sm" style={{ color: theme.text.primary }}>
              {`${openBlockers} pendência(s) bloqueante(s) em aberto. Você pode resolvê-las, ou confirmar declarando que esses registros não serão importados.`}
            </span>

            {loadingBlockers && (
              <span className="text-xs" style={{ color: theme.text.opacity }}>
                Levantando os registros afetados...
              </span>
            )}

            {withoutRecord.length > 0 && (
              <InfoBanner variant="error">
                {`${withoutRecord.length} pendência(s) não estão em nenhum registro — são da importação inteira, e não há o que dispensar. Resolva-as nas etapas, abaixo.`}
              </InfoBanner>
            )}

            {truncated && !loadingBlockers && (
              <InfoBanner variant="error">
                {`São ${openBlockers} bloqueantes, mais do que esta tela dispensa de uma vez. Resolva ou dispense na etapa correspondente.`}
              </InfoBanner>
            )}

            {canDiscard && (
              <>
                <StatusBadge tone="error">
                  {`${discardIds.length} ficam de fora`}
                </StatusBadge>

                <InfoBanner variant="warning">
                  Registros que dependem de um dispensado também ficam de fora. O
                  resultado da aplicação lista todos, um a um.
                </InfoBanner>

                <Checkbox
                  checked={acknowledged}
                  onCheck={() => setAcknowledged(!acknowledged)}
                  label={`Entendo que os ${discardIds.length} registro(s) acima não serão importados e que a curadoria não poderá ser refeita depois desta confirmação.`}
                />
              </>
            )}
          </>
        )}
      </div>
    </ModalContainer>
  )
}

export { ConfirmDialog }
