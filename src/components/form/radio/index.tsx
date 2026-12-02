import { useField } from 'formik'
import { twMerge } from 'tailwind-merge'
import { useTheme } from '@/theme'

interface RadioOption {
  value: string
  label: string
}

interface RadioProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'type'
> {
  name: string
  options: RadioOption[]
}

const RadioList = ({
  name,
  options,
  className,
  disabled,
  ...props
}: RadioProps) => {
  const [field, meta, helpers] = useField(name)
  const hasError = meta.touched && meta.error
  const { theme } = useTheme()
  return (
    <div className="flex flex-col gap-2">
      {options.map((option) => {
        const isSelected = field.value === option.value

        return (
          <label
            key={option.value}
            className={twMerge(
              'flex items-center gap-3',
              disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
            )}
          >
            <input
              {...props}
              disabled={disabled}
              type="radio"
              name={name}
              value={option.value}
              checked={isSelected}
              onChange={() => helpers.setValue(option.value)}
              onBlur={() => helpers.setTouched(true)}
              className="sr-only"
            />
            <div
              className={twMerge(
                'flex h-4 w-4 items-center justify-center rounded-full border transition-colors',
                isSelected
                  ? 'border-[#FF6500] bg-[#FF6500]'
                  : 'border-slate-300 bg-white',
                hasError && 'border-red-500',
                className,
              )}
            >
              {isSelected && (
                <div className="h-1.5 w-1.5 rounded-full bg-white" />
              )}
            </div>
            <span className="text-sm" style={{ color: theme.text.primary }}>
              {option.label}
            </span>
          </label>
        )
      })}
      {hasError && (
        <span className="mt-1 text-xs text-red-500">{meta.error}</span>
      )}
    </div>
  )
}

export { RadioList }
