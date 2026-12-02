import type { FC } from 'react'
import toast from 'react-hot-toast'
import { Modal } from '@/components/common'
import { useResetMonitorTest } from '@/services/condominiums'

/** Prazo do teste de reset pelo monitor; fixo no device. */
const RESET_MONITOR_TIMEOUT_MINUTES = 20

interface ResetMonitorTestProps {
  open: boolean
  onClose: () => void
  serialNumber: string
}

/**
 * Confirmação do teste de reset pelo monitor da controladora. O device encerra
 * a comunicação com a controladora pelo resto da sessão e espera o monitor
 * dela reiniciar o equipamento. O armário fica travado até o reset — por isso
 * a confirmação.
 */
const ResetMonitorTest: FC<ResetMonitorTestProps> = ({
  open,
  onClose,
  serialNumber
}) => {
  const { start, isLoading } = useResetMonitorTest()

  const handleConfirm = async () => {
    if (!serialNumber) return

    try {
      await start(serialNumber)
      toast.success(
        'Teste de reset pelo monitor aceito. O terminal será travado até o reinício.'
      )
    } catch {
      toast.error('Não foi possível iniciar o teste de reset pelo monitor.')
    } finally {
      onClose()
    }
  }

  return (
    <Modal
      open={open}
      title="Testar monitor de reset"
      size="md"
      onClose={onClose}
      onConfirm={handleConfirm}
      confirmText="Iniciar teste"
      loading={isLoading}
    >
      <p className="text-[14px]">
        O device vai encerrar a comunicação com a controladora até reiniciar,
        para validar que o monitor da controladora reinicia o equipamento. O
        device continua respondendo pelo painel.
      </p>
      <p className="mt-2 text-[14px]">
        Enquanto o teste corre, a tela mostra que o teste está em execução e o
        armário <strong>não aceita entrega nem retirada</strong>. Se o
        equipamento não reiniciar em {RESET_MONITOR_TIMEOUT_MINUTES} minutos, o
        teste é registrado como falha e o app se reinicia.
      </p>
    </Modal>
  )
}

export { ResetMonitorTest }
