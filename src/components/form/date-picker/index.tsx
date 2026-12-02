import { useState, useRef, useEffect, useLayoutEffect, useMemo } from 'react'
import { useField } from 'formik'
import { twMerge } from 'tailwind-merge'
import {
  IconCalendar,
  IconChevronLeft,
  IconChevronRight,
} from '@tabler/icons-react'
import { useTheme } from '@/theme'
import { Label } from '../label'

interface DatePickerBaseProps {
  label?: string
  required?: boolean
  minDate?: Date | string
  maxDate?: Date | string
  disabled?: boolean
  placeholder?: string
}

interface DatePickerFormikProps extends DatePickerBaseProps {
  name: string
  value?: undefined
  onChange?: never
}

interface DatePickerStandaloneProps extends DatePickerBaseProps {
  name?: never
  /** Valor controlado no formato "YYYY-MM-DD". */
  value: string
  onChange: (value: string) => void
}

type DatePickerProps = DatePickerFormikProps | DatePickerStandaloneProps

const isStandalone = (
  props: DatePickerProps,
): props is DatePickerStandaloneProps => props.value !== undefined

const MONTHS = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
]

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

const pad = (n: number) => String(n).padStart(2, '0')

/** Converte um valor (Date, string ISO ou "YYYY-MM-DD") para "YYYY-MM-DD". */
const toYMD = (value: unknown): string => {
  if (!value) return ''
  if (typeof value === 'string') return value.slice(0, 10)
  const date = value instanceof Date ? value : new Date(String(value))
  if (isNaN(date.getTime())) return ''
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** "YYYY-MM-DD" -> "DD/MM/AAAA". */
const formatDisplay = (ymd: string): string => {
  if (!ymd) return ''
  const [y, m, d] = ymd.split('-')
  return `${d}/${m}/${y}`
}

const DatePicker = (props: DatePickerProps) => {
  const {
    label,
    required,
    minDate,
    maxDate,
    disabled,
    placeholder = 'dd/mm/aaaa',
  } = props
  const { theme } = useTheme()

  const standalone = isStandalone(props)

  const formikField = standalone
    ? null
    : // eslint-disable-next-line react-hooks/rules-of-hooks
      useField(props.name)

  const valueYMD = toYMD(
    standalone ? props.value : (formikField?.[0]?.value ?? ''),
  )
  const minYMD = minDate ? toYMD(minDate) : ''
  const maxYMD = maxDate ? toYMD(maxDate) : ''

  const hasError = formikField
    ? formikField[1].touched && formikField[1].error
    : false
  const errorMessage = formikField ? formikField[1].error : undefined

  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)
  const [placement, setPlacement] = useState({ alignRight: false, dropUp: false })

  useLayoutEffect(() => {
    if (!isOpen || !triggerRef.current || !popoverRef.current) return
    const rect = triggerRef.current.getBoundingClientRect()
    const { offsetWidth: width, offsetHeight: height } = popoverRef.current
    const spaceBelow = window.innerHeight - rect.bottom
    const overflowsRight = rect.left + width > window.innerWidth - 8
    const fitsRightAligned = rect.right - width >= 8
    setPlacement({
      alignRight: overflowsRight && fitsRightAligned,
      dropUp: height + 4 > spaceBelow && rect.top > spaceBelow,
    })
  }, [isOpen])

  // Mês/ano em exibição no calendário
  const [view, setView] = useState(() => {
    const base = valueYMD || toYMD(new Date())
    const [y, m] = base.split('-').map(Number)
    return { year: y, month: m - 1 }
  })

  // Sincroniza a visão com o valor sempre que o calendário é aberto
  useEffect(() => {
    if (!isOpen) return
    const base = valueYMD || toYMD(new Date())
    const [y, m] = base.split('-').map(Number)
    setView({ year: y, month: m - 1 })
  }, [isOpen, valueYMD])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
        if (formikField) formikField[2].setTouched(true)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [formikField])

  const commit = (ymd: string) => {
    if (standalone) {
      props.onChange(ymd)
    } else if (formikField) {
      formikField[2].setValue(ymd ? new Date(ymd + 'T00:00:00') : '')
      formikField[2].setTouched(true)
    }
  }

  const handleSelect = (ymd: string) => {
    commit(ymd)
    setIsOpen(false)
  }

  const changeMonth = (delta: number) => {
    setView((prev) => {
      const date = new Date(prev.year, prev.month + delta, 1)
      return { year: date.getFullYear(), month: date.getMonth() }
    })
  }

  const days = useMemo(() => {
    const firstWeekday = new Date(view.year, view.month, 1).getDay()
    const daysInMonth = new Date(view.year, view.month + 1, 0).getDate()
    const cells: (string | null)[] = Array.from({ length: firstWeekday }, () => null)
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(`${view.year}-${pad(view.month + 1)}-${pad(d)}`)
    }
    return cells
  }, [view])

  const isDisabledDay = (ymd: string) =>
    (minYMD && ymd < minYMD) || (maxYMD && ymd > maxYMD)

  return (
    <div className="relative flex flex-col" ref={containerRef}>
      {label && <Label label={label} required={required} />}

      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((o) => !o)}
        className={twMerge(
          'flex w-full items-center justify-between rounded-md border px-3 py-2 text-sm outline-none transition duration-300',
          'border-slate-300 focus:border-[#FF6500] focus:ring-1 focus:ring-[#FF6500]',
          isOpen && 'border-[#FF6500] ring-1 ring-[#FF6500]',
          hasError && 'border-red-500 focus:border-red-500 focus:ring-red-500',
          disabled
            ? 'cursor-not-allowed bg-slate-100 border-slate-200 text-slate-400'
            : 'cursor-pointer',
        )}
        style={{
          color: disabled
            ? undefined
            : valueYMD
              ? theme.text.primary
              : theme.text.opacity,
          backgroundColor: disabled ? undefined : 'transparent',
        }}
      >
        <span>{valueYMD ? formatDisplay(valueYMD) : placeholder}</span>
        <IconCalendar
          size={16}
          style={{ color: disabled ? undefined : theme.text.opacity }}
        />
      </button>

      {isOpen && (
        <div
          ref={popoverRef}
          className={twMerge(
            'absolute top-full z-30 mt-1 w-72 max-w-full rounded-md border border-solid p-3 shadow-lg',
            placement.alignRight && 'right-0',
            placement.dropUp && 'top-auto bottom-full mt-0 mb-1',
          )}
          style={{
            backgroundColor: theme.background.secondary,
            borderColor: theme.border.secondary,
          }}
        >
          <div className="mb-2 flex items-center justify-between">
            <button
              type="button"
              onClick={() => changeMonth(-1)}
              className="rounded p-1 transition-colors hover:bg-[#FF650015]"
            >
              <IconChevronLeft size={18} style={{ color: theme.text.primary }} />
            </button>
            <span
              className="text-sm font-semibold"
              style={{ color: theme.text.primary }}
            >
              {MONTHS[view.month]} {view.year}
            </span>
            <button
              type="button"
              onClick={() => changeMonth(1)}
              className="rounded p-1 transition-colors hover:bg-[#FF650015]"
            >
              <IconChevronRight
                size={18}
                style={{ color: theme.text.primary }}
              />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1">
            {WEEKDAYS.map((wd) => (
              <div
                key={wd}
                className="py-1 text-center text-xs font-medium"
                style={{ color: theme.text.opacity }}
              >
                {wd}
              </div>
            ))}

            {days.map((ymd, idx) => {
              if (!ymd) return <div key={`empty-${idx}`} />
              const day = Number(ymd.split('-')[2])
              const selected = ymd === valueYMD
              const dayDisabled = isDisabledDay(ymd)
              return (
                <button
                  key={ymd}
                  type="button"
                  disabled={!!dayDisabled}
                  onClick={() => handleSelect(ymd)}
                  className={twMerge(
                    'mx-auto flex aspect-square w-full max-w-8 items-center justify-center rounded-full text-sm transition-colors',
                    selected
                      ? 'bg-[#FF6500] text-white'
                      : 'hover:bg-[#FF650015]',
                    dayDisabled && 'cursor-not-allowed opacity-30 hover:bg-transparent',
                  )}
                  style={selected ? undefined : { color: theme.text.primary }}
                >
                  {day}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {hasError && (
        <span className="mt-1 text-xs text-red-500">{errorMessage}</span>
      )}
    </div>
  )
}

export { DatePicker }
