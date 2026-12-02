import { useMemo, useState } from 'react'
import type { IPlatformMigration } from '@/pages/migrations/types'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  IconAlertTriangle,
  IconChecks,
  IconListCheck,
  IconProgress
} from '@tabler/icons-react'
import {
  InfoBanner,
  RefreshButton,
  StatCard,
  StatusBadge
} from '@/components/common'
import { Button } from '@/components/form'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useTheme } from '@/theme'
import { formatCNPJ } from '@/utils'
import {
  LEGACY_IMPORT_DECISION,
  LEGACY_IMPORT_PHASE,
  MIGRATION_STATE,
  type IBlockerReport,
  type LegacyImportSection
} from '../../types'
import {
  ConfirmDialog,
  DestructiveDialog,
  DiscardDialog,
  EvoMigrationPanel,
  ImportStepper,
  ImportTodo,
  PipelineDetailSkeleton,
  StageApplied,
  StageCard,
  StageProblems
} from '../components'
import {
  IN_FLIGHT,
  STATE_LABEL,
  STATE_TONE,
  currentSectionOf,
  migrationStateOf,
  refreshIntervalOf
} from '../helpers'
import { useFreshness } from '../hooks/use-freshness'
import { IMPORT_BASE_PATH } from '../paths'
import { useServicesPipelineDetail } from '../services'
import {
  STAGE_STATE,
  stageStatesOf,
  stageSummariesOf,
  type IStageSummary
} from '../stages'
import { useOriginPath } from '@/hooks/useOriginPath'

const ImportPipelineDetail = () => {
  const { pipelineId = '' } = useParams<{ pipelineId: string }>()
  const navigate = useNavigate()

  const listPath = useOriginPath(IMPORT_BASE_PATH)
  const { theme } = useTheme()
  const [errorOpen, setErrorOpen] = useState(false)
  const [busy, setBusy] = useState<string | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [blockerReport, setBlockerReport] = useState<IBlockerReport | null>(null)
  const [destructive, setDestructive] = useState<'restart' | 'cancel' | null>(
    null
  )
  const [openStageKey, setOpenStageKey] = useState<string | null>(null)
  const [stageTab, setStageTab] = useState<'problems' | 'applied'>('problems')
  const [migration, setMigration] = useState<IPlatformMigration | null>(null)
  const [discarding, setDiscarding] = useState<{
    ids: string[]
    description: string
  } | null>(null)

  const {
    pipeline,
    loadingPipeline,
    refreshingPipeline,
    refreshPipeline,
    pipelineActions,
    decideItem,
    patchItem,
    kindLabels
  } = useServicesPipelineDetail(pipelineId)
  const freshness = useFreshness(pipeline, refreshingPipeline)
  const refreshInterval = refreshIntervalOf(pipeline)

  const state = migrationStateOf(pipeline)
  const counters = pipeline?.counters
  const confirmed = !!pipeline?.confirmedAt

  const stages = useMemo(
    () => stageSummariesOf(pipeline?.sections),
    [pipeline?.sections]
  )

  /**
   * Antes da confirmação são as pendências da curadoria; depois, o que o
   * destino recusou. Somar os dois daria um número que nenhuma das duas listas
   * mostra.
   */
  const problemsOf = (stage: IStageSummary) =>
    confirmed ? stage.failures : stage.openBlockers + stage.openWarnings

  /**
   * A etapa "para" só por bloqueio: aviso não impede a confirmação, e deixá-la
   * parada por ele contradizia o "Pronta para confirmar" do topo.
   */
  const stopsOf = (stage: IStageSummary) =>
    confirmed ? stage.failures : stage.openBlockers

  const states = useMemo(
    () =>
      stageStatesOf(
        stages,
        stopsOf,
        pipeline ? currentSectionOf(pipeline)?.section : null
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [stages, confirmed, pipeline]
  )

  const running = stages[states.indexOf(STAGE_STATE.Running)]

  /**
   * A etapa que abre sozinha é a parada, que é onde há trabalho. A escolha do
   * operador manda enquanto a página estiver aberta.
   */
  const paused = stages[states.indexOf(STAGE_STATE.Paused)]
  const openKey = openStageKey ?? paused?.def.key ?? null

  const pending = confirmed
    ? (counters?.failures ?? 0)
    : (counters?.openBlockers ?? 0) + (counters?.openWarnings ?? 0)

  const done = stages.filter((stage) => {
    const total = stage.items - stage.dismissed

    return total > 0 && stage.applied === total && stage.failures === 0
  }).length

  const runAction = async (
    name: string,
    action: () => Promise<unknown>,
    successMessage: string
  ) => {
    setBusy(name)
    try {
      await action()
      toast.success(successMessage)
      await refreshPipeline()
    } finally {
      setBusy(null)
    }
  }

  const inFlight = IN_FLIGHT.has(state)

  /**
   * Importado é a **fase**, não o estado derivado: "Concluída com pendências" é
   * `Applied` com sobras, e testar o estado deixava os dois botões aparecerem
   * para o backend recusar com 409. Depois de gravado no destino a importação
   * se vê, não se refaz — o que sobrou entra por "Corrigir e reaplicar".
   */
  const imported = pipeline?.phase === LEGACY_IMPORT_PHASE.Applied

  const canConfirm =
    state === MIGRATION_STATE.ReadyToConfirm || state === MIGRATION_STATE.Blocked
  const canReapply =
    state === MIGRATION_STATE.ApplyStopped ||
    state === MIGRATION_STATE.AppliedPartial

  /**
   * Uma ação primária só, derivada do estado: sete botões dividindo o topo
   * faziam o operador escolher antes de entender, e um botão que devolve 409 é
   * pior que um botão ausente.
   */
  const primary =
    (state === MIGRATION_STATE.WaitingDevice && {
      key: 'resume',
      label: 'Retomar análise',
      fn: () =>
        runAction(
          'resume',
          () => pipelineActions.resume(pipelineId),
          'Análise retomada.'
        )
    }) ||
    (state === MIGRATION_STATE.AnalysisFailed && {
      key: 'retry',
      label: 'Analisar de novo',
      fn: () =>
        runAction(
          'retry',
          () => pipelineActions.retry(pipelineId),
          'Análise reiniciada.'
        )
    }) ||
    (canConfirm && {
      key: 'confirm',
      label:
        state === MIGRATION_STATE.Blocked
          ? `Resolver ${counters?.openBlockers ?? 0} e importar`
          : 'Iniciar importação',
      fn: () => setConfirmOpen(true)
    }) ||
    (canReapply && {
      key: 'reapply',
      label: 'Corrigir e reaplicar',
      fn: () =>
        runAction(
          'apply',
          () => pipelineActions.applyPending(pipelineId),
          'Reaplicação iniciada.'
        )
    }) ||
    null

  const secondary: { label: string; fn: () => void; danger?: boolean }[] = [
    ...(state === MIGRATION_STATE.Applying
      ? [
          {
            label: 'Parar aplicação',
            fn: () =>
              runAction(
                'halt',
                () => pipelineActions.halt(pipelineId),
                'Aplicação encerrada — as ações voltaram.'
              )
          }
        ]
      : []),
    ...(state === MIGRATION_STATE.ApplyStopped
      ? [
          {
            label: 'Tentar tudo de novo',
            fn: () =>
              runAction(
                'retry',
                () => pipelineActions.retry(pipelineId),
                'Reaplicação reiniciada.'
              )
          }
        ]
      : []),
    ...(!inFlight && !imported
      ? [
          { label: 'Recomeçar do zero', fn: () => setDestructive('restart') },
          {
            label: 'Cancelar importação',
            fn: () => setDestructive('cancel'),
            danger: true
          }
        ]
      : [])
  ]

  /**
   * O backend recusa editar e decidir em `Applying` — a gravação está correndo
   * — e enquanto a análise roda ou espera armário, porque os itens ainda vão
   * ser regravados.
   */
  const editable =
    state !== MIGRATION_STATE.Applying &&
    state !== MIGRATION_STATE.Analyzing &&
    state !== MIGRATION_STATE.WaitingDevice

  const onRestore = async (itemId: string) => {
    try {
      await decideItem(itemId, LEGACY_IMPORT_DECISION.Approved)
      toast.success('Registro devolvido à importação.')
    } finally {
      await refreshPipeline()
    }
  }

  /** Abre a etapa que contém a seção e rola até ela. */
  const openSections = (sections: LegacyImportSection[]) => {
    const stage = stages.find((entry) =>
      entry.def.sections.some((section) => sections.includes(section))
    )
    if (!stage) return

    setOpenStageKey(stage.def.key)
    setStageTab('problems')
    document
      .getElementById(`import-stage-${stage.def.key}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  /**
   * O PATCH devolve o item com as pendências que sobraram: dizer "atualizado"
   * com o bloqueante ainda aberto manda o operador procurar o problema no lugar
   * errado.
   */
  const onFix = async (itemId: string, targetData: Record<string, unknown>) => {
    try {
      const updated = (await patchItem(itemId, targetData)) as {
        issues?: { resolvedAt?: string | null; message: string }[]
      }
      const stillOpen = (updated?.issues ?? []).filter(
        (issue) => !issue.resolvedAt
      )

      if (stillOpen.length) toast.error(`Ainda falta: ${stillOpen[0].message}`)
      else toast.success('Registro atualizado — pendência resolvida.')
    } finally {
      await refreshPipeline()
    }
  }

  const header = childHeader(commonHeaders.condominiums.importPipeline, {
    title: pipeline?.legacyDescription ?? 'Importação',
    goBack: IMPORT_BASE_PATH
  })

  if (loadingPipeline || !pipeline) {
    return (
      <ContentWrapper contentHeader={header}>
        <PageContent>
          <PipelineDetailSkeleton
            actions={<RefreshButton onClick={refreshPipeline} loading />}
          />
        </PageContent>
      </ContentWrapper>
    )
  }

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge tone="default">{pipeline.legacySite}</StatusBadge>

          {!!pipeline.legacyCnpj && (
            <span className="text-xs" style={{ color: theme.text.opacity }}>
              {formatCNPJ(pipeline.legacyCnpj)}
            </span>
          )}

          {!!pipeline.legacyCity && (
            <span className="text-xs" style={{ color: theme.text.opacity }}>
              {pipeline.legacyCity}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge dot tone={STATE_TONE[state]}>
            {STATE_LABEL[state]}
          </StatusBadge>
          <span className="text-xs" style={{ color: theme.text.opacity }}>
            {refreshInterval
              ? `${freshness.label} · a cada ${refreshInterval / 1000}s`
              : freshness.label}
          </span>

          <div className="ml-auto flex flex-wrap items-center gap-2">
            {!!primary && (
              <Button
                label={primary.label}
                size="sm"
                disabled={!!busy}
                onClick={primary.fn}
              />
            )}

            {secondary.map((action) => (
              <Button
                key={action.label}
                label={action.label}
                size="sm"
                variant={action.danger ? 'secondary' : 'outline'}
                disabled={!!busy}
                onClick={action.fn}
              />
            ))}

            <RefreshButton
              onClick={refreshPipeline}
              loading={refreshingPipeline}
            />
          </div>
        </div>

        {!!pipeline.errorMessage && (
          <InfoBanner variant="error">
            <div className="flex flex-col items-start gap-1">
              <span
                className={errorOpen ? '' : 'line-clamp-3'}
                onClick={() => setErrorOpen(!errorOpen)}
              >
                {pipeline.errorMessage}
              </span>
              <button
                type="button"
                className="cursor-pointer text-xs underline"
                onClick={() => setErrorOpen(!errorOpen)}
              >
                {errorOpen ? 'Mostrar menos' : 'Mostrar tudo'}
              </button>
            </div>
          </InfoBanner>
        )}

        <ImportStepper pipeline={pipeline} migration={migration} />

        {!confirmed &&
          pipeline.phase === LEGACY_IMPORT_PHASE.WaitingOperator && (
            <ImportTodo
              pipelineId={pipelineId}
              refreshInterval={refreshInterval}
              editable={editable}
              onOpenSections={openSections}
              onResolved={refreshPipeline}
            />
          )}

        {imported && (
          <EvoMigrationPanel pipeline={pipeline} onMigration={setMigration} />
        )}

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <StatCard
            icon={<IconChecks size={20} />}
            label="Importados com sucesso"
            value={(counters?.applied ?? 0).toLocaleString('pt-BR')}
            tone="success"
          />
          <StatCard
            icon={<IconAlertTriangle size={20} />}
            label={confirmed ? 'Falhas pendentes' : 'Pendências abertas'}
            value={pending.toLocaleString('pt-BR')}
            tone={pending > 0 ? 'error' : 'success'}
          />
          <StatCard
            icon={<IconListCheck size={20} />}
            label="Etapas concluídas"
            value={`${done}/${stages.length}`}
          />
          <StatCard
            icon={<IconProgress size={20} />}
            label="Etapa em andamento"
            value={running?.def.label ?? 'nenhuma agora'}
            tone={running ? 'primary' : 'default'}
          />
        </div>

        <div className="flex flex-col gap-3">
          {stages.map((stage, index) => {
            const problems = problemsOf(stage)
            const expanded = openKey === stage.def.key

            return (
              <div
                key={stage.def.key}
                id={`import-stage-${stage.def.key}`}
                className="scroll-mt-4"
              >
                <StageCard
                  order={index + 1}
                  stage={stage}
                  state={states[index]}
                  problems={problems}
                  confirmed={confirmed}
                  expanded={expanded}
                  onToggle={(open) => {
                    setOpenStageKey(open ? stage.def.key : '')
                    setStageTab(problems > 0 ? 'problems' : 'applied')
                  }}
                >
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-wrap gap-2">
                      <Button
                        label={`Para resolver (${problems})`}
                        size="sm"
                        variant={
                          stageTab === 'problems' ? 'primary' : 'outline'
                        }
                        onClick={() => setStageTab('problems')}
                      />
                      <Button
                        label={`Importados (${stage.applied})`}
                        size="sm"
                        variant={stageTab === 'applied' ? 'primary' : 'outline'}
                        onClick={() => setStageTab('applied')}
                      />
                    </div>

                    {expanded && stageTab === 'problems' && (
                      <StageProblems
                        pipelineId={pipelineId}
                        stage={stage}
                        confirmed={confirmed}
                        kindLabels={kindLabels}
                        editable={editable}
                        onFix={onFix}
                        onDiscard={(ids, description) =>
                          setDiscarding({ ids, description })
                        }
                        onRestore={onRestore}
                        onReapply={
                          primary?.key === 'reapply' ? primary.fn : undefined
                        }
                        refreshInterval={refreshInterval}
                      />
                    )}

                    {expanded && stageTab === 'applied' && (
                      <StageApplied
                        pipelineId={pipelineId}
                        kindLabels={kindLabels}
                        pipeline={pipeline}
                        sections={stage.def.sections}
                        refreshInterval={refreshInterval}
                      />
                    )}
                  </div>
                </StageCard>
              </div>
            )
          })}

          {!stages.length && (
            <InfoBanner>
              A análise ainda não produziu registros para esta importação.
            </InfoBanner>
          )}
        </div>

        <DestructiveDialog
          open={!!destructive}
          kind={destructive ?? 'restart'}
          condoName={pipeline.legacyDescription}
          counters={counters}
          loading={!!busy}
          onClose={() => setDestructive(null)}
          onConfirm={async () => {
            const kind = destructive
            setDestructive(null)

            if (kind === 'restart') {
              await runAction(
                'reanalyze',
                () => pipelineActions.reanalyze(pipelineId),
                'Importação recomeçada.'
              )
              return
            }

            await runAction(
              'cancel',
              () => pipelineActions.cancel(pipelineId),
              'Importação cancelada.'
            )
            navigate(listPath)
          }}
        />

        <DiscardDialog
          open={!!discarding}
          itemIds={discarding?.ids ?? []}
          description={discarding?.description ?? ''}
          loading={busy === 'discard'}
          onClose={() => setDiscarding(null)}
          onConfirm={async () => {
            const ids = discarding?.ids ?? []
            setBusy('discard')
            try {
              for (const itemId of ids) {
                await decideItem(itemId, LEGACY_IMPORT_DECISION.Skipped)
              }
              toast.success(`${ids.length} registro(s) descartado(s).`)
            } finally {
              setBusy(null)
              setDiscarding(null)
              await refreshPipeline()
            }
          }}
        />

        <ConfirmDialog
          open={confirmOpen}
          pipelineId={pipelineId}
          counters={counters}
          report={blockerReport}
          loading={busy === 'confirm'}
          onClose={() => {
            setConfirmOpen(false)
            setBlockerReport(null)
          }}
          onConfirm={async (discardIds) => {
            setConfirmOpen(false)
            setBusy('confirm')
            try {
              for (const itemId of discardIds) {
                await decideItem(itemId, LEGACY_IMPORT_DECISION.Skipped)
              }
              await pipelineActions.confirm(pipelineId)
              toast.success('Importação iniciada.')
            } catch (error) {
              const body = (
                error as { response?: { data?: IBlockerReport } }
              )?.response?.data

              if (Array.isArray(body?.blockers)) {
                setBlockerReport(body)
                setConfirmOpen(true)
              }
            } finally {
              setBusy(null)
              await refreshPipeline()
            }
          }}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export default ImportPipelineDetail
