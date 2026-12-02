import { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { ModalContainer } from '@/components/common'
import { Label } from '@/components/form'
import { usePostSiteVisitPicService } from '@/services/support'
import { compressImage } from '../helpers/compress-image'

const MAX_FILE_SIZE = 15 * 1024 * 1024 // 15MB

interface ModalAddEvidenceProps {
  open: boolean
  visitId: string
  onClose: () => void
  refetch?: () => void
}

const ModalAddEvidence = ({
  open,
  visitId,
  onClose,
  refetch
}: ModalAddEvidenceProps) => {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const previewRef = useRef<string | null>(null)

  const { mutate: postLegacySiteVisitPic, isLoading } =
    usePostSiteVisitPicService()

  // Atualiza a pré-visualização revogando o object URL anterior.
  const setPreviewUrl = (url: string | null) => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current)
    previewRef.current = url
    setPreview(url)
  }

  // Garante a revogação do blob ao desmontar.
  useEffect(
    () => () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current)
    },
    []
  )

  const resetInput = () => {
    setFile(null)
    setPreviewUrl(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  const handleClose = () => {
    resetInput()
    onClose()
  }

  const handleSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] ?? null

    if (selected && !selected.type.startsWith('image/')) {
      toast.error('Selecione um arquivo de imagem.')
      resetInput()
      return
    }

    if (selected && selected.size > MAX_FILE_SIZE) {
      toast.error('A imagem deve ter no máximo 15MB.')
      resetInput()
      return
    }

    setFile(selected)
    setPreviewUrl(selected ? URL.createObjectURL(selected) : null)
  }

  const handleConfirm = () => {
    if (!file) {
      toast.error('Selecione um arquivo.')
      return
    }

    const upload = async () => {
      const optimized = await compressImage(file)
      const formData = new FormData()
      formData.append('file', optimized)
      formData.append('visit', visitId)
      await postLegacySiteVisitPic(formData)
    }

    toast
      .promise(upload(), {
        loading: 'Enviando...',
        success: 'Evidência incluída com sucesso!'
      })
      .then(() => {
        handleClose()
        refetch?.()
      })
  }

  return (
    <ModalContainer
      title="Incluir Evidência"
      open={open}
      onClose={handleClose}
      onConfirm={handleConfirm}
      confirmText="Enviar"
      confirmDisabled={!file}
      loading={isLoading}
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-col">
          <Label label="Arquivo" required />
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            disabled={isLoading}
            onChange={handleSelect}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition-colors file:mr-3 file:rounded-md file:border-0 file:bg-[#FF6500] file:px-3 file:py-1 file:text-white"
          />
        </div>

        {preview && (
          <img
            src={preview}
            alt="Pré-visualização da evidência"
            className="max-h-48 w-auto self-center rounded-md object-contain"
          />
        )}
      </div>
    </ModalContainer>
  )
}

export { ModalAddEvidence }
