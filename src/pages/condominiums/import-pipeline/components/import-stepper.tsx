import type { FC } from 'react'
import dayjs from 'dayjs'
import {
  PlatformMigrationState,
  type IPlatformMigration
} from '@/pages/migrations/types'
import { useTheme } from '@/theme'
import { MIGRATION_STATE, type ILegacyImportPipeline } from '../../types'
import { migrationStateOf } from '../helpers'

type StepStatus = 'done' | 'now' | 'stop' | 'idle'

interface IStep {
  title: string
  status: StepStatus
  detail: string
}

const at = (value?: string | null) =>
  value ? dayjs(value).format('DD/MM HH:mm') : ''

/**
 * @returns os quatro passos da importação até o armário rodar o EVO, cada um
 * com o que aconteceu nele; o passo de migração só existe depois que a
 * importação gravou tudo
 */
const importStepsOf = (
  pipeline: ILegacyImportPipeline,
  migration?: IPlatformMigration | null
): IStep[] => {
  const state = migrationStateOf(pipeline)
  const counters = pipeline.counters

  const analysis: IStep =
    state === MIGRATION_STATE.AnalysisFailed
      ? { title: 'Análise', status: 'stop', detail: 'falhou' }
      : state === MIGRATION_STATE.Analyzing
        ? { title: 'Análise', status: 'now', detail: 'lendo o legado' }
        : state === MIGRATION_STATE.WaitingDevice
          ? { title: 'Análise', status: 'stop', detail: 'armário sem resposta' }
          : {
              title: 'Análise',
              status: 'done',
              detail: `concluída ${at(pipeline.analyzedAt)}`
            }

  const curation: IStep = pipeline.confirmedAt
    ? {
        title: 'Curadoria',
        status: 'done',
        detail: `confirmada ${at(pipeline.confirmedAt)}`
      }
    : state === MIGRATION_STATE.Blocked
      ? {
          title: 'Curadoria',
          status: 'stop',
          detail: `${counters?.openBlockers ?? 0} bloqueio(s)`
        }
      : state === MIGRATION_STATE.ReadyToConfirm
        ? { title: 'Curadoria', status: 'now', detail: 'pronta para confirmar' }
        : { title: 'Curadoria', status: 'idle', detail: 'aguardando a análise' }

  const pending = (counters?.failures ?? 0) + (counters?.notAttempted ?? 0)

  const apply: IStep =
    state === MIGRATION_STATE.Applying
      ? { title: 'Aplicação', status: 'now', detail: 'gravando' }
      : state === MIGRATION_STATE.ApplyStopped
        ? { title: 'Aplicação', status: 'stop', detail: 'parou com erro' }
        : state === MIGRATION_STATE.AppliedPartial
          ? {
              title: 'Aplicação',
              status: 'stop',
              detail: `${pending} registro(s) não gravado(s)`
            }
          : state === MIGRATION_STATE.Applied
            ? {
                title: 'Aplicação',
                status: 'done',
                detail: `concluída ${at(pipeline.appliedAt)}`
              }
            : {
                title: 'Aplicação',
                status: 'idle',
                detail: 'aguardando a confirmação'
              }

  const evo: IStep = !migration
    ? {
        title: 'Migração EVO',
        status: 'idle',
        detail:
          state === MIGRATION_STATE.Applied ||
          state === MIGRATION_STATE.AppliedPartial
            ? 'não disparada'
            : 'depois da aplicação'
      }
    : migration.migrationState === PlatformMigrationState.success
      ? {
          title: 'Migração EVO',
          status: 'done',
          detail: `${migration.successCount} de ${migration.itemsTotal} armário(s)`
        }
      : migration.migrationState === PlatformMigrationState.errorOnAtLeastOne
        ? {
            title: 'Migração EVO',
            status: 'stop',
            detail: `${migration.failedCount} armário(s) falharam`
          }
        : {
            title: 'Migração EVO',
            status: 'now',
            detail: `${migration.successCount} de ${migration.itemsTotal} armário(s)`
          }

  return [analysis, curation, apply, evo]
}

interface ImportStepperProps {
  pipeline: ILegacyImportPipeline
  migration?: IPlatformMigration | null
}

const ImportStepper: FC<ImportStepperProps> = ({ pipeline, migration }) => {
  const { theme } = useTheme()
  const steps = importStepsOf(pipeline, migration)

  const colorOf: Record<StepStatus, string | undefined> = {
    done: theme.text.success,
    now: theme.decoration.main,
    stop: theme.text.error,
    idle: theme.text.opacity
  }

  return (
    <div
      className="grid grid-cols-2 overflow-hidden rounded-lg border md:grid-cols-4"
      style={{
        borderColor: theme.border.secondary,
        backgroundColor: theme.background.secondary
      }}
    >
      {steps.map((step, index) => (
        <div
          key={step.title}
          className="flex flex-col gap-0.5 border-l px-4 py-3 first:border-l-0"
          style={{
            borderColor: theme.border.secondary,
            boxShadow:
              step.status === 'idle' || step.status === 'done'
                ? undefined
                : `inset 0 -3px 0 ${colorOf[step.status]}`
          }}
        >
          <span
            className="text-xs font-semibold"
            style={{ color: colorOf[step.status] }}
          >
            {index + 1}
          </span>
          <span
            className="text-sm font-semibold"
            style={{ color: theme.text.primary }}
          >
            {step.title}
          </span>
          <span className="text-xs" style={{ color: theme.text.opacity }}>
            {step.detail}
          </span>
        </div>
      ))}
    </div>
  )
}

export { ImportStepper }
