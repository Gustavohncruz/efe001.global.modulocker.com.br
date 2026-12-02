import { boxesSize, BuilderLocker, ModalContainer } from '@/components/common'
import type { IModulesResponse } from '../../types'

interface ModalModuleViewProps {
  open: boolean
  onClose: () => void
  data: IModulesResponse
}

const ModalModuleView = ({ open, onClose, data }: ModalModuleViewProps) => {
  const handleClose = () => {
    onClose()
  }
  return (
    <ModalContainer
      title={`Módulo [${data.code}]`}
      open={open}
      onClose={handleClose}
      size="noSize"
    >
      <div className="flex justify-center">
        <BuilderLocker data={boxesSize(data?.boxes)} size="lg" />
      </div>
    </ModalContainer>
  )
}

export { ModalModuleView }
