import { WrapperForm } from '@/components/common'
import { Button, Input } from '@/components/form'
import { useTheme } from '@/theme'
import type { IInviteAcceptFormValues } from '../../types'
import { inviteAcceptSchema } from '../schema'

interface FormInviteProps {
  title: string
  initialValues: IInviteAcceptFormValues
  onSubmit: (values: IInviteAcceptFormValues) => void
}

const FormInvite = ({ title, initialValues, onSubmit }: FormInviteProps) => {
  const { theme } = useTheme()

  return (
    <div className="flex w-full max-w-md flex-col">
      <h1
        className="mb-1 text-2xl font-semibold"
        style={{ color: theme.text.primary }}
      >
        {title}
      </h1>
      <p className="mb-5 text-sm" style={{ color: theme.text.opacity }}>
        Complete seu cadastro para acessar o sistema
      </p>

      <WrapperForm
        initialValues={initialValues}
        validationSchema={inviteAcceptSchema}
        enableReinitialize
        onSubmit={(values) => onSubmit(values as IInviteAcceptFormValues)}
      >
        <Input
          name="name"
          label="Nome Completo"
          type="text"
          maxLength={150}
          required
        />

        <Input name="password" label="Senha" type="password" required />
        <span className="-mt-1 text-xs" style={{ color: theme.text.opacity }}>
          A senha deve conter entre 8 e 16 caracteres, incluindo letras
          maiúsculas e minúsculas, números, caracteres especiais ( + . - [ ] * ~
          _ @ # : ? ) e sem espaços.
        </span>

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
          className="mt-2"
        />
      </WrapperForm>
    </div>
  )
}

export { FormInvite }
