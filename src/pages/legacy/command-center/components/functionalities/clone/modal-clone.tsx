import { useState } from 'react'
import toast from 'react-hot-toast'
import { useTheme } from '@/theme'
import { IconAlertTriangleFilled } from '@tabler/icons-react'
import { Modal, ModalContainer } from '@/components/common'
import { Button } from '@/components/form'
import { useServicesCommandCenter } from '../../../services'

interface ModalCloneProps {
  open: boolean
  onClose: () => void
  serialNumber: string
}

const ModalClone = ({ open, onClose, serialNumber }: ModalCloneProps) => {
  const [confirmFinish, setConfirmFinish] = useState(false)
  const { postCloneStart, postCloneFinish } = useServicesCommandCenter()

  const { theme } = useTheme()

  const handleStart = () => {
    toast.promise(postCloneStart(serialNumber), {
      loading: 'Iniciando clone...',
      success: 'Clone realizado com sucesso!',
    })
  }

  const handleFinish = () => {
    setConfirmFinish(false)
    toast.promise(postCloneFinish(serialNumber), {
      loading: 'Finalizando clone...',
      success: 'Clone finalizado com sucesso!',
    })
  }

  return (
    <>
      <ModalContainer
        title="Clone Bancos de Dados"
        open={open}
        onClose={onClose}
      >
        <div className="flex justify-between gap-3">
          <div className="flex flex-col gap-2 w-full">
            <Button
              label="Iniciar"
              style={{ width: '100%' }}
              onClick={handleStart}
            />
            <div
              className="text-xs font-medium text-center"
              style={{ color: theme.text.primary }}
            >
              Cria uma cópia do banco de dados
            </div>
          </div>
          <div className="flex flex-col gap-2 w-full">
            <Button
              label="Finalizar"
              style={{ width: '100%' }}
              onClick={() => setConfirmFinish(true)}
            />
            <div
              className="text-xs font-medium text-center"
              style={{ color: theme.text.primary }}
            >
              Instala a última cópia no tablet
            </div>
          </div>
        </div>
      </ModalContainer>

      <Modal
        open={confirmFinish}
        title="Atenção"
        Icon={<IconAlertTriangleFilled size={22} color={theme.text.warning} />}
        text="Ao finalizar, a última cópia do banco de dados será instalada no tablet. Tem certeza que deseja prosseguir com a finalização?"
        onConfirm={handleFinish}
        onClose={() => setConfirmFinish(false)}
      />
    </>
  )
}

export { ModalClone }
