import { useMemo, useRef, useState } from 'react'
import { Form, Formik } from 'formik'
import toast from 'react-hot-toast'
import { ModalContainer } from '@/components/common'
import { Input, Label, Select } from '@/components/form'
import { useLoginStore } from '@/store'
import { useTheme } from '@/theme'
import type { IVoltsFileUploadFormValues, IVoltsFileOwner } from '../../types'
import { uploadFileSchema as validationSchema } from '../schema'
import {
  useServicesGetVoltsOwnersList,
  useServicesVoltsFilesActions
} from '../services'

interface ModalUploadFileProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
}

const sanitize = (value: string) => value.replace(/[^a-zA-Z0-9À-ÿ\s]/g, '')

const rules = [
  'Formato do vídeo: MP4;',
  'Proporção recomendada: 9:16 (vertical);',
  'O vídeo deve ser colorido.'
]

const ModalUploadFile = ({ open, onClose, onConfirm }: ModalUploadFileProps) => {
  const [file, setFile] = useState<File | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const { theme } = useTheme()
  const { currentAccount } = useLoginStore()
  const isBackoffice = currentAccount?.type === 'backoffice'

  const { ownersData, loadingOwners } = useServicesGetVoltsOwnersList()
  const { postFileUpload, loadingUpload } = useServicesVoltsFilesActions()

  const ownerOptions = useMemo(
    () =>
      ((ownersData ?? []) as IVoltsFileOwner[]).map((owner) => ({
        value: owner.id,
        label: owner.name
      })),
    [ownersData]
  )

  const initialValues: IVoltsFileUploadFormValues = {
    ownerId: '',
    file: '',
    description: ''
  }

  const reset = () => {
    setFile(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  const handleClose = () => {
    reset()
    onClose()
  }

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={(values, { resetForm }) => {
        if (!file) return

        const formData = new FormData()
        formData.append('file', file)
        formData.append('description', values.description)
        if (values.ownerId) formData.append('ownerId', values.ownerId)

        toast.promise(
          postFileUpload(formData).then(() => {
            resetForm()
            reset()
            onConfirm()
          }),
          {
            loading: 'Enviando arquivo...',
            success: 'Upload realizado com sucesso!'
          }
        )
      }}
    >
      {({ submitForm, setFieldValue, values, errors, touched }) => (
        <ModalContainer
          title="Upload de Arquivo de Mídia"
          open={open}
          onClose={handleClose}
          onConfirm={submitForm}
          confirmText="Salvar"
          loading={loadingUpload}
        >
          <Form className="flex flex-col gap-4">
            {isBackoffice && (
              <Select
                name="ownerId"
                label="Administrador"
                options={ownerOptions}
                searchable
                loading={loadingOwners}
                required
              />
            )}

            <div className="flex flex-col">
              <Label label="Arquivo" required />
              <input
                ref={inputRef}
                type="file"
                accept="video/mp4"
                disabled={loadingUpload}
                onChange={(e) => {
                  const selected = e.target.files?.[0] ?? null
                  setFile(selected)
                  setFieldValue('file', selected ? selected.name : '')
                }}
                className="w-full rounded-md border px-3 py-2 text-sm outline-none transition-colors file:mr-3 file:rounded-md file:border-0 file:bg-[#FF6500] file:px-3 file:py-1 file:text-white"
                style={{
                  borderColor: theme.border.secondary,
                  color: theme.text.primary
                }}
              />
              {touched.file && errors.file && (
                <span
                  className="mt-1 text-xs"
                  style={{ color: theme.text.error }}
                >
                  {errors.file}
                </span>
              )}
            </div>

            <ul
              className="flex flex-col gap-1 text-xs"
              style={{ color: theme.text.opacity }}
            >
              {rules.map((rule) => (
                <li key={rule}>• {rule}</li>
              ))}
            </ul>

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

export { ModalUploadFile }
