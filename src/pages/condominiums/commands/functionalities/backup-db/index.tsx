import type { FC } from 'react'
import { FormikProvider, useFormik } from 'formik'
import toast from 'react-hot-toast'
import { Modal } from '@/components/common'
import { Checkbox, FieldError, Input } from '@/components/form'
import {
  DEVICE_UPLOAD_DESCRIPTION_MAX_LENGTH,
  deviceUploadSchema
} from '../../schema'
import { useServicesCommands } from '../../services'
import { DeviceAssetFileType, type IDeviceUploadForm } from '../../types'

const BACKUP_OPTIONS: { label: string; value: DeviceAssetFileType }[] = [
  { label: 'Banco de Dados', value: DeviceAssetFileType.database },
  { label: 'Configurações', value: DeviceAssetFileType.config },
  { label: 'Placa', value: DeviceAssetFileType.board }
]

const initialValues: IDeviceUploadForm = { type: [], description: '' }

interface BackupDbProps {
  open: boolean
  onClose: () => void
  serialNumber: string
}

const BackupDb: FC<BackupDbProps> = ({ open, onClose, serialNumber }) => {
  const { postDeviceUpload, commandsLoading } = useServicesCommands()

  const handleClose = () => {
    formik.resetForm()
    onClose()
  }

  const formik = useFormik<IDeviceUploadForm>({
    initialValues,
    validationSchema: deviceUploadSchema,
    onSubmit: ({ type, description }) =>
      postDeviceUpload({
        serialNumber,
        type,
        description: description.trim()
      }).then(() => {
        toast.success('Backup realizado com sucesso!')
        handleClose()
      })
  })

  const toggleType = (value: DeviceAssetFileType) => {
    const { type } = formik.values
    formik.setFieldValue(
      'type',
      type.includes(value)
        ? type.filter((item) => item !== value)
        : [...type, value]
    )
  }

  const typeError =
    formik.touched.type && typeof formik.errors.type === 'string'
      ? formik.errors.type
      : undefined

  return (
    <Modal
      open={open}
      title="Gerar Backup"
      size="md"
      confirmText="Salvar"
      onClose={handleClose}
      onConfirm={() => void formik.submitForm()}
      loading={commandsLoading}
    >
      <FormikProvider value={formik}>
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            {BACKUP_OPTIONS.map(({ label, value }) => (
              <Checkbox
                key={value}
                label={label}
                checked={formik.values.type.includes(value)}
                onCheck={() => toggleType(value)}
              />
            ))}
            <FieldError message={typeError} />
          </div>
          <Input
            name="description"
            label="Descrição"
            required
            rows={4}
            maxLength={DEVICE_UPLOAD_DESCRIPTION_MAX_LENGTH}
          />
        </div>
      </FormikProvider>
    </Modal>
  )
}

export { BackupDb }
