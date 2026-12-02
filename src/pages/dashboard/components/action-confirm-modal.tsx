import { useState, type FC } from 'react'
import { ModalContainer } from '@/components/common'
import { Select } from '@/components/form'
import { useTheme } from '@/theme'
import type { IndicatorAction, IndicatorItem } from '@/pages/dashboard/types'

interface ActionConfirmModalProps {
  action: IndicatorAction
  items: IndicatorItem[]
  running: boolean
  onConfirm: (params?: Record<string, string>) => void
  onClose: () => void
}

const ActionConfirmModal: FC<ActionConfirmModalProps> = ({
  action,
  items,
  running,
  onConfirm,
  onClose
}) => {
  const { theme } = useTheme()
  const [valores, setValores] = useState<Record<string, string>>({})
  const params = action.params ?? []
  const [item] = items
  const completo = params.every((param) => !!valores[param.key])

  return (
    <ModalContainer
      open
      size="md"
      title={action.label}
      onClose={onClose}
      onConfirm={() => onConfirm(params.length ? valores : undefined)}
      confirmText={action.label}
      confirmDisabled={!completo}
      loading={running}
    >
      <div className="flex flex-col gap-3 text-left text-sm">
        <span>{action.description}</span>
        <span style={{ color: theme.text.opacity }}>
          {items.length === 1
            ? `Item: ${item.label}`
            : `${items.length} itens selecionados`}
        </span>
        {params.map((param) => {
          const opcoes = item?.options?.[param.key] ?? []
          return opcoes.length ? (
            <Select
              key={param.key}
              label={param.label}
              options={opcoes}
              value={valores[param.key] ?? ''}
              onChange={(valor) =>
                setValores((atual) => ({ ...atual, [param.key]: valor }))
              }
              searchable
              required
            />
          ) : (
            <span key={param.key} style={{ color: theme.text.error }}>
              Não há opções de {param.label.toLowerCase()} para este item.
            </span>
          )
        })}
        {action.destructive && (
          <span style={{ color: theme.text.warning }}>
            Esta ação não pode ser desfeita e fica registrada na auditoria.
          </span>
        )}
      </div>
    </ModalContainer>
  )
}

export { ActionConfirmModal }
