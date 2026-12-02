import type { FC } from 'react'
import toast from 'react-hot-toast'
import { IconAlertCircleFilled, IconCircleCheckFilled } from '@tabler/icons-react'
import { ModalContainer } from '@/components/common'
import { Button } from '@/components/form'
import { useTheme } from '@/theme'
import { useCondoActivationService } from '../services'
import { withFinishNotice } from '@/helpers/platform-notifications'

interface ActivationJourneyModalProps {
  open: boolean
  condoId: string
  onClose: () => void
}

/**
 * Resultado da ativação do condomínio no Modulocker: etapa por dispositivo com
 * o erro de cada falha e o reenvio, liberado só quando a janela de bloqueio
 * do disparo anterior expira.
 */
const ActivationJourneyModal: FC<ActivationJourneyModalProps> = ({
  open,
  condoId,
  onClose
}) => {
  const { theme } = useTheme()

  const {
    journey,
    result,
    canReactivate,
    refetchActivation,
    postCondoReactivate,
    loadingActivation
  } = useCondoActivationService(condoId, open)

  const hasData = journey.length > 0 || !!result

  const handleReactivate = () => {
    toast
      .promise(postCondoReactivate(condoId), {
        loading: 'Reenviando ativação...',
        success: withFinishNotice('Reativação enviada com sucesso!'),
        error: 'Falha ao reenviar a ativação.'
      })
      .then(() => refetchActivation())
  }

  return (
    <ModalContainer
      open={open}
      title="Ativação no Modulocker"
      size="md"
      onClose={onClose}
    >
      {loadingActivation ? (
        <div className="flex justify-center py-6">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#FF6500] border-t-transparent" />
        </div>
      ) : !hasData ? (
        <div className="flex flex-col items-center gap-4 py-4">
          <span className="text-sm" style={{ color: theme.text.opacity }}>
            Sem resultado de ativação registrado.
          </span>
          {canReactivate && (
            <Button label="Ativar Modulocker" onClick={handleReactivate} />
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {result && (
            <span
              className="text-sm font-semibold"
              style={{ color: theme.text.secondary }}
            >
              {result.failed === 0
                ? `Todos os ${result.total} modulocker(s) ativados.`
                : `${result.failed} de ${result.total} modulocker(s) falharam.`}
            </span>
          )}

          <div className="flex flex-col gap-2">
            {journey.map((item) => (
              <div
                key={item.ref}
                className="flex items-start justify-between gap-3"
              >
                <div className="flex items-center gap-2">
                  {item.success ? (
                    <IconCircleCheckFilled
                      size={16}
                      color={theme.text.success}
                    />
                  ) : (
                    <IconAlertCircleFilled size={16} color={theme.text.error} />
                  )}
                  <span
                    className="text-sm font-semibold"
                    style={{ color: theme.text.primary }}
                  >
                    {item.ref}
                  </span>
                </div>
                {!item.success && !!item.errorMessage && (
                  <span
                    className="text-right text-xs"
                    style={{ color: theme.text.opacity }}
                  >
                    {item.errorMessage}
                  </span>
                )}
              </div>
            ))}
          </div>

          {canReactivate && (
            <div className="flex justify-center pt-2">
              <Button label="Reativar Modulocker" onClick={handleReactivate} />
            </div>
          )}
        </div>
      )}
    </ModalContainer>
  )
}

export { ActivationJourneyModal }
