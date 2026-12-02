import { useState, type FC } from 'react'
import { IconArrowLeft } from '@tabler/icons-react'
import { useTheme } from '@/theme'
import { normalizeBrPhone } from '@/constants/masks'
import { Button, Input } from '@/components/form'
import { RESIDENT_REGISTER_TEXTS as T } from '../constants/texts'
import { isPhoneValid } from '../helpers'

// Formata os dígitos como telefone BR: (99) 9999-9999 ou (99) 99999-9999.
const maskPhone = (value: string) => {
  const digits = normalizeBrPhone(value).slice(0, 11)
  if (!digits) return ''
  if (digits.length <= 2) return digits.replace(/^(\d{0,2})/, '($1')
  if (digits.length <= 6) return digits.replace(/^(\d{2})(\d{0,4})/, '($1) $2')
  if (digits.length <= 10)
    return digits.replace(/^(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3')
  return digits.replace(/^(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3')
}

interface PhoneEntryProps {
  layout: 'desktop' | 'mobile'
  onSave: (phone: string) => void
  onCancel: () => void
}

/**
 * Formulário para o usuário informar um telefone quando a conta de WhatsApp não
 * é um número (kind === 'WppAccount'). O número informado fica guardado para
 * compor o payload do cadastro.
 */
const PhoneEntry: FC<PhoneEntryProps> = ({ layout, onSave, onCancel }) => {
  const { theme } = useTheme()
  const [value, setValue] = useState('')
  const valid = isPhoneValid(value)

  const field = (
    <Input
      name="phone"
      label={T.phone.label}
      placeholder={T.phone.placeholder}
      value={value}
      onChange={(e) => setValue(maskPhone(e.target.value))}
    />
  )

  if (layout === 'mobile') {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg border-none bg-transparent"
            style={{ color: theme.text.primary }}
          >
            <IconArrowLeft size={20} />
          </button>
          <p
            className="text-lg font-bold"
            style={{ color: theme.text.primary }}
          >
            {T.phone.title}
          </p>
        </div>
        {field}
        <Button
          label={T.phone.save}
          variant="primary"
          fullWidth
          disabled={!valid}
          onClick={() => onSave(value)}
        />
      </div>
    )
  }

  return (
    <div
      className="rounded-2xl border p-6"
      style={{
        backgroundColor: theme.background.secondary,
        borderColor: theme.border.secondary
      }}
    >
      <p
        className="mb-6 text-lg font-bold"
        style={{ color: theme.text.primary }}
      >
        {T.phone.title}
      </p>
      <div className="flex flex-col gap-6">
        {field}
        <div className="flex justify-end gap-3">
          <Button label={T.phone.cancel} variant="outline" onClick={onCancel} />
          <Button
            label={T.phone.save}
            variant="primary"
            disabled={!valid}
            onClick={() => onSave(value)}
          />
        </div>
      </div>
    </div>
  )
}

export { PhoneEntry }
