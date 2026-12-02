import { useCallback, useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import {
  useDownloadDeliveryVideo,
  useGetDeliveryVideoBlob,
  useGetDeliveryVideoThumbnail
} from '@/services/condominiums/transactions'
import type { IDeliveryVideo } from '@/pages/condominiums/types/transactions'

const fileNameOf = (video: IDeliveryVideo, deliveryId?: string) =>
  `encomenda-${(deliveryId ?? '').slice(0, 8)}-${video.name
    .toLowerCase()
    .replace(/\s+/g, '-')}.mp4`

/**
 * @returns os vídeos do mais recente para o mais antigo
 */
const newestFirst = (videos: IDeliveryVideo[]) =>
  [...videos].sort(
    (a, b) =>
      Number(b.firstSampleWallClockMs) - Number(a.firstSampleWallClockMs)
  )

export const useVideoPlayer = (deliveryId?: string) => {
  const { mutate: getVideoBlob } = useGetDeliveryVideoBlob()
  const { mutate: getThumbnail } = useGetDeliveryVideoThumbnail()
  const { mutate: downloadVideo } = useDownloadDeliveryVideo()

  const [playing, setPlaying] = useState<IDeliveryVideo | null>(null)
  const [playlist, setPlaylist] = useState<IDeliveryVideo[]>([])
  const [playingUrl, setPlayingUrl] = useState<string | null>(null)
  const [loadingPlayer, setLoadingPlayer] = useState(false)
  const [downloading, setDownloading] = useState<string | null>(null)
  const [thumbnails, setThumbnails] = useState<Record<string, string>>({})

  const createdUrls = useRef<string[]>([])
  const videoUrls = useRef<Record<string, string>>({})
  const requestedThumbnails = useRef(new Set<string>())
  const selectedId = useRef<string | null>(null)
  const getThumbnailRef = useRef(getThumbnail)

  useEffect(() => {
    getThumbnailRef.current = getThumbnail
  })

  const register = useCallback((url: string) => {
    createdUrls.current.push(url)
    return url
  }, [])

  useEffect(
    () => () => {
      createdUrls.current.forEach((url) => URL.revokeObjectURL(url))
      createdUrls.current = []
    },
    []
  )

  const loadThumbnails = useCallback(
    (videos: IDeliveryVideo[]) => {
      if (!deliveryId) return

      videos
        .filter(
          (video) =>
            video.hasThumbnail && !requestedThumbnails.current.has(video.id)
        )
        .forEach((video) => {
          requestedThumbnails.current.add(video.id)
          getThumbnailRef
            .current(deliveryId, video.id)
            .then((url) =>
              setThumbnails((current) => ({
                ...current,
                [video.id]: register(url)
              }))
            )
            .catch(() => requestedThumbnails.current.delete(video.id))
        })
    },
    [deliveryId, register]
  )

  const select = async (video: IDeliveryVideo) => {
    if (!deliveryId) return

    selectedId.current = video.id
    setPlaying(video)

    const cached = videoUrls.current[video.id]
    if (cached) {
      setPlayingUrl(cached)
      return
    }

    setPlayingUrl(null)
    setLoadingPlayer(true)

    try {
      const url = register(await getVideoBlob(deliveryId, video.id))
      videoUrls.current[video.id] = url
      if (selectedId.current === video.id) setPlayingUrl(url)
    } catch {
      toast.error('Não foi possível carregar o vídeo')
      if (selectedId.current === video.id) setPlaying(null)
    } finally {
      if (selectedId.current === video.id) setLoadingPlayer(false)
    }
  }

  /**
   * @param videos vídeos da encomenda que o modal lista para troca
   * @param start vídeo exibido primeiro; sem ele, o mais recente
   */
  const open = (videos: IDeliveryVideo[], start?: IDeliveryVideo) => {
    const ordered = newestFirst(videos)
    const first = start ?? ordered[0]
    if (!first) return

    setPlaylist(ordered)
    loadThumbnails(ordered)
    select(first)
  }

  const close = () => {
    selectedId.current = null
    setPlaying(null)
    setPlayingUrl(null)
    setPlaylist([])
    setLoadingPlayer(false)
  }

  const download = async (video: IDeliveryVideo) => {
    if (!deliveryId) return

    setDownloading(video.id)

    try {
      await downloadVideo(deliveryId, video.id, fileNameOf(video, deliveryId))
    } catch {
      toast.error('Não foi possível baixar o vídeo')
    } finally {
      setDownloading(null)
    }
  }

  return {
    playing,
    playlist,
    playingUrl,
    loadingPlayer,
    downloading,
    thumbnails,
    loadThumbnails,
    open,
    select,
    close,
    download
  }
}
