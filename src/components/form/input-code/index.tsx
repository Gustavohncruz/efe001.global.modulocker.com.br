import {
  Fragment,
  useRef,
  type ClipboardEvent,
  type KeyboardEvent
} from 'react'
import { twMerge } from 'tailwind-merge'
import { useTheme } from '@/theme'

interface InputCodeProps {
  value: string
  onChange: (value: string) => void
  length: number
  /** Use para separar o código em grupos com um traço (ex.: 4 em 8 dígitos). */
  groupSize?: number
  error?: boolean
  disabled?: boolean
  autoFocus?: boolean
  label?: string
}

const InputCode = ({
  value,
  onChange,
  length,
  groupSize,
  error = false,
  disabled = false,
  autoFocus = false,
  label = 'Dígito'
}: InputCodeProps) => {
  const { theme } = useTheme()
  const inputs = useRef<(HTMLInputElement | null)[]>([])

  const digits = Array.from(
    { length },
    (_, index) => value[index]?.trim() ?? ''
  )

  const focusAt = (index: number) =>
    inputs.current[Math.max(0, Math.min(index, length - 1))]?.focus()

  const setDigit = (index: number, digit: string) => {
    const next = [...digits]
    next[index] = digit
    onChange(
      next
        .map((item) => item || ' ')
        .join('')
        .trimEnd()
    )
  }

  const handleChange = (index: number, raw: string) => {
    const digit = raw.replace(/\D/g, '').slice(-1)

    setDigit(index, digit)
    if (digit && index < length - 1) focusAt(index + 1)
  }

  const handleKeyDown = (index: number, event: KeyboardEvent) => {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      focusAt(index - 1)
    }
  }

  const handlePaste = (event: ClipboardEvent) => {
    const pasted = event.clipboardData
      .getData('text')
      .replace(/\D/g, '')
      .slice(0, length)

    if (!pasted) return

    event.preventDefault()
    onChange(pasted)
    focusAt(pasted.length)
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {digits.map((digit, index) => (
        <Fragment key={index}>
          {groupSize && index > 0 && index % groupSize === 0 && (
            <span style={{ color: theme.text.opacity }}>–</span>
          )}
          <input
            ref={(element) => {
              inputs.current[index] = element
            }}
            value={digit}
            onChange={(event) => handleChange(index, event.target.value)}
            onKeyDown={(event) => handleKeyDown(index, event)}
            onPaste={handlePaste}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={1}
            disabled={disabled}
            autoFocus={autoFocus && index === 0}
            aria-label={`${label} ${index + 1}`}
            className={twMerge(
              'h-12 w-10 rounded-md border text-center font-mono text-xl outline-none',
              'border-slate-300 transition duration-300 focus:border-[#FF6500] focus:ring-1 focus:ring-[#FF6500]',
              error && 'border-red-500 focus:border-red-500 focus:ring-red-500',
              'disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400'
            )}
            style={{
              color: disabled ? undefined : theme.text.primary,
              backgroundColor: disabled ? undefined : theme.background.primary
            }}
          />
        </Fragment>
      ))}
    </div>
  )
}

export { InputCode }
