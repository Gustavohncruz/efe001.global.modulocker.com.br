import { Formik, Form } from 'formik'
import { ModalContainer } from '@/components/common'
import { Input, InputMask } from '@/components/form'
import { brPhoneMask } from '@/constants'
import { addOwnerValidationSchema as validationSchema } from '../schema'
import { useServiceOwners } from '../services'
import toast from 'react-hot-toast'
import type { IProfilesResponse } from '@/pages/profiles/types'
import { useMemo } from 'react'

export interface ModalAddOwnerValues {
  phone: string
  name: string
}

const initialValues: ModalAddOwnerValues = {
  phone: '',
  name: ''
}

interface ModalAddOwnerProps {
  open: boolean
  loading?: boolean
  onClose: () => void
  onConfirm: () => void
  owner: string
  profile: IProfilesResponse
}

const ModalAddOwner = ({
  open,
  loading = false,
  onClose,
  onConfirm,
  owner,
  profile
}: ModalAddOwnerProps) => {
  const { postInviteOwner } = useServiceOwners()

  const profileId = useMemo(() => (profile?.id ? profile?.id : ''), [profile])
  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={(values, { resetForm }) => {
        const { phone } = values
        toast.promise(
          postInviteOwner({
            owner,
            name: values.name,
            phone: `55${phone.replace(/\D/g, '')}`,
            profile: profileId
          }),
          {
            loading: 'Enviando convite...',
            success: 'Convite enviado com sucesso!'
          }
        )
        onConfirm()
        resetForm()
      }}
    >
      {({ submitForm }) => (
        <ModalContainer
          title="Incluir Gestor"
          open={open}
          onClose={onClose}
          onConfirm={submitForm}
          confirmText="Enviar"
          loading={loading}
        >
          <Form className="flex flex-col gap-4">
            <Input name="name" label="Nome" type="text" required />
            <InputMask
              name="phone"
              label="Telefone celular"
              mask={brPhoneMask}
              type="tel"
              required
            />
          </Form>
        </ModalContainer>
      )}
    </Formik>
  )
}

export { ModalAddOwner }
