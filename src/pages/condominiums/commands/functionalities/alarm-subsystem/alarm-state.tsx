import type { FC } from 'react'
import {
  EmptyState,
  FieldCard,
  InfoBanner,
  SkeletonCard,
  StatusBadge
} from '@/components/common'
import type { IPowerAlarmState } from '../../types'
import {
  describeFontePattern,
  describeViolation,
  describeWindow,
  formatFlag,
  formatInstant
} from './format'

interface AlarmStateProps {
  state: IPowerAlarmState | null
  loading: boolean
}

const AlarmState: FC<AlarmStateProps> = ({ state, loading }) => {
  if (!state) {
    return loading ? (
      <SkeletonCard mode="keyvalue" lineCount={4} />
    ) : (
      <EmptyState message='Nenhuma leitura ainda. Use "Ler estado atual".' />
    )
  }

  if (!state.present) {
    return (
      <InfoBanner>
        Este aparelho não tem o subsistema de alarme: ele só existe na
        controladora Sentinel.
      </InfoBanner>
    )
  }

  const situation = describeWindow(state)

  return (
    <div className="flex flex-col gap-3">
      {state.stale && (
        <InfoBanner variant="warning">
          A fonte não respondeu agora. Os dados abaixo são da última leitura (
          {formatInstant(state.readAt)}).
        </InfoBanner>
      )}

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        <FieldCard
          label="Situação"
          value={<StatusBadge tone={situation.tone} dot>{situation.label}</StatusBadge>}
        />
        <FieldCard
          label="Sirene"
          value={formatFlag(state.sirenConnected, 'Conectada', 'Desconectada')}
        />
        <FieldCard
          label="Sirene tocando"
          value={formatFlag(state.sirenRunning, 'Sim', 'Não')}
        />
        <FieldCard label="Lido em" value={formatInstant(state.readAt)} />
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {(state.inputs ?? []).map((input) => {
          const violation = describeViolation(input)
          return (
            <FieldCard
              key={input.input}
              label={`Entrada ${input.input}`}
              value={
                <div className="flex flex-col gap-1">
                  <StatusBadge tone={violation.tone} dot>
                    {violation.label}
                  </StatusBadge>
                  <span>Na fonte: {describeFontePattern(input)}</span>
                </div>
              }
            />
          )
        })}
      </div>
    </div>
  )
}

export { AlarmState }
