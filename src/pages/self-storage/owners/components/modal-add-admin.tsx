import { Formik, Form } from 'formik'
import { ModalContainer } from '@/components/common'
import { Input, InputMask } from '@/components/form'
import { SelectProfiles } from '@/pages/self-storage/components'
import { brPhoneMask } from '@/constants'
import { addAdminValidationSchema as validationSchema } from '../schema'
import { useServiceOwners } from '../services'
import toast from 'react-hot-toast'

export interface ModalAddAdminValues {
  name: string
  phone: string
  profile: string
}

const initialValues: ModalAddAdminValues = {
  name: '',
  phone: '',
  profile: ''
}

interface ModalAddAdminProps {
  open: boolean
  loading?: boolean
  onClose: () => void
  onConfirm: () => void
  owner: string
}

const ModalAddAdmin = ({
  open,
  loading = false,
  onClose,
  onConfirm,
  owner
}: ModalAddAdminProps) => {
  const { postInviteAdmin } = useServiceOwners()
  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={(values, { resetForm }) => {
        const { phone } = values
        toast.promise(
          postInviteAdmin({
            owner,
            name: values.name,
            phone: `55${phone.replace(/\D/g, '')}`,
            profile: values.profile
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
          title="Incluir Administrador"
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
            <SelectProfiles name="profile" required />
          </Form>
        </ModalContainer>
      )}
    </Formik>
  )
}

export { ModalAddAdmin }
