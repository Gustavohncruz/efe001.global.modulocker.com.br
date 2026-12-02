import type { FC } from 'react'
import { useTheme } from '@/theme'
import { RESIDENT_REGISTER_TEXTS as T } from '../constants/texts'
import { alpha, type DeliveryMode } from '../helpers'

interface OptionCardProps {
  title: string
  description: string
  selected: boolean
  onSelect: () => void
}

/** Cartão selecionável (radio) para o modo de entrega acessível. */
const OptionCard: FC<OptionCardProps> = ({
  title,
  description,
  selected,
  onSelect
}) => {
  const { theme } = useTheme()

  return (
    <button
      type="button"
      onClick={onSelect}
      className="w-full cursor-pointer rounded-xl border-[1.5px] p-3 text-left transition-all"
      style={{
        borderColor: selected ? theme.decoration.main : theme.border.secondary,
        backgroundColor: selected ? alpha(theme.decoration.main, 0.08) : 'transparent'
      }}
    >
      <div className="flex items-start gap-2">
        <span
          className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border"
          style={{
            borderColor: selected ? theme.decoration.main : theme.border.secondary,
            backgroundColor: selected ? theme.decoration.main : 'transparent'
          }}
        >
          {selected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
        </span>
        <div>
          <p
            className="text-[15px] font-semibold"
            style={{ color: theme.text.primary }}
          >
            {title}
          </p>
          <p
            className="mt-0.5 text-[13px]"
            style={{ color: theme.text.opacity }}
          >
            {description}
          </p>
        </div>
      </div>
    </button>
  )
}

interface AccessibleDeliveryOptionsProps {
  value: DeliveryMode
  onChange: (mode: DeliveryMode) => void
}

/** Bloco com as opções de entrega acessível (mostrado quando PCD). */
const AccessibleDeliveryOptions: FC<AccessibleDeliveryOptionsProps> = ({
  value,
  onChange
}) => {
  const { theme } = useTheme()

  return (
    <div>
      <p
        className="mb-2 text-sm font-bold"
        style={{ color: theme.text.primary }}
      >
        {T.accessibleDelivery.question}
      </p>
      <div className="flex flex-col gap-3 text-left">
        <OptionCard
          title={T.accessibleDelivery.preferential.title}
          description={T.accessibleDelivery.preferential.description}
          selected={value === 'preferential'}
          onSelect={() => onChange('preferential')}
        />
        <OptionCard
          title={T.accessibleDelivery.exclusive.title}
          description={T.accessibleDelivery.exclusive.description}
          selected={value === 'exclusive'}
          onSelect={() => onChange('exclusive')}
        />
      </div>
    </div>
  )
}

export { AccessibleDeliveryOptions }
