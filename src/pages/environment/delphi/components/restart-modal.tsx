import type { FC } from 'react'
import { FormikProvider, useFormik } from 'formik'
import { toast } from 'react-hot-toast'
import { InfoBanner, ModalContainer } from '@/components/common'
import { Input } from '@/components/form'
import { useTheme } from '@/theme'
import type { ServiceRow } from '../helpers'
import { RESTART_REASON_MAX, restartSchema } from '../schema'
import { useServicesDelphiRestart } from '../services'

interface RestartModalProps {
  hostId: string
  hostLabel: string
  service: ServiceRow
  onClose: () => void
  onDone: () => void
}

const RestartModal: FC<RestartModalProps> = ({
  hostId,
  hostLabel,
  service,
  onClose,
  onDone
}) => {
  const { theme } = useTheme()
  const { restartService, restarting } = useServicesDelphiRestart()

  const formik = useFormik({
    initialValues: { reason: '' },
    validationSchema: restartSchema,
    validateOnMount: true,
    onSubmit: ({ reason }) =>
      toast
        .promise(restartService(hostId, service.name, reason.trim()), {
          loading: `Pedindo o reinício de ${service.label}…`,
          success:
            'Reinício pedido. O resultado aparece no histórico em até um minuto.',
          error: 'O ews038 recusou o reinício.'
        })
        .then(
          () => {
            onDone()
            onClose()
          },
          () => undefined
        )
  })

  return (
    <ModalContainer
      title={`Reiniciar ${service.label}?`}
      open
      size="lg"
      onClose={onClose}
      onConfirm={formik.submitForm}
      confirmText="Reiniciar agora"
      confirmDisabled={!formik.isValid}
      loading={restarting}
    >
      <FormikProvider value={formik}>
        <div className="flex flex-col gap-4 text-left">
          <span className="font-mono text-sm font-semibold break-all">
            {service.name} · {hostLabel}
          </span>
          <InfoBanner variant="warning">
            O serviço fica fora do ar por alguns segundos. Se ele não parar em
            30 s, o processo é encerrado à força.
          </InfoBanner>
          <Input
            name="reason"
            label="Motivo"
            required
            rows={3}
            maxLength={RESTART_REASON_MAX}
          />
          <span className="text-xs" style={{ color: theme.text.opacity }}>
            Vai para o histórico e para o audit log com o seu usuário.
          </span>
        </div>
      </FormikProvider>
    </ModalContainer>
  )
}

export { RestartModal }
