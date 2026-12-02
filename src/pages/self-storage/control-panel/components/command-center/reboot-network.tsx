import { useEffect, useState, type FC } from 'react'
import toast from 'react-hot-toast'
import {
  InfoBanner,
  RefreshButton,
  SectionTitle,
  SkeletonCard
} from '@/components/common'
import { Input, Switch } from '@/components/form'
import { FormWrapper } from '@/components/wrappers-view'
import { useServicesAtrioOperations } from '../../services'
import { scheduledResetSchema } from '../../schema'
import type { IAtrioScheduledReset } from '../../types'

const NETWORK_RECOVERY_KEYS = [
  'NetworkRecoveryWifiEnabled',
  'NetworkRecoveryWifiOfflineMinutes',
  'NetworkRecoveryRebootEnabled',
  'NetworkRecoveryRebootOfflineMinutes'
]

const RebootNetwork: FC<{ serialNumber: string }> = ({ serialNumber }) => {
  const [config, setConfig] = useState<IAtrioScheduledReset | null>(null)
  const [loading, setLoading] = useState(false)

  const { scheduledReset } = useServicesAtrioOperations()

  const request = (
    values: Partial<IAtrioScheduledReset>,
    messages: { loading: string; success: string }
  ) => {
    setLoading(true)
    return toast
      .promise(scheduledReset({ serialNumber, ...values }), {
        ...messages,
        error: (error: Error) => error.message
      })
      .then(setConfig)
      .catch(() => undefined)
      .finally(() => setLoading(false))
  }

  const readConfig = () =>
    request(
      {},
      { loading: 'Lendo o reboot diário...', success: 'Configuração lida.' }
    )

  useEffect(() => {
    readConfig()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serialNumber])

  return (
    <div className="flex flex-col gap-6">
      <SectionTitle
        title="Reboot diário"
        action={<RefreshButton onClick={readConfig} loading={loading} />}
      />

      {!config && loading && <SkeletonCard mode="keyvalue" lineCount={4} />}

      {config && (
        <FormWrapper<IAtrioScheduledReset>
          initialValues={config}
          enableReinitialize
          validationSchema={scheduledResetSchema}
          onSubmit={(values) =>
            request(values, {
              loading: 'Gravando o reboot diário...',
              success: 'Reboot diário gravado.'
            })
          }
          confirmLabel="Gravar"
          confirmDisabled={loading}
        >
          <Switch name="enabled" label="Reboot diário ligado" />
          <Input name="hour" label="Hora" type="number" min={0} max={23} />
          <Input name="minute" label="Minuto" type="number" min={0} max={59} />
          <Input
            name="windowMinutes"
            label="Janela (minutos)"
            type="number"
            min={0}
          />
        </FormWrapper>
      )}

      <InfoBanner>
        O reset por falta de rede ({NETWORK_RECOVERY_KEYS.join(', ')}) é
        configurado nas Draft Settings, nesta Central de Comandos.
      </InfoBanner>
    </div>
  )
}

export { RebootNetwork }
