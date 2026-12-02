import { useRef, useState } from 'react'
import { IconFilter, IconSearch, IconX } from '@tabler/icons-react'
import { twMerge } from 'tailwind-merge'
import { useTheme } from '@/theme/theme-wrapper'
import { Badge, IconButton, Tooltip } from '@/components/common'

interface InputSearchProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'type'
> {
  onSearch?: (value: string) => void
}

const InputSearch = ({ className, onChange, ...props }: InputSearchProps) => {
  const { theme } = useTheme()
  const inputRef = useRef<HTMLInputElement>(null)
  const [internalValue, setInternalValue] = useState(
    props.defaultValue !== undefined ? String(props.defaultValue) : ''
  )

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInternalValue(e.target.value)
    onChange?.(e)
  }

  // Quando `value` é informado o campo é controlado por quem o usa (ex.:
  // `FilterTextField`, que reflete o filtro ativo); sem ele, vale o estado
  // interno. O botão de limpar segue o valor que está de fato na tela.
  const currentValue =
    props.value !== undefined ? String(props.value) : internalValue

  const handleClear = () => {
    setInternalValue('')
    if (inputRef.current) {
      const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        'value'
      )?.set
      nativeInputValueSetter?.call(inputRef.current, '')
      inputRef.current.dispatchEvent(new Event('input', { bubbles: true }))
    }
    if (onChange) {
      const syntheticEvent = {
        target: { value: '', name: props.name }
      } as React.ChangeEvent<HTMLInputElement>
      onChange(syntheticEvent)
    }
  }

  return (
    <div
      className={twMerge(
        'flex h-fit w-full items-center rounded-md border transition duration-300',
        'border-slate-300 focus-within:border-[#FF6500] focus-within:ring-1 focus-within:ring-[#FF6500]',
        className
      )}
    >
      <IconSearch
        size={18}
        className="ml-3 shrink-0"
        style={{ color: theme.text.secondary }}
      />
      <input
        {...props}
        ref={inputRef}
        onChange={handleChange}
        type="text"
        className="w-full bg-transparent py-2 pr-3 pl-2 text-sm outline-none"
        style={{ color: theme.text.primary }}
      />
      {currentValue.length > 0 && (
        <Tooltip text="Limpar Busca">
          <IconX
            size={16}
            className="mr-3 shrink-0 cursor-pointer"
            style={{ color: theme.text.secondary }}
            onClick={handleClear}
          />
        </Tooltip>
      )}
    </div>
  )
}

interface SearchContainerProps {
  placeholder: string
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void
  defaultValue?: string
  activeFiltersCount?: number
  onToggleFilters?: () => void
  className?: string
}

const SearchContainer = ({
  placeholder,
  onChange,
  defaultValue,
  activeFiltersCount,
  onToggleFilters,
  className
}: SearchContainerProps) => {
  const { theme } = useTheme()

  return (
    <div className={twMerge('flex w-full items-center gap-1', className)}>
      <InputSearch
        placeholder={placeholder}
        defaultValue={defaultValue}
        onChange={onChange}
      />
      {onToggleFilters && (
        <Tooltip text="Filtros">
          <IconButton onClick={onToggleFilters}>
            <Badge count={activeFiltersCount}>
              <IconFilter size={22} color={theme.text.secondary} />
            </Badge>
          </IconButton>
        </Tooltip>
      )}
    </div>
  )
}

export { InputSearch, SearchContainer }
