/* eslint-disable react-hooks/rules-of-hooks */

import { useContext, useState } from 'react'
import { useField, FormikContext } from 'formik'
import { twMerge } from 'tailwind-merge'
import { IconEye, IconEyeOff } from '@tabler/icons-react'
import { Label } from '../label'
import { useTheme } from '@/theme'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  name: string
  label?: string
  required?: boolean
  rows?: number
  /** Use para alertar sem invalidar o campo; ignorado quando há erro de validação. */
  warning?: string
}

function useOptionalField(name: string) {
  const formik = useContext(FormikContext)
  if (formik) {
    return useField(name)
  }
  return null
}

const Input = ({
  name,
  label,
  required,
  className,
  type,
  rows,
  style,
  warning,
  ...props
}: InputProps) => {
  const fieldResult = useOptionalField(name)
  const [showPassword, setShowPassword] = useState(false)
  const { theme } = useTheme()

  const field = fieldResult
    ? fieldResult[0]
    : {
        name,
        value: props.value,
        onChange: props.onChange as React.ChangeEventHandler<
          HTMLInputElement | HTMLTextAreaElement
        >,
        onBlur: props.onBlur as React.FocusEventHandler<
          HTMLInputElement | HTMLTextAreaElement
        >,
      }
  const meta = fieldResult
    ? fieldResult[1]
    : { touched: false, error: undefined }

  const hasError = meta.touched && meta.error
  const hasWarning = Boolean(warning) && !hasError
  const isPassword = type === 'password'
  const warningStyle = hasWarning
    ? { borderColor: theme.text.warning, outlineColor: theme.text.warning }
    : {}

  return (
    <div className="flex flex-col">
      {label && <Label label={label} required={required} />}
      <div className="relative">
        {rows ? (
          <textarea
            {...field}
            {...(props as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
            rows={rows}
            className={twMerge(
              'w-full rounded-md border px-3 py-2 text-sm outline-none transition-colors resize-none',
              'border-slate-300 focus:border-[#FF6500] focus:ring-1 focus:ring-[#FF6500] transition duration-300',
              hasError &&
                'border-red-500 focus:border-red-500 focus:ring-red-500',
              'disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200',
              className,
            )}
            style={{
              color: props.disabled ? undefined : theme.text.primary,
              ...warningStyle,
              ...style
            }}
          />
        ) : (
          <>
            <input
              {...field}
              {...props}
              type={isPassword && showPassword ? 'text' : type}
              className={twMerge(
                'w-full rounded-md border px-3 py-2 text-sm outline-none transition-colors',
                'border-slate-300 focus:border-[#FF6500] focus:ring-1 focus:ring-[#FF6500] transition duration-300',
                hasError &&
                  'border-red-500 focus:border-red-500 focus:ring-red-500',
                isPassword && 'pr-10',
                'disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200',
                className,
              )}
              style={{
                color: props.disabled ? undefined : theme.text.primary,
                ...warningStyle,
                ...style
              }}
            />

            {isPassword && (
              <span
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2 top-1/2 -translate-y-1/2 hover:text-[#FF6500] transition-colors cursor-pointer"
                style={{ color: theme.text.primary }}
              >
                {showPassword ? (
                  <IconEyeOff size={20} />
                ) : (
                  <IconEye size={20} />
                )}
              </span>
            )}
          </>
        )}
      </div>
      {hasError && (
        <span className="mt-1 text-xs text-red-500">{meta.error}</span>
      )}
      {hasWarning && (
        <span className="mt-1 text-xs" style={{ color: theme.text.warning }}>
          {warning}
        </span>
      )}
    </div>
  )
}

export { Input }
