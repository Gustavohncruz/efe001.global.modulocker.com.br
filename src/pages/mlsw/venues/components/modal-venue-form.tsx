import type { FC } from 'react'
import { Formik, Form } from 'formik'
import toast from 'react-hot-toast'
import * as Yup from 'yup'
import { ModalContainer } from '@/components/common'
import { Input } from '@/components/form'
import { MESSAGES } from '@/constants/messages'
import type { IMlswVenueCard } from '../../types'
import { useServicesVenueForm } from '../services'

const venueSchema = Yup.object().shape({
  name: Yup.string()
    .trim()
    .max(150, 'O campo deve ter menos que 150 caracteres')
    .required(MESSAGES.validation.required),
  location: Yup.string()
    .trim()
    .max(150, 'O campo deve ter menos que 150 caracteres')
})

interface ModalVenueFormProps {
  /** `null` fecha o modal; objeto vazio abre em modo de inclusão. */
  venue: Partial<IMlswVenueCard> | null
  onClose: (changed: boolean) => void
}

/**
 * Cadastro e edição do local de instalação.
 *
 * São só nome e local porque o resto — equipamentos, reservas, movimento — é
 * consequência do uso e não se digita: quem cria o local aqui está antecipando
 * a feira que começa amanhã.
 */
const ModalVenueForm: FC<ModalVenueFormProps> = ({ venue, onClose }) => {
  const editing = !!venue?.id

  const { createVenue, updateVenue, savingVenue } = useServicesVenueForm(
    venue?.id
  )

  const initialValues = {
    name: venue?.name ?? '',
    location: venue?.location ?? ''
  }

  const formSubmit = (values: { name: string; location: string }) => {
    const payload = {
      name: values.name.trim(),
      location: values.location.trim() || undefined
    }

    toast
      .promise(editing ? updateVenue(payload) : createVenue(payload), {
        loading: 'Salvando...',
        success: editing ? 'Local atualizado!' : 'Local cadastrado!',
        error: 'Não foi possível salvar o local.'
      })
      .then(() => onClose(true))
  }

  return (
    <Formik
      enableReinitialize
      initialValues={initialValues}
      validationSchema={venueSchema}
      onSubmit={formSubmit}
    >
      {({ submitForm }) => (
        <ModalContainer
          open={!!venue}
          title={
            editing ? 'Editar local de instalação' : 'Novo local de instalação'
          }
          onClose={() => onClose(false)}
          onConfirm={submitForm}
          confirmText="Salvar"
          loading={savingVenue}
        >
          <Form className="flex flex-col gap-4">
            <Input name="name" label="Nome" required />
            <Input
              name="location"
              label="Local"
              placeholder="Cidade, pavilhão, endereço..."
            />
          </Form>
        </ModalContainer>
      )}
    </Formik>
  )
}

export { ModalVenueForm }
