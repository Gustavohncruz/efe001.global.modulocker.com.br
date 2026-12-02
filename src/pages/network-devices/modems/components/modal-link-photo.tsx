import { useMemo, useState, type FC } from 'react'
import toast from 'react-hot-toast'
import * as Yup from 'yup'
import { InputFile, Select } from '@/components/form'
import { ModalContainer } from '@/components/common'
import { FormWrapper } from '@/components/wrappers-view'
import { MESSAGES } from '@/constants/messages'
import type { INetworkNode } from '../../types'
import { parentOptions } from './diagram-model'

interface ModalLinkPhotoProps {
  topology: INetworkNode[]
  defaultNodeId?: string
  open: boolean
  onClose: () => void
}

const photoSchema = Yup.object().shape({
  nodeId: Yup.string().required(MESSAGES.validation.required),
  photo: Yup.string().required(MESSAGES.validation.required)
})

/**
 * @param topology a árvore, para a lista de equipamentos
 * @param defaultNodeId equipamento sugerido, vindo da seleção do diagrama
 */
const ModalLinkPhoto: FC<ModalLinkPhotoProps> = ({
  topology,
  defaultNodeId,
  open,
  onClose
}) => {
  const [photo, setPhoto] = useState<File | null>(null)

  const nodes = useMemo(() => parentOptions(topology), [topology])

  const close = () => {
    setPhoto(null)
    onClose()
  }

  const formSubmit = () => {
    toast('O envio de fotos ainda não está disponível.')
  }

  return (
    <ModalContainer open={open} onClose={close} title="Vincular foto">
      <FormWrapper
        initialValues={{ nodeId: defaultNodeId ?? '', photo: '' }}
        validationSchema={photoSchema}
        onSubmit={formSubmit}
        onCancel={close}
        confirmLabel="Vincular"
        enableReinitialize
      >
        <Select
          name="nodeId"
          label="Equipamento"
          required
          placeholder="Selecione"
          options={nodes}
          searchable
        />

        <InputFile
          name="photo"
          label="Foto"
          required
          accept="image/*"
          maxSizeMb={10}
          hint="Imagem JPG ou PNG de até 10 MB"
          file={photo}
          onFile={setPhoto}
        />
      </FormWrapper>
    </ModalContainer>
  )
}

export { ModalLinkPhoto }
