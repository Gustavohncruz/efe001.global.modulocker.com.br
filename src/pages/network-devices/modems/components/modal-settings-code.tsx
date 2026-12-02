import type { FC } from 'react'
import { CodeValue, SkeletonBlock, ModalContainer } from '@/components/common'
import { useTheme } from '@/theme'
import { useServicesModemSettingsCode } from '../services'

interface ModalSettingsCodeProps {
  modemId?: string
  serialNumber: string | null
  open: boolean
  onClose: () => void
}

/**
 * O código que o operador digita na bancada.
 *
 * Fica fora da listagem e sai só aqui, sob pedido: mostrá-lo em cada linha
 * revelaria o segredo de toda a frota a cada carga da tela, e é ele que baixa a
 * configuração inteira do aparelho.
 *
 * @param modemId aparelho
 * @param serialNumber série, para dar título ao modal
 * @param open a busca só dispara com ele aberto
 * @param onClose fecha o modal
 */
const ModalSettingsCode: FC<ModalSettingsCodeProps> = ({
  modemId,
  serialNumber,
  open,
  onClose
}) => {
  const { theme } = useTheme()

  const { settingsCode, loadingSettingsCode } = useServicesModemSettingsCode(
    modemId,
    open && !!modemId
  )

  return (
    <ModalContainer
      open={open}
      onClose={onClose}
      title="Código de provisionamento"
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-sm" style={{ color: theme.text.opacity }}>
            Número de série
          </span>
          <CodeValue valueType="copy">{serialNumber ?? '-'}</CodeValue>
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-sm" style={{ color: theme.text.opacity }}>
            Código de fabricação
          </span>

          {loadingSettingsCode ? (
            <SkeletonBlock className="h-9 w-full rounded-md" />
          ) : (
            <CodeValue valueType="code">
              {settingsCode?.settingsCode ?? '-'}
            </CodeValue>
          )}
        </div>

        <span className="text-sm" style={{ color: theme.text.opacity }}>
          Na bancada, o operador digita o código de fabricação. O restante da
          configuração, inclusive a série, é baixado pelo próprio script.
        </span>
      </div>
    </ModalContainer>
  )
}

export { ModalSettingsCode }
