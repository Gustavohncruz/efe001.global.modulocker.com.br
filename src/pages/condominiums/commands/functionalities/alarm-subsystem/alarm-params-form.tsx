import type { FC, ReactNode } from 'react'
import { useFormikContext } from 'formik'
import { IconBell, IconClock } from '@tabler/icons-react'
import { FormTitle, Input, Select, Switch } from '@/components/form'
import { FormWrapper } from '@/components/wrappers-view'
import { useTheme } from '@/theme'
import type { IPowerAlarmParams, PowerAlarmSirenMode } from '../../types'
import {
  SCAN_SECONDS_MAX,
  SCAN_SECONDS_MIN,
  SIREN_SECONDS_MAX,
  SIREN_SECONDS_MIN,
  alarmParamsSchema
} from '../../schema'

const SIREN_MODE_OPTIONS: { value: PowerAlarmSirenMode; label: string; description: string }[] = [
  {
    value: 'pulse',
    label: 'Toque único',
    description: 'Um toque com a duração abaixo'
  },
  {
    value: 'cycle',
    label: 'Intermitente',
    description: 'Vários toques com pausa entre eles'
  },
  {
    value: 'continuous',
    label: 'Contínuo',
    description: 'Toca até a sirene ser inibida ou o alarme desligado'
  }
]

interface HintedProps {
  hint: string
  className?: string
  children: ReactNode
}

const Hinted: FC<HintedProps> = ({ hint, className, children }) => {
  const { theme } = useTheme()

  return (
    <div className={`flex flex-col gap-1 ${className ?? ''}`}>
      {children}
      <span className="text-xs" style={{ color: theme.text.opacity }}>
        {hint}
      </span>
    </div>
  )
}

const InputFields: FC<{ index: number; disabled: boolean }> = ({
  index,
  disabled
}) => {
  const { values } = useFormikContext<IPowerAlarmParams>()
  const mode = values.inputs[index]?.mode
  const prefix = `inputs.${index}`

  return (
    <div className="grid grid-cols-12 gap-4">
      <Hinted
        className="col-span-12 md:col-span-6"
        hint={`Ligado, manter a entrada ${index + 1} ativa por 3 s dispara a sirene. Desligado, a entrada não dispara nada nem gera evento.`}
      >
        <Switch name={`${prefix}.enabled`} label="Alarme ativo" disabled={disabled} />
      </Hinted>

      <Hinted
        className="col-span-12 md:col-span-6"
        hint="Como a sirene toca quando esta entrada dispara."
      >
        <Select
          name={`${prefix}.mode`}
          label="Toque da sirene"
          options={SIREN_MODE_OPTIONS}
          disabled={disabled}
        />
      </Hinted>

      {mode !== 'continuous' && (
        <Hinted
          className="col-span-12 md:col-span-4"
          hint={`Quanto dura cada toque. A fonte guarda de ${SIREN_SECONDS_MIN.toLocaleString('pt-BR')} a ${SIREN_SECONDS_MAX.toLocaleString('pt-BR')} s.`}
        >
          <Input
            name={`${prefix}.onSeconds`}
            label="Duração do toque (s)"
            type="number"
            step="0.1"
            disabled={disabled}
          />
        </Hinted>
      )}

      {mode === 'cycle' && (
        <>
          <Hinted
            className="col-span-12 md:col-span-4"
            hint="Silêncio entre um toque e o seguinte."
          >
            <Input
              name={`${prefix}.offSeconds`}
              label="Pausa entre toques (s)"
              type="number"
              step="0.1"
              disabled={disabled}
            />
          </Hinted>

          <Hinted
            className="col-span-12 md:col-span-4"
            hint="Quantas vezes a sirene toca a cada disparo."
          >
            <Input
              name={`${prefix}.cycles`}
              label="Número de toques"
              type="number"
              step="1"
              disabled={disabled}
            />
          </Hinted>
        </>
      )}
    </div>
  )
}

interface AlarmParamsFormProps {
  params: IPowerAlarmParams
  saving: boolean
  onSave: (params: IPowerAlarmParams) => void
}

const AlarmParamsForm: FC<AlarmParamsFormProps> = ({ params, saving, onSave }) => (
  <FormWrapper<IPowerAlarmParams>
    initialValues={params}
    validationSchema={alarmParamsSchema}
    onSubmit={onSave}
    enableReinitialize
    loading={saving}
    confirmLabel="Salvar parâmetros"
  >
    {params.inputs.map((_, index) => (
      <div key={index} className="flex flex-col gap-4">
        <FormTitle title={`Entrada ${index + 1}`} icon={<IconBell size={20} />} />
        <InputFields index={index} disabled={saving} />
      </div>
    ))}

    <FormTitle title="Leitura" icon={<IconClock size={20} />} />
    <Hinted
      hint={`De quanto em quanto tempo o aparelho confere a fonte e reaplica os parâmetros acima, de ${SCAN_SECONDS_MIN} a ${SCAN_SECONDS_MAX} s. Violação e normalização são vistas a cada 5 s, independentemente deste valor.`}
    >
      <Input
        name="scanIntervalSeconds"
        label="Intervalo de leitura (s)"
        type="number"
        step="1"
        disabled={saving}
      />
    </Hinted>
  </FormWrapper>
)

export { AlarmParamsForm }
