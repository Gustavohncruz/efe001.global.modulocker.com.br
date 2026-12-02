import { useState } from 'react'
import toast from 'react-hot-toast'
import { ModalContainer } from '@/components/common'
import { Input } from '@/components/form'
import { useServicesUploadDb } from '../../services'

interface UploadDbModalProps {
  open: boolean
  onClose: () => void
  serialNumber: string
}

const UploadDbModal = ({ open, onClose, serialNumber }: UploadDbModalProps) => {
  const [label, setLabel] = useState('')

  const { uploadDb, loadingUploadDb } = useServicesUploadDb()

  const handleClose = () => {
    setLabel('')
    onClose()
  }

  const handleSubmit = () =>
    toast
      .promise(uploadDb({ serialNumber, label: label.trim() }), {
        loading: 'Enviando...',
        success: 'Banco de dados do tablet armazenado com sucesso!',
        error: 'Erro ao enviar o banco de dados.'
      })
      .then(handleClose)
      .catch(() => undefined)

  return (
    <ModalContainer
      open={open}
      title="Upload do banco de dados"
      confirmText="Enviar"
      onConfirm={handleSubmit}
      onClose={handleClose}
      confirmDisabled={!label.trim()}
      loading={loadingUploadDb}
    >
      <Input
        name="label"
        label="Nome do backup"
        type="text"
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        placeholder='Ex.: "Backup 2026-11-13"'
        autoFocus
      />
    </ModalContainer>
  )
}

export { UploadDbModal }
