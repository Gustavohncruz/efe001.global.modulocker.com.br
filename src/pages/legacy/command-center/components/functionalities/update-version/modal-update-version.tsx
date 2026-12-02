import { useState } from 'react'
import dayjs from 'dayjs'
import toast from 'react-hot-toast'
import { Formik } from 'formik'
import { Modal, ModalContainer } from '@/components/common'
import { Select } from '@/components/form'
import type { List } from '@/types/common'
import { useServicesCommandCenter } from '../../../services'

interface ModalUpdateVersionProps {
  open: boolean
  onClose: () => void
  serialNumber: string
  list: List[]
}

const ModalUpdateVersion = ({
  open,
  onClose,
  serialNumber,
  list,
}: ModalUpdateVersionProps) => {
  const [confirmOpen, setConfirmOpen] = useState(false)
  const { postApkUpdate } = useServicesCommandCenter()

  const handleClose = () => {
    onClose()
  }

  const randomIntGen = () => Math.floor(Math.random() * 65536)

  return (
    <Formik
      initialValues={{ file: '' }}
      onSubmit={(data) => {
        setConfirmOpen(false)

        const newValues = {
          tid: randomIntGen(),
          action: 6,
          args: {
            mode: 0,
            datetime: dayjs().format(),
            httpserver: {
              url: process.env.BASE_URL + '/apkdownload',
              filename: data.file,
            },
          },
        }

        toast
          .promise(postApkUpdate({ serialNumber, data: newValues }), {
            loading: 'Atualizando...',
            success: 'Atualizado com sucesso!',
            error: 'Erro ao atualizar',
          })
          .then(() => handleClose())
      }}
    >
      {({ values, handleSubmit }) => (
        <>
          <ModalContainer
            title="Atualizar Versão"
            open={open}
            onClose={handleClose}
            closeText="Fechar"
            onConfirm={() => setConfirmOpen(true)}
            confirmText="Atualizar"
            confirmDisabled={!list.length || !values.file}
          >
            <div>
              <Select
                name="file"
                options={list}
                label="Selecione a versão do APK"
              />
            </div>
          </ModalContainer>

          <Modal
            open={confirmOpen}
            title="Confirmar Atualização"
            text={`Confirma a atualização do APK para a versão "${values.file.split('_').pop()}"?`}
            onClose={() => setConfirmOpen(false)}
            onConfirm={handleSubmit}
            loading={false}
          />
        </>
      )}
    </Formik>
  )
}

export { ModalUpdateVersion }
