import { useField } from 'formik'
import { Label, Input } from '..'
import type { MaskPattern, NormalizedMask } from '@/constants/masks'

interface InputMaskProps extends React.InputHTMLAttributes<HTMLInputElement> {
  name: string
  label?: string
  required?: boolean
  mask: MaskPattern | NormalizedMask // Ex: "999.999.999-99" onde 9=dígito, A=letra, X=alfanumérico, *=qualquer
  /** Use para alertar sem invalidar o campo; ignorado quando há erro de validação. */
  warning?: string
}

const applyMask = (value: string, mask: string): string => {
  if (!value) return ''

  const cleanValue = value.replace(/[^a-zA-Z0-9]/g, '')
  let maskedValue = ''
  let valueIndex = 0

  for (let i = 0; i < mask.length && valueIndex < cleanValue.length; i++) {
    const maskChar = mask[i]
    const valueChar = cleanValue[valueIndex]

    if (maskChar === '9') {
      if (/\d/.test(valueChar)) {
        maskedValue += valueChar
        valueIndex++
      } else {
        break
      }
    } else if (maskChar === 'A') {
      if (/[a-zA-Z]/.test(valueChar)) {
        maskedValue += valueChar
        valueIndex++
      } else {
        break
      }
    } else if (maskChar === 'X') {
      // Alfanumérico: letras são normalizadas em maiúsculas (ex.: CNPJ alfanumérico).
      if (/[a-zA-Z0-9]/.test(valueChar)) {
        maskedValue += valueChar.toUpperCase()
        valueIndex++
      } else {
        break
      }
    } else if (maskChar === '*') {
      maskedValue += valueChar
      valueIndex++
    } else {
      maskedValue += maskChar
      if (valueChar === maskChar) {
        valueIndex++
      }
    }
  }

  return maskedValue
}

const InputMask = ({
  name,
  label,
  required,
  mask,
  warning,
  ...props
}: InputMaskProps) => {
  const [field, , helpers] = useField(name)

  const { pattern, normalize } =
    typeof mask === 'object' ? mask : { pattern: mask, normalize: undefined }

  const normalizeValue = (value: string): string =>
    normalize ? normalize(value) : value

  const getMask = (value: string): string => {
    return typeof pattern === 'function' ? pattern(value) : pattern
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = normalizeValue(e.target.value)
    const currentMask = getMask(rawValue)
    const maskedValue = applyMask(rawValue, currentMask)
    helpers.setValue(maskedValue)
  }

  const fieldValue = normalizeValue(field.value || '')
  const currentMask = getMask(fieldValue)
  const displayValue = applyMask(fieldValue, currentMask)
  const placeholder = currentMask
    .replace(/9/g, '_')
    .replace(/A/g, '_')
    .replace(/X/g, '_')
    .replace(/\*/g, '_')

  return (
    <div className="flex flex-col">
      {label && <Label label={label} required={required} />}
      <Input
        {...field}
        {...props}
        warning={warning}
        value={displayValue}
        onChange={handleChange}
        placeholder={placeholder}
      />
    </div>
  )
}

export { InputMask }
