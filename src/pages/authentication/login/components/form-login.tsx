import { Link } from 'react-router-dom'
import { WrapperForm } from '@/components/common'
import {
  Button,
  Checkbox,
  Input,
  InputCodeCountryPhone
} from '@/components/form'
import type { LoginFormValues } from '../types'
import { validationSchema } from '../schema'
import { FormTitle } from '../../components'

interface FormLoginProps {
  initialValues: LoginFormValues
  onSubmit: (values: LoginFormValues) => void
}

const FormLogin = ({ initialValues, onSubmit }: FormLoginProps) => {
  return (
    <div className="flex max-w-5/6 min-w-3/5 flex-col">
      <FormTitle>Entrar</FormTitle>
      <WrapperForm
        initialValues={initialValues}
        onSubmit={(values) => onSubmit(values as LoginFormValues)}
        validationSchema={validationSchema}
      >
        <InputCodeCountryPhone name="phone" required />
        <Input name="password" label="Senha" type="password" required />

        <div className="flex flex-col items-end justify-between gap-1 md:flex-row md:items-center">
          <div>
            <Checkbox name="rememberMe" label="Lembrar meus dados" />
          </div>
          <div>
            <Link
              to="/authentication/forgot-password"
              className="text-sm font-normal text-[#FF6500]! hover:underline!"
            >
              Esqueci minha senha
            </Link>
          </div>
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

export { FormLogin }
