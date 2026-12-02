import { useField } from 'formik'
import { twMerge } from 'tailwind-merge'
import { useTheme } from '@/theme'
import { Label } from '../label'

interface BaseSwitchProps {
  label?: string
  disabled?: boolean
}

interface FormikSwitchProps extends BaseSwitchProps {
  name: string
  checked?: never
  onCheck?: never
}

interface ControlledSwitchProps extends BaseSwitchProps {
  checked: boolean
  onCheck: () => void
  name?: never
}

type SwitchProps = FormikSwitchProps | ControlledSwitchProps

const Switch = ({ label, disabled = false, ...props }: SwitchProps) => {
  const isControlled = 'onCheck' in props && props.onCheck !== undefined

  const [field, meta, helpers] = isControlled
    ? [null, null, null]
    : // eslint-disable-next-line react-hooks/rules-of-hooks
      useField({ name: (props as FormikSwitchProps).name, type: 'checkbox' })

  const { theme } = useTheme()

  const isChecked = isControlled
    ? (props as ControlledSwitchProps).checked
    : field?.value

  const hasError = !isControlled && meta?.touched && meta?.error

  const handleClick = isControlled
    ? (props as ControlledSwitchProps).onCheck
    : () => helpers?.setValue(!field?.value)

  return (
    <div className="flex flex-col">
      <label className="flex items-center gap-2">
        <button
          type="button"
          role="switch"
          aria-checked={isChecked}
          disabled={disabled}
          onClick={handleClick}
          className={twMerge(
            'relative inline-flex h-4 w-10 shrink-0 items-center rounded-full border-none p-0 transition-colors duration-200 focus:outline-none cursor-pointer',
            disabled && 'cursor-not-allowed opacity-60',
            hasError && 'ring-1 ring-red-500'
          )}
          style={{
            backgroundColor: isChecked ? '#FF650066' : theme.border.secondary
          }}
        >
          <span
            className={twMerge(
              'absolute h-5 w-5 rounded-full shadow transition-all duration-200',
              isChecked ? 'right-0' : 'left-0'
            )}
            style={{
              backgroundColor: isChecked ? '#FF6500' : '#FFFFFF'
            }}
          />
        </button>
        {label && <Label label={label} />}
      </label>
      {hasError && (
        <span className="mt-1 text-xs text-red-500">{meta?.error}</span>
      )}
    </div>
  )
}

export { Switch }
