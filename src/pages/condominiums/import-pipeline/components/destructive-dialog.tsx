import { useState, type FC } from 'react'
import { InfoBanner, ModalContainer } from '@/components/common'
import { Checkbox } from '@/components/form'
import { useTheme } from '@/theme'
import type { IPipelineCounters } from '../../types'

interface DestructiveDialogProps {
  open: boolean
  kind: 'restart' | 'cancel'
  condoName: string
  counters?: IPipelineCounters
  loading?: boolean
  onClose: () => void
  onConfirm: () => void
}

/**
 * Recomeçar e cancelar são de mão única. O diálogo diz o que se perde **em
 * número**, porque "esta ação não pode ser desfeita" não informa nada a quem
 * passou a tarde resolvendo pendência.
 */
const DestructiveDialog: FC<DestructiveDialogProps> = ({
  open,
  kind,
  condoName,
  counters,
  loading,
  onClose,
  onConfirm
}) => {
  const { theme } = useTheme()
  const [acknowledged, setAcknowledged] = useState(false)

  const restart = kind === 'restart'
  const issues = counters?.issues ?? 0
  const stillOpen = (counters?.openBlockers ?? 0) + (counters?.openWarnings ?? 0)
  const resolved = Math.max(0, issues - stillOpen)

  return (
    <ModalContainer
      open={open}
      title={restart ? 'Recomeçar a importação' : 'Cancelar a importação'}
      onClose={() => {
        setAcknowledged(false)
        onClose()
      }}
      closeText="Voltar"
      onConfirm={() => {
        setAcknowledged(false)
        onConfirm()
      }}
      confirmText={restart ? 'Recomeçar' : 'Cancelar importação'}
      confirmDisabled={!acknowledged}
      loading={loading}
    >
      <div className="flex flex-col gap-4">
        <span className="text-sm" style={{ color: theme.text.primary }}>
          {restart
            ? `A importação de ${condoName} volta ao início: o legado é lido de novo e a análise recomeça do zero.`
            : `A importação de ${condoName} é apagada e o condomínio volta a ficar disponível para uma nova.`}
        </span>

        <InfoBanner variant="error">
          <div className="flex flex-col gap-1.5">
            <span className="font-semibold">Isto descarta a curadoria atual</span>
            <span className="font-normal">
              {`${counters?.items ?? 0} registro(s) de de-para, com tudo o que foi preenchido à mão.`}
            </span>
            <span className="font-normal">
              {`${resolved} pendência(s) já resolvida(s) — as justificativas registradas se perdem junto.`}
            </span>
            {(counters?.dismissed ?? 0) > 0 && (
              <span className="font-normal">
                {`${counters?.dismissed} registro(s) que você mandou não importar voltam a pedir decisão.`}
              </span>
            )}
            {restart && (counters?.applied ?? 0) > 0 && (
              <span className="font-normal">
                {`O que já entrou no destino (${counters?.applied}) continua lá, mas a importação deixa de saber disso.`}
              </span>
            )}
          </div>
        </InfoBanner>

        {restart && (
          <InfoBanner variant="warning">
            Para continuar de onde parou, sem perder nada, use "Corrigir e
            reaplicar".
          </InfoBanner>
        )}

        <Checkbox
          checked={acknowledged}
          onCheck={() => setAcknowledged(!acknowledged)}
          label="Entendi que a curadoria feita até aqui será perdida e não pode ser recuperada."
        />
      </div>
    </ModalContainer>
  )
}

export { DestructiveDialog }
