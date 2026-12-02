import { useState } from 'react'
import { useSWRConfig } from 'swr'
import toast from 'react-hot-toast'
import {
  IconChevronLeft,
  IconChevronRight,
  IconTrash
} from '@tabler/icons-react'
import { Modal, ModalContainer, IconButton } from '@/components/common'
import { useTheme } from '@/theme'
import {
  siteVisitPicKey,
  useDeleteSiteVisitPicService,
  useGetSiteVisitPicService
} from '@/services/support'

interface ModalPhotoViewerProps {
  open: boolean
  /** Ids das evidências exibidas. */
  picIds: string[]
  startIndex?: number
  onClose: () => void
  /** Disparado após exclusão para recarregar a lista. */
  onDeleted?: () => void
}

const ModalPhotoViewer = ({
  open,
  picIds,
  startIndex = 0,
  onClose,
  onDeleted
}: ModalPhotoViewerProps) => {
  const { theme } = useTheme()
  const { cache, mutate: globalMutate } = useSWRConfig()

  const [index, setIndex] = useState(startIndex)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const currentId = picIds[index]
  const { picUrl, loadingPic } = useGetSiteVisitPicService(
    open ? currentId : undefined
  )

  const { mutate: deleteSiteVisitPic, isLoading } = useDeleteSiteVisitPicService()

  const handleDelete = () => {
    toast
      .promise(deleteSiteVisitPic(currentId), {
        loading: 'Apagando...',
        success: 'Foto apagada com sucesso!'
      })
      .then(() => {
        // Libera o blob em cache e remove a entrada SWR da imagem excluída.
        const key = siteVisitPicKey(currentId)
        const cached = cache.get(key)?.data
        if (typeof cached === 'string') URL.revokeObjectURL(cached)
        globalMutate(key, undefined, { revalidate: false })

        setConfirmDelete(false)
        onDeleted?.()
      })
  }

  if (!open) return null

  return (
    <>
      <ModalContainer
        title="Fotos de Evidência"
        open={open}
        size="lg"
        onClose={onClose}
      >
        <div className="relative flex min-h-[40vh] items-center justify-center">
          {index > 0 && (
            <div className="absolute left-2 top-1/2 -translate-y-1/2 z-10">
              <IconButton onClick={() => setIndex((prev) => prev - 1)}>
                <IconChevronLeft
                  size={20}
                  style={{ color: theme.decoration.main }}
                />
              </IconButton>
            </div>
          )}

          <div className="absolute right-2 top-2 z-10">
            <IconButton onClick={() => setConfirmDelete(true)}>
              <IconTrash size={18} style={{ color: theme.decoration.main }} />
            </IconButton>
          </div>

          {loadingPic || !picUrl ? (
            <div
              className="h-[40vh] w-full max-w-md animate-pulse rounded-md"
              style={{ backgroundColor: theme.background.tooggle }}
            />
          ) : (
            <img
              src={picUrl}
              alt={`Evidência ${index + 1}`}
              decoding="async"
              className="max-h-[60vh] w-auto rounded-md object-contain"
            />
          )}

          {index < picIds.length - 1 && (
            <div className="absolute right-2 top-1/2 -translate-y-1/2 z-10">
              <IconButton onClick={() => setIndex((prev) => prev + 1)}>
                <IconChevronRight
                  size={20}
                  style={{ color: theme.decoration.main }}
                />
              </IconButton>
            </div>
          )}
        </div>
      </ModalContainer>

      <Modal
        open={confirmDelete}
        title="Confirmar exclusão"
        text="Tem certeza que deseja apagar esta foto?"
        confirmText="Apagar"
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
        loading={isLoading}
      />
    </>
  )
}

export { ModalPhotoViewer }
