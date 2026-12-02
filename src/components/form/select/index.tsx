import { useState, useRef, useEffect } from 'react'
import { useField } from 'formik'
import { twMerge } from 'tailwind-merge'
import { IconChevronDown, IconSearch } from '@tabler/icons-react'
import { useTheme } from '@/theme'
import { Label } from '../label'

interface SelectOption {
  value: string
  label: string
  /** Linha secundária no dropdown, para desempatar opções de rótulo parecido. */
  description?: string
}

interface SelectBaseProps {
  label?: string
  required?: boolean
  options: SelectOption[]
  multiple?: boolean
  searchable?: boolean
  placeholder?: string
  disabled?: boolean
  /** Exibe um spinner no lugar da seta enquanto os dados da lista carregam. */
  loading?: boolean
  'aria-label'?: string
}

interface SelectFormikProps extends SelectBaseProps {
  name: string
  value?: undefined
  /** Callback opcional disparado após o Formik atualizar o campo (apenas seleção única). */
  onChange?: (value: string) => void
}

interface SelectStandaloneProps extends SelectBaseProps {
  name?: string
  value: string
  onChange: (value: string) => void
}

type SelectProps = SelectFormikProps | SelectStandaloneProps

const isStandalone = (props: SelectProps): props is SelectStandaloneProps =>
  props.value !== undefined

const Select = (props: SelectProps) => {
  const {
    label,
    required,
    options,
    multiple = false,
    searchable = false,
    placeholder = 'Selecione',
    disabled = false,
    loading = false,
    'aria-label': ariaLabel,
  } = props

  const standalone = isStandalone(props)

  const formikField =
    !standalone && props.name
      ? // eslint-disable-next-line react-hooks/rules-of-hooks
        useField(props.name)
      : null

  const currentValue = standalone
    ? props.value
    : (formikField?.[0]?.value ?? '')

  const hasError = formikField
    ? formikField[1].touched && formikField[1].error
    : false

  const errorMessage = formikField ? formikField[1].error : undefined

  const setValue = (val: string | string[]) => {
    if (standalone) {
      props.onChange(val as string)
    } else if (formikField) {
      formikField[2].setValue(val)
      if (typeof val === 'string') props.onChange?.(val)
    }
  }

  const setTouched = () => {
    if (formikField) {
      formikField[2].setTouched(true, false)
    }
  }

  const { theme } = useTheme()
  const [isOpen, setIsOpen] = useState(false)
  const [dropUp, setDropUp] = useState(false)
  const [search, setSearch] = useState('')
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Altura máxima do dropdown (max-h-72 = 18rem = 288px).
  const DROPDOWN_MAX_HEIGHT = 288

  const toggleOpen = () => {
    if (disabled || loading) return
    if (!isOpen) {
      const rect = dropdownRef.current?.getBoundingClientRect()
      if (rect) {
        const spaceBelow = window.innerHeight - rect.bottom
        setDropUp(spaceBelow < DROPDOWN_MAX_HEIGHT && rect.top > spaceBelow)
      }
    }
    setIsOpen((prev) => !prev)
  }

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
        setSearch('')
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const filteredOptions =
    searchable && search
      ? options.filter((opt) =>
          `${opt.label} ${opt.description ?? ''}`
            .toLowerCase()
            .includes(search.toLowerCase()),
        )
      : options

  const selectedValues: string[] = multiple
    ? Array.isArray(currentValue)
      ? currentValue
      : []
    : []

  const displayLabel = multiple
    ? selectedValues.length
      ? `${selectedValues.length} selecionado(s)`
      : placeholder
    : options.find((opt) => opt.value === currentValue)?.label || placeholder

  const handleSelect = (value: string) => {
    if (multiple) {
      const current = Array.isArray(currentValue) ? currentValue : []
      const next = current.includes(value)
        ? current.filter((v: string) => v !== value)
        : [...current, value]
      setValue(next)
    } else {
      setValue(value)
      setIsOpen(false)
      setSearch('')
    }
    setTouched()
  }

  return (
    <div className="relative flex flex-col" ref={dropdownRef}>
      {label && <Label label={label} required={required} />}
      <div
        role="button"
        aria-label={ariaLabel}
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : 0}
        onClick={toggleOpen}
        onKeyDown={(e) => {
          if (disabled) return
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            toggleOpen()
          }
        }}
        className={twMerge(
          'flex w-full items-center justify-between rounded-md border px-3 py-2 text-sm outline-none transition duration-300 cursor-pointer',
          'border-slate-300 focus:border-[#FF6500] focus:ring-1 focus:ring-[#FF6500]',
          isOpen && 'border-[#FF6500] ring-1 ring-[#FF6500]',
          hasError && 'border-red-500 focus:border-red-500 focus:ring-red-500',
          disabled &&
            'cursor-not-allowed bg-slate-100 border-slate-200 text-slate-400',
        )}
        style={{
          color: disabled
            ? undefined
            : currentValue
              ? theme.text.primary
              : theme.text.opacity,
          backgroundColor: disabled ? undefined : 'transparent',
        }}
      >
        <span className="truncate">{displayLabel}</span>
        {loading ? (
          <span
            className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-t-transparent"
            style={{ borderColor: theme.decoration.main, borderTopColor: 'transparent' }}
            aria-label="Carregando"
            role="status"
          />
        ) : (
          <IconChevronDown
            size={16}
            className={twMerge(
              'shrink-0 transition-transform',
              isOpen && 'rotate-180',
            )}
            style={{ color: theme.text.opacity }}
          />
        )}
      </div>

      {isOpen && (
        <div
          className={twMerge(
            'absolute z-20 max-h-72 w-full overflow-y-auto rounded-md border border-solid shadow-lg',
            dropUp ? 'bottom-full mb-1' : 'top-full mt-1',
          )}
          style={{
            backgroundColor: theme.background.secondary,
            borderColor: theme.border.secondary,
            scrollbarWidth: 'thin',
            scrollbarColor: `${theme.text.opacity} transparent`,
          }}
        >
          {searchable && (
            <div
              className="sticky top-0 flex items-center border-b border-solid px-3 py-2"
              style={{
                backgroundColor: theme.background.secondary,
                borderColor: theme.border.secondary,
              }}
            >
              <IconSearch size={14} style={{ color: theme.text.opacity }} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') e.preventDefault()
                }}
                placeholder="Buscar..."
                className="ml-2 w-full bg-transparent text-sm outline-none"
                style={{ color: theme.text.primary }}
              />
            </div>
          )}
          {filteredOptions.length === 0 ? (
            <div
              className="px-3 py-2 text-sm"
              style={{ color: theme.text.opacity }}
            >
              Nenhum resultado
            </div>
          ) : (
            filteredOptions.map((opt) => {
              const isSelected = multiple
                ? selectedValues.includes(opt.value)
                : currentValue === opt.value
              return (
                <div
                  key={opt.value}
                  role="button"
                  onClick={() => handleSelect(opt.value)}
                  className={twMerge(
                    'flex w-full cursor-pointer items-center px-3 py-2 text-left text-sm transition-colors',
                    isSelected ? 'bg-[#FF650015]' : 'hover:bg-[#FF650008]',
                  )}
                  style={{ color: theme.text.primary }}
                >
                  {multiple && (
                    <span
                      className={twMerge(
                        'mr-2 flex h-4 w-4 shrink-0 items-center justify-center rounded border',
                        isSelected
                          ? 'border-[#FF6500] bg-[#FF6500] text-white'
                          : 'border-slate-300',
                      )}
                    >
                      {isSelected && '✓'}
                    </span>
                  )}
                  {opt.description ? (
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate">{opt.label}</span>
                      <span
                        className="truncate text-xs"
                        style={{ color: theme.text.opacity }}
                      >
                        {opt.description}
                      </span>
                    </span>
                  ) : (
                    opt.label
                  )}
                </div>
              )
            })
          )}
        </div>
      )}

      {hasError && (
        <span className="mt-1 text-xs text-red-500">{errorMessage}</span>
      )}
    </div>
  )
}

export { Select }
