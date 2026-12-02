import type { FC } from 'react'
import { Button } from '@/components/form'
import { ModalContainer } from '@/components/common'
import { useTheme } from '@/theme'
import type { INetworkNode } from '../../types'

interface ModalRemoveNodeProps {
  /** `null` mantém o modal fechado. */
  node: INetworkNode | null
  loading: boolean
  onConfirm: () => void
  onClose: () => void
}

/**
 * Confirma a remoção de um dispositivo da rede.
 *
 * O aviso sobre os filhos aparece só quando há filhos: quem remove uma folha não
 * precisa saber da regra de promoção, e o texto genérico faria a pergunta parecer
 * mais grave do que é.
 *
 * @param node o dispositivo a remover
 * @param loading a remoção está em curso
 * @param onConfirm executa a remoção
 * @param onClose fecha sem remover
 */
const ModalRemoveNode: FC<ModalRemoveNodeProps> = ({
  node,
  loading,
  onConfirm,
  onClose
}) => {
  const { theme } = useTheme()

  const children = node?.children?.length ?? 0

  return (
    <ModalContainer
      open={!!node}
      onClose={onClose}
      title="Remover dispositivo?"
    >
      <div className="flex flex-col gap-4">
        <span>
          Você está prestes a remover <strong>{node?.name}</strong> da rede deste
          modem.
        </span>

        {children ? (
          <span className="text-sm" style={{ color: theme.text.opacity }}>
            {children} equipamento(s) estão ligados nele e passam a ficar
            pendurados um nível acima — eles continuam no cadastro.
          </span>
        ) : null}

        <div className="flex justify-end gap-3">
          <Button
            label="Cancelar"
            variant="outline"
            onClick={onClose}
            disabled={loading}
          />
          <Button label="Remover" onClick={onConfirm} disabled={loading} />
        </div>
      </div>
    </ModalContainer>
  )
}

export { ModalRemoveNode }
