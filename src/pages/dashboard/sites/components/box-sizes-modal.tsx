import type { FC } from 'react'
import { ModalContainer } from '@/components/common'
import { useTheme } from '@/theme'
import type { IBoxQuantityInfo } from '../../types'

/** Ordem e rótulos dos tamanhos, como aparecem no modal "Total". */
const SIZE_LABELS: { key: keyof IBoxQuantityInfo; label: string }[] = [
  { key: 'p', label: 'P' },
  { key: 'm', label: 'M' },
  { key: 'g', label: 'G' },
  { key: 'gg', label: 'GG' },
  { key: 'foodBox', label: 'Alimentos' }
]

interface BoxSizesModalProps {
  open: boolean
  title: string
  boxes?: IBoxQuantityInfo
  onClose: () => void
}

/** Detalhamento por tamanho de box do card de estatística selecionado. */
const BoxSizesModal: FC<BoxSizesModalProps> = ({
  open,
  title,
  boxes,
  onClose
}) => {
  const { theme } = useTheme()

  // `foodBox` não vem em todos os escopos — some do modal em vez de exibir "0".
  const sizes = SIZE_LABELS.filter(
    ({ key }) => boxes?.[key] !== undefined && boxes?.[key] !== null
  )

  return (
    <ModalContainer open={open} title={title} size="2xl" onClose={onClose}>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {sizes.map(({ key, label }) => (
          <div
            key={key}
            className="flex flex-col justify-between gap-6 rounded-xl border p-4"
            style={{
              backgroundColor: theme.background.primary,
              borderColor: theme.border.secondary
            }}
          >
            <span
              className="text-sm font-semibold"
              style={{ color: theme.text.opacity }}
            >
              {label}
            </span>
            <span
              className="self-end text-2xl font-bold"
              style={{ color: theme.text.primary }}
            >
              {boxes?.[key] ?? 0}
            </span>
          </div>
        ))}
      </div>
    </ModalContainer>
  )
}

export { BoxSizesModal }
