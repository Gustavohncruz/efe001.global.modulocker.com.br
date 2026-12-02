import { useState, type FC } from 'react'
import toast from 'react-hot-toast'
import { InfoBanner, SkeletonCard } from '@/components/common'
import { Button } from '@/components/form'
import { useTheme } from '@/theme'
import { CommandPanel } from '../../components'
import { useServicesPowerAlarm } from '../../services'
import type {
  IPowerAlarmParams,
  IPowerAlarmState,
  PowerAlarmAction
} from '../../types'
import { AlarmActions } from './alarm-actions'
import { AlarmParamsForm } from './alarm-params-form'
import { AlarmState } from './alarm-state'

const Section: FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children
}) => {
  const { theme } = useTheme()

  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-lg font-semibold" style={{ color: theme.text.primary }}>
        {title}
      </h3>
      {children}
    </section>
  )
}

const AlarmSubsystem: FC<{ serialNumber: string }> = ({ serialNumber }) => {
  const { theme } = useTheme()
  const {
    readPowerAlarm,
    sendPowerAlarmCommand,
    alarmParams,
    saveAlarmParams,
    refreshAlarmParams,
    readingAlarm,
    sendingAlarmCommand,
    loadingAlarmParams,
    refreshingAlarmParams,
    savingAlarmParams
  } = useServicesPowerAlarm(serialNumber)

  const [state, setState] = useState<IPowerAlarmState | null>(null)

  const readState = async () => {
    const result = await readPowerAlarm({ serialNumber })
    const alarm = result?.response?.alarm

    if (!alarm) {
      toast.error('O aparelho não respondeu')
      return
    }

    setState(alarm)
  }

  const runCommand = (action: PowerAlarmAction, minutes?: number) =>
    toast.promise(
      sendPowerAlarmCommand({ serialNumber, action, minutes }).then((result) => {
        const alarm = result?.response?.alarm
        if (!alarm) throw new Error('sem resposta')
        setState(alarm)
        return alarm
      }),
      {
        loading: 'Enviando comando…',
        success: (alarm) =>
          !alarm.present
            ? 'Este aparelho não tem o subsistema de alarme'
            : alarm.applied
              ? 'Comando aplicado na fonte'
              : 'Comando registrado; o aparelho termina de aplicar na fonte na próxima leitura',
        error: 'O aparelho não respondeu'
      }
    )

  const saveParams = (params: IPowerAlarmParams) =>
    toast.promise(saveAlarmParams(params), {
      loading: 'Salvando parâmetros…',
      success: (changed) =>
        changed
          ? 'Parâmetros salvos; o aparelho os aplica na fonte na próxima leitura'
          : 'Nenhuma alteração para salvar',
      error: 'Falha ao salvar os parâmetros'
    })

  const headerContent = (
    <Button
      label="Ler estado atual"
      size="sm"
      variant="outline"
      disabled={readingAlarm}
      onClick={() => void readState()}
    />
  )

  return (
    <CommandPanel
      title="Subsistema Alarme"
      refreshing={refreshingAlarmParams}
      onAction={() => void refreshAlarmParams()}
      headerContent={headerContent}
    >
      <div className="flex w-full flex-col gap-6">
        <span className="text-sm" style={{ color: theme.text.opacity }}>
          A fonte dispara a sirene quando uma entrada de violação fica ativa por 3 s.
          Aqui você lê o estado, desliga ou inibe por um período e ajusta o toque de
          cada entrada.
        </span>

        <Section title="Estado atual">
          <AlarmState state={state} loading={readingAlarm} />
        </Section>

        <Section title="Comandos">
          <AlarmActions
            disabled={state?.present === false}
            sending={sendingAlarmCommand}
            onCommand={runCommand}
          />
        </Section>

        <Section title="Parâmetros">
          {loadingAlarmParams ? (
            <SkeletonCard mode="section" lineCount={4} />
          ) : alarmParams ? (
            <AlarmParamsForm
              params={alarmParams}
              saving={savingAlarmParams}
              onSave={(params) => void saveParams(params)}
            />
          ) : (
            <InfoBanner variant="warning">
              Os parâmetros do alarme ainda não estão cadastrados para este aparelho
              no servidor.
            </InfoBanner>
          )}
        </Section>
      </div>
    </CommandPanel>
  )
}

export { AlarmSubsystem }
