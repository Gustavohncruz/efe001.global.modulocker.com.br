import { WrapperForm } from '@/components/common'
import { FormTitle } from '../../components'
import { Button, Input } from '@/components/form'
import type { ResetPasswordFormValues } from '../types'
import { validationSchema } from '../schema'
import { useTheme } from '@/theme'

interface FormResetPasswordProps {
  initialValues: ResetPasswordFormValues
  onSubmit: (values: ResetPasswordFormValues) => void
}

const FormResetPassword = ({
  initialValues,
  onSubmit
}: FormResetPasswordProps) => {
  const { theme } = useTheme()
  return (
    <div className="flex flex-col min-w-3/5 max-w-5/6">
      <FormTitle>Redefinir Senha</FormTitle>
      <WrapperForm
        initialValues={initialValues}
        onSubmit={(values) => onSubmit(values as ResetPasswordFormValues)}
        validationSchema={validationSchema}
        enableReinitialize
      >
        <Input name="password" label="Senha" type="password" required />
        <div className="my-3" style={{ color: theme.text.primary }}>
          A senha deve conter no mínimo 8 caracteres com letras maiúsculas e
          minúsculas, números e caracteres especiais como + . - [ ] * ~ _ @ # :
          ? e sem espaços
        </div>
        <Input
          name="confirmPassword"
          label="Confirmar Senha"
          type="password"
          required
        />
        <Button
          label="Enviar"
          type="submit"
          variant="primary"
          className="mt-4"
        />
      </WrapperForm>
    </div>
  )
}

export { FormResetPassword }
