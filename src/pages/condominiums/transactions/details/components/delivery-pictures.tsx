import { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import dayjs from 'dayjs'
import { IconPhotoOff } from '@tabler/icons-react'
import { ModalContainer, SkeletonBlock } from '@/components/common'
import { MESSAGES } from '@/constants/messages'
import { useGetDeliveryPictureBlob } from '@/services/condominiums/transactions'
import type { IDeliveryPicture } from '@/pages/condominiums/types/transactions'

interface Props {
  deliveryId?: string
  pictures: IDeliveryPicture[]
}

/** @returns data e hora da captura, como o restante do detalhe mostra */
const capturedLabel = (picture: IDeliveryPicture) =>
  dayjs(picture.capturedAt).format('DD/MM/YYYY HH:mm:ss')

/**
 * Foto da etiqueta tirada na leitura por OCR. Miniatura na página e a foto
 * inteira ao clicar. As object URLs são revogadas ao sair da página.
 */
export const DeliveryPictures = ({ deliveryId, pictures }: Props) => {
  const { mutate: getPicture } = useGetDeliveryPictureBlob()
  const [urls, setUrls] = useState<Record<string, string>>({})
  const [opened, setOpened] = useState<IDeliveryPicture | null>(null)
  const urlsRef = useRef<Record<string, string>>({})

  useEffect(() => {
    if (!deliveryId) return

    let active = true

    pictures
      .filter((picture) => !urlsRef.current[picture.id])
      .forEach((picture) => {
        getPicture(deliveryId, picture.id)
          .then((url) => {
            if (!active) {
              URL.revokeObjectURL(url)
              return
            }

            urlsRef.current[picture.id] = url
            setUrls((current) => ({ ...current, [picture.id]: url }))
          })
          .catch(() => toast.error(MESSAGES.error.fetch))
      })

    return () => {
      active = false
    }
  }, [deliveryId, pictures, getPicture])

  useEffect(
    () => () => {
      Object.values(urlsRef.current).forEach((url) => URL.revokeObjectURL(url))
    },
    []
  )

  return (
    <>
      <div className="flex flex-wrap gap-3">
        {pictures.map((picture) => (
          <button
            key={picture.id}
            type="button"
            onClick={() => setOpened(picture)}
            title={`Ver a foto da etiqueta — ${capturedLabel(picture)}`}
            className="relative h-28 w-44 overflow-hidden rounded-md border border-gray-200 bg-black/5 text-left"
          >
            {urls[picture.id] ? (
              <img
                src={urls[picture.id]}
                alt="Foto da etiqueta"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <IconPhotoOff size={18} />
              </div>
            )}

            <div className="absolute inset-x-0 bottom-0 bg-black/60 px-2 py-1 text-[11px] text-white">
              {capturedLabel(picture)}
            </div>
          </button>
        ))}
      </div>

      <ModalContainer
        title="Foto da etiqueta"
        open={!!opened}
        size="2xl"
        onClose={() => setOpened(null)}
      >
        <div className="flex max-h-[70vh] items-center justify-center overflow-hidden rounded-xl">
          {opened && urls[opened.id] ? (
            <img
              src={urls[opened.id]}
              alt="Foto da etiqueta"
              className="max-h-[70vh] w-full object-contain"
            />
          ) : (
            <SkeletonBlock className="h-40 w-full" />
          )}
        </div>
      </ModalContainer>
    </>
  )
}
