import type { FC } from 'react'
import { Form, Formik } from 'formik'
import toast from 'react-hot-toast'
import { ModalContainer } from '@/components/common'
import { Input } from '@/components/form'
import type { IVoltsFileEditFormValues } from '../../types'
import { editDescriptionSchema as validationSchema } from '../schema'
import { useServicesVoltsFilesActions } from '../services'

interface ModalEditDescriptionProps {
  open: boolean
  fileId: string
  description: string
  onClose: () => void
  onConfirm: () => void
}

const sanitize = (value: string) => value.replace(/[^a-zA-Z0-9À-ÿ\s]/g, '')

const ModalEditDescription: FC<ModalEditDescriptionProps> = ({
  open,
  fileId,
  description,
  onClose,
  onConfirm
}) => {
  const { putFileDescription, loadingEdit } = useServicesVoltsFilesActions()

  const initialValues: IVoltsFileEditFormValues = {
    mediaId: fileId,
    description
  }

  return (
    <Formik
      enableReinitialize
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={(values, { resetForm }) => {
        toast.promise(
          putFileDescription(values).then(() => {
            resetForm()
            onConfirm()
          }),
          {
            loading: 'Atualizando descrição...',
            success: 'Descrição atualizada com sucesso!'
          }
        )
      }}
    >
      {({ submitForm, setFieldValue, values }) => (
        <ModalContainer
          title="Editar Descrição da Mídia"
          open={open}
          onClose={onClose}
          onConfirm={submitForm}
          confirmText="Salvar"
          loading={loadingEdit}
        >
          <Form className="flex flex-col gap-4">
            <Input
              name="description"
              label="Descrição"
              maxLength={50}
              value={values.description}
              onChange={(e) =>
                setFieldValue('description', sanitize(e.target.value))
              }
              required
            />
          </Form>
        </ModalContainer>
      )}
    </Formik>
  )
}

export { ModalEditDescription }
