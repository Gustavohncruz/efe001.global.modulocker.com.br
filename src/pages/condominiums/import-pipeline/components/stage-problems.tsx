import { useEffect, useMemo, useState, type FC } from 'react'
import { DataTable, InfoBanner, StatusBadge } from '@/components/common'
import type { DataTableColumn } from '@/components/common'
import { Button } from '@/components/form'
import {
  useGetPipelineFailuresService,
  useGetPipelineIssuesService
} from '@/services/condominiums'
import { useTheme } from '@/theme'
import {
  ITEM_STATUS_FAILED,
  LEGACY_IMPORT_DECISION,
  type IResultRow
} from '../../types'
import { SECTION_LABEL } from '../helpers'
import { describeRecord } from '../record-label'
import type { IStageSummary } from '../stages'
import { OffsetPager } from './offset-pager'
import { PendingGrid } from './pending-grid'
import { RecordEditor } from './record-editor'

const PAGE_SIZE = 50

interface StageProblemsProps {
  pipelineId: string
  stage: IStageSummary
  /** Depois do `confirm` o problema é a gravação que falhou; antes, a curadoria */
  confirmed: boolean
  kindLabels: Map<string, string>
  editable: boolean
  onFix: (itemId: string, targetData: Record<string, unknown>) => Promise<void>
  onDiscard: (itemIds: string[], description: string) => void
  onRestore: (itemId: string) => void
  /**
   * Reaplicação, quando o estado da importação a permite. É a mesma ação do
   * topo, repetida aqui de propósito: o operador lê o erro na linha e a decisão
   * de tentar de novo nasce ali.
   */
  onReapply?: () => void
  /** O mesmo intervalo do cabeçalho: sem ele a tabela congelava enquanto os números de cima andavam */
  refreshInterval?: number
}

/**
 * Os registros que esperam o operador nesta etapa.
 *
 * "Estrutura da edificação" são quatro seções do backend, e o filtro vai com as
 * quatro: uma etapa que abrisse numa só mostraria um quarto do que o contador
 * dela prometeu. E quem recorta é o banco — recortar a página de 50 já
 * carregada faria o número da etapa discordar da lista que ela abre.
 */
const StageProblems: FC<StageProblemsProps> = ({
  pipelineId,
  stage,
  confirmed,
  kindLabels,
  editable,
  onFix,
  onDiscard,
  onRestore,
  onReapply,
  refreshInterval = 0
}) => {
  const { theme } = useTheme()
  const [offset, setOffset] = useState(0)

  const sections = stage.def.sections.join(',')

  const { data: issuesPage, isLoading: loadingIssues } =
    useGetPipelineIssuesService(
      pipelineId,
      { section: sections, offset, limit: PAGE_SIZE },
      { enabled: !confirmed, refreshInterval }
    )

  /**
   * Sem `status`, o `/failures` devolve junto o que a execução nem tentou — e a
   * lista diria "301 recusados" onde houve **uma** recusa e 300 registros que
   * ninguém tentou. O resto entra na reaplicação como está.
   */
  const { data: failuresPage, isLoading: loadingFailures } =
    useGetPipelineFailuresService(
      pipelineId,
      {
        section: sections,
        status: ITEM_STATUS_FAILED,
        offset,
        limit: PAGE_SIZE
      },
      { enabled: confirmed, refreshInterval }
    )

  const failures = failuresPage?.data ?? []
  const total = (confirmed ? failuresPage?.count : issuesPage?.count) ?? 0
  const isLoading = confirmed ? loadingFailures : loadingIssues

  /**
   * Corrigir ou descartar as últimas linhas de uma página que não é a primeira
   * deixava a página vazia, com o total ainda apontando registros nas
   * anteriores.
   */
  useEffect(() => {
    if (!isLoading && offset > 0 && offset >= total) {
      setOffset(Math.max(0, Math.floor((total - 1) / PAGE_SIZE) * PAGE_SIZE))
    }
  }, [isLoading, offset, total])

  const columns: DataTableColumn<IResultRow>[] = useMemo(
    () => [
      {
        id: 'record',
        header: 'Registro',
        width: 320,
        cell: (row) => (
          <div className="min-w-0">
            <div
              className="text-sm font-semibold"
              style={{ color: theme.text.primary }}
            >
              {describeRecord(row, kindLabels).title}
            </div>
            {!!row.errorMessage && (
              <div className="text-xs" style={{ color: theme.text.opacity }}>
                {row.errorMessage}
              </div>
            )}
          </div>
        )
      },
      {
        id: 'section',
        header: 'Seção',
        width: 160,
        cell: (row) => SECTION_LABEL[row.section] ?? row.section
      },
      {
        id: 'state',
        header: 'Situação',
        align: 'right',
        width: 240,
        cell: (row) => {
          const discarded = row.decision === LEGACY_IMPORT_DECISION.Skipped

          return (
            <div className="flex flex-wrap items-center justify-end gap-2">
              <StatusBadge dot tone={discarded ? 'default' : 'error'}>
                {discarded ? 'Descartado' : 'Falhou'}
              </StatusBadge>

              {discarded && editable && (
                <Button
                  label="Devolver à importação"
                  size="sm"
                  variant="outline"
                  onClick={() => onRestore(row.id)}
                />
              )}

              {!discarded && editable && (
                <Button
                  label="Descartar"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    onDiscard([row.id], describeRecord(row, kindLabels).title)
                  }
                />
              )}
            </div>
          )
        }
      }
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [theme, kindLabels, editable]
  )

  return (
    <div className="flex flex-col gap-4">
      {!isLoading && total === 0 && (
        <InfoBanner>
          {confirmed
            ? 'Nada recusado nesta etapa.'
            : 'Nenhum registro esperando decisão nesta etapa.'}
        </InfoBanner>
      )}

      {!confirmed && total > 0 && (
        <PendingGrid
          issues={issuesPage?.data ?? []}
          kindLabels={kindLabels}
          editable={editable}
          loading={isLoading}
          onSave={onFix}
          onDiscard={onDiscard}
          onRestore={onRestore}
          total={total}
          offset={offset}
          pageSize={PAGE_SIZE}
          onPage={setOffset}
        />
      )}

      {confirmed && total > 0 && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm" style={{ color: theme.text.opacity }}>
              {`${total} registro(s) que não entraram. A falha pode ser do dado — e aí se corrige aqui — ou da gravação, e aí é tentar de novo. O que já entrou não é tocado.`}
            </span>

            {editable && onReapply && (
              <Button label="Tentar de novo" size="sm" onClick={onReapply} />
            )}
          </div>

          <DataTable<IResultRow>
            columns={columns}
            data={failures}
            loading={isLoading}
            getRowKey={(row) => row.id}
            minWidth={720}
            paginated={false}
            renderExpanded={
              editable
                ? (row) => (
                    <RecordEditor
                      itemId={row.id}
                      section={row.section}
                      targetData={row.targetData}
                      kindLabels={kindLabels}
                      errorMessage={row.errorMessage}
                      onSave={onFix}
                    />
                  )
                : undefined
            }
            getRowAccentColor={(row) =>
              row.decision === LEGACY_IMPORT_DECISION.Skipped
                ? undefined
                : theme.text.error
            }
          />

          <OffsetPager
            offset={offset}
            pageCount={failures.length}
            total={total}
            pageSize={PAGE_SIZE}
            onChange={setOffset}
          />
        </>
      )}
    </div>
  )
}

export { StageProblems }
