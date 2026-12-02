import { useField } from 'formik'
import { twMerge } from 'tailwind-merge'
import { IconCheck } from '@tabler/icons-react'
import { useTheme } from '@/theme'

interface BaseCheckboxProps {
  label?: string
  labelPosition?: 'start' | 'end'
  className?: string
}

interface FormikCheckboxProps
  extends
    BaseCheckboxProps,
    Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  name: string
  checked?: never
  onCheck?: never
}

interface ControlledCheckboxProps extends BaseCheckboxProps {
  checked: boolean
  onCheck: () => void
  /** Use quando o campo depende de algo ainda não escolhido na tela. */
  disabled?: boolean
  name?: never
}

type CheckboxProps = FormikCheckboxProps | ControlledCheckboxProps

const Checkbox = ({
  label,
  labelPosition = 'end',
  className,
  ...props
}: CheckboxProps) => {
  const isControlled = 'onCheck' in props && props.onCheck !== undefined

  const [field, meta] = isControlled
    ? [null, null]
    : // eslint-disable-next-line react-hooks/rules-of-hooks
      useField({ name: (props as FormikCheckboxProps).name, type: 'checkbox' })

  const isChecked = isControlled
    ? (props as ControlledCheckboxProps).checked
    : field?.value

  const hasError = !isControlled && meta?.touched && meta?.error

  const handleChange = isControlled
    ? (props as ControlledCheckboxProps).onCheck
    : undefined

  const isDisabled = Boolean(
    (props as { disabled?: boolean }).disabled
  )

  return (
    <div className="flex min-w-0 flex-col">
      <label
        className={twMerge(
          'relative flex items-center gap-2 cursor-pointer',
          labelPosition === 'start' && 'flex-row-reverse justify-end',
          isDisabled && 'cursor-not-allowed opacity-60',
        )}
      >
        {isControlled ? (
          <input
            type="checkbox"
            checked={isChecked}
            onChange={handleChange}
            disabled={isDisabled}
            className="sr-only"
          />
        ) : (
          <input
            {...field}
            {...(props as FormikCheckboxProps)}
            type="checkbox"
            checked={isChecked}
            className="sr-only"
          />
        )}
        <div
          className={twMerge(
            // shrink-0: sem isso o flex espreme a caixa quando o label quebra em
            // várias linhas e o quadrado vira um retângulo.
            'flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors',
            isChecked
              ? 'border-[#FF6500] bg-[#FF6500]'
              : 'border-slate-300 bg-white',
            isDisabled && !isChecked && 'bg-slate-100',
            hasError && 'border-red-500',
            className,
          )}
        >
          {/*
            O ícone fica sempre montado (só invisível quando desmarcado): a
            caixa é um flex container, e quem define a baseline dela é o
            primeiro filho. Montar/desmontar o ícone movia essa baseline ~2px,
            e o checkbox "pulava" para baixo ao ser marcado sempre que o
            container pai alinha por baseline (ex.: o `inline-flex` do Tooltip
            nas células de tabela).
          */}
          <IconCheck
            size={12}
            className={twMerge('text-white', !isChecked && 'invisible')}
          />
        </div>
        {label && <CheckboxLabel label={label} />}
      </label>
      {hasError && (
        <span className="mt-1 text-xs text-red-500">{meta?.error}</span>
      )}
    </div>
  )
}

const CheckboxLabel = ({ label }: { label: string }) => {
  const { theme } = useTheme()
  return (
    <span
      className="min-w-0 text-sm leading-snug wrap-break-word"
      style={{ color: theme.text.primary }}
    >
      {label}
    </span>
  )
}

export { Checkbox }
