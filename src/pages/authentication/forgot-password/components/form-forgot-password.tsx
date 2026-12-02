import { Link } from 'react-router-dom'
import { WrapperForm } from '@/components/common'
import { InputCodeCountryPhone } from '@/components/form/input-code-country-phone'
import { Button } from '@/components/form'
import type { ForgotPasswordFormValues } from '../types'
import { validationSchema } from '../schema'
import { FormTitle } from '../../components'
import { useTheme } from '@/theme'

interface FormForgotPasswordProps {
  initialValues: ForgotPasswordFormValues
  onSubmit: (values: ForgotPasswordFormValues) => void
}

const FormForgotPassword = ({
  initialValues,
  onSubmit
}: FormForgotPasswordProps) => {
  const { theme } = useTheme()
  return (
    <div className="flex flex-col min-w-3/5 max-w-5/6">
      <FormTitle>Esqueci minha senha</FormTitle>
      <div className="mb-7" style={{ color: theme.text.primary }}>
        Informe o telefone celular para receber o link de redefinição de senha
      </div>
      <WrapperForm
        initialValues={initialValues}
        onSubmit={(values) => onSubmit(values as ForgotPasswordFormValues)}
        validationSchema={validationSchema}
      >
        <InputCodeCountryPhone name="phone" required />
        <div className="flex justify-end items-center">
          <Link
            to="/authentication/login"
            className="font-normal text-sm text-[#FF6500]! hover:underline!"
          >
            Entrar com telefone
          </Link>
        </div>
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

export { FormForgotPassword }
