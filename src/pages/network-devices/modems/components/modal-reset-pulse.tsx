import type { FC } from 'react'
import toast from 'react-hot-toast'
import { Input } from '@/components/form'
import { ModalContainer } from '@/components/common'
import { FormWrapper } from '@/components/wrappers-view'
import { useTheme } from '@/theme'
import type { IModemResetPulseResult } from '../../types'
import { resetPulseValidationSchema } from '../schema'
import { useServicesResetPulseModem } from '../services'

interface ModalResetPulseProps {
  modemId?: string
  serialNumber: string | null
  open: boolean
  onClose: () => void
  onSent: (durationSeconds: number) => void
}

const initialValues = { durationSeconds: 5 }

/**
 * @param modemId aparelho
 * @param serialNumber série, para dar título ao modal
 * @param open controla a exibição
 * @param onClose fecha o modal
 * @param onSent chamado só quando o modem recebeu o pedido, com a duração enviada em segundos
 */
const ModalResetPulse: FC<ModalResetPulseProps> = ({
  modemId,
  serialNumber,
  open,
  onClose,
  onSent
}) => {
  const { theme } = useTheme()

  const { sendResetPulse, sendingResetPulse } =
    useServicesResetPulseModem(modemId)

  const formSubmit = (values: typeof initialValues) => {
    const durationSeconds = Number(values.durationSeconds)

    toast
      .promise(
        sendResetPulse({
          data: { duration_seconds: durationSeconds }
        }) as Promise<IModemResetPulseResult>,
        {
          loading: 'Enviando ao modem...',
          success: (result) =>
            result?.sent
              ? 'O pulso de reset começou. Acompanhando até o fim...'
              : result?.busy
                ? 'Já há um pulso em execução neste modem.'
                : 'O modem não está conectado à plataforma.',
          error: 'Não foi possível enviar o pulso.'
        }
      )
      .then((result) => {
        if (result?.sent) onSent(durationSeconds)
        onClose()
      })
      .catch(() => undefined)
  }

  return (
    <ModalContainer
      open={open}
      onClose={onClose}
      title={
        serialNumber ? `Pulso de reset — ${serialNumber}` : 'Pulso de reset'
      }
    >
      <FormWrapper
        initialValues={initialValues}
        validationSchema={resetPulseValidationSchema}
        onSubmit={formSubmit}
        onCancel={onClose}
        confirmLabel="Enviar pulso"
        loading={sendingResetPulse}
      >
        <Input
          name="durationSeconds"
          label="Duração (segundos)"
          type="number"
          min={1}
          max={60}
          step={1}
          required
        />

        <span className="text-sm" style={{ color: theme.text.opacity }}>
          Durante esse tempo, a porta de telefone do modem vai de 0 V a −36 V.
        </span>
      </FormWrapper>
    </ModalContainer>
  )
}

export { ModalResetPulse }
