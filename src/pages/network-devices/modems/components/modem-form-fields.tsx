import type { FC } from 'react'
import { useFormikContext } from 'formik'
import { Checkbox, Input } from '@/components/form'
import type { ICreateModemPayload } from '../../types'

interface ApnFieldsProps {
  passwordPlaceholder?: string
}

/**
 * @param passwordPlaceholder texto do campo de senha; na edição, diz que vazio mantém a atual
 */
export const ApnFields: FC<ApnFieldsProps> = ({ passwordPlaceholder }) => {
  const { values } = useFormikContext<ICreateModemPayload>()

  if (!values.apn) return null

  return (
    <>
      <Checkbox
        name="hasApnCredentials"
        label="Esta APN exige usuário e senha"
      />

      {values.hasApnCredentials ? (
        <>
          <Input name="apn_user" label="Usuário da APN" />
          <Input
            name="apn_password"
            label="Senha da APN"
            type="password"
            placeholder={passwordPlaceholder}
          />
        </>
      ) : null}
    </>
  )
}
