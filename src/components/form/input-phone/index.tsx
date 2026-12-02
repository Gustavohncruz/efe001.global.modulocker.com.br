import { useField } from 'formik'
import { InputMask } from '../input-mask'
import { brPhoneMask } from '@/constants'

const SHORT_PHONE_DIGITS = 10
const SHORT_PHONE_WARNING = 'Atenção: Telefone com 8 dígitos'

interface InputPhoneProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  name: string
  label?: string
  required?: boolean
}

const InputPhone = ({ name, label, required, ...props }: InputPhoneProps) => {
  const [field] = useField(name)
  const digits = String(field.value ?? '').replace(/\D/g, '')

  return (
    <InputMask
      {...props}
      name={name}
      label={label}
      required={required}
      mask={brPhoneMask}
      type="tel"
      warning={
        digits.length === SHORT_PHONE_DIGITS ? SHORT_PHONE_WARNING : undefined
      }
    />
  )
}

export { InputPhone }
