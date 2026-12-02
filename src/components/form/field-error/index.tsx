import type { FC } from 'react'
import { useTheme } from '@/theme'

interface FieldErrorProps {
  message?: string
}

/**
 * Mensagem de validação de campos que não a renderizam sozinhos — `SelectSheet`,
 * pickers e afins. `Input` e `Select` já mostram o erro do Formik internamente.
 */
const FieldError: FC<FieldErrorProps> = ({ message }) => {
  const { theme } = useTheme()

  if (!message) return null

  return (
    <span
      className="mt-1 block text-xs"
      style={{ color: theme.text.error ?? theme.decoration.main }}
    >
      {message}
    </span>
  )
}

export { FieldError }
