import { useEffect, useMemo, useRef, useState } from 'react'
import {
  useDeleteOcrCaptureService,
  useDeleteOldestOcrCapturesService,
  useGenerateOcrReportService,
  useGetCondoModulockers,
  useGetOcrCaptureImageService,
  useGetOcrCaptureStatsService,
  useGetOcrCapturesService
} from '@/services/condominiums'

export const useServicesGetOcrDevices = () => {
  const { data, isLoading } = useGetCondoModulockers({
    limit: 9999,
    offset: 0,
    'order[asc]': 'serialNumber'
  })

  return { devicesList: data?.data ?? [], loadingDevices: isLoading }
}

export const useServicesGetOcrCaptures = ({
  serialNumber,
  offset,
  limit
}: {
  serialNumber: string
  offset: number
  limit: number
}) => {
  const {
    data,
    mutate: getCaptures,
    isLoading,
    isValidating
  } = useGetOcrCapturesService({ serialNumber, offset, limit })

  const captures = useMemo(() => data?.data ?? [], [data])

  return {
    captures,
    capturesInfo: data?.info,
    getCaptures,
    loadingCaptures: isLoading,
    refreshingCaptures: isValidating
  }
}

export const useServicesGetOcrCaptureStats = (serialNumber: string) => {
  const {
    data: stats,
    mutate: getStats,
    isLoading,
    isValidating
  } = useGetOcrCaptureStatsService(serialNumber)

  return {
    stats,
    getStats,
    loadingStats: isLoading,
    refreshingStats: isValidating
  }
}

export const useServicesDeleteOcrCaptures = () => {
  const { mutate: deleteCapture, isLoading: deletingCapture } =
    useDeleteOcrCaptureService()

  const { mutate: deleteOldestCaptures, isLoading: deletingOldest } =
    useDeleteOldestOcrCapturesService()

  return {
    deleteCapture,
    deleteOldestCaptures,
    deleting: deletingCapture || deletingOldest
  }
}

export const useServicesGenerateOcrReport = () => {
  const { mutate: generateReport, isLoading } = useGenerateOcrReportService()

  return { generateReport, generatingReport: isLoading }
}

/**
 * @param captureIds capturas da página atual; as que saem da página têm o objectURL revogado
 * @returns objectURL do JPEG por id de captura, conforme cada imagem chega
 */
export const useServicesOcrCaptureImages = (captureIds: string[]) => {
  const { mutate: getCaptureImage } = useGetOcrCaptureImageService()
  const [images, setImages] = useState<Record<string, string>>({})
  const urls = useRef(new Map<string, string>())
  const requested = useRef(new Set<string>())
  const mounted = useRef(true)

  const idsKey = captureIds.join(',')

  useEffect(() => {
    const ids = idsKey ? idsKey.split(',') : []
    const stale = [...requested.current].filter((id) => !ids.includes(id))

    if (stale.length) {
      stale.forEach((id) => {
        const url = urls.current.get(id)
        if (url) URL.revokeObjectURL(url)
        urls.current.delete(id)
        requested.current.delete(id)
      })
      setImages(Object.fromEntries(urls.current))
    }

    ids
      .filter((id) => !requested.current.has(id))
      .forEach((id) => {
        requested.current.add(id)
        getCaptureImage(id)
          .then((url) => {
            if (!mounted.current || !requested.current.has(id)) {
              URL.revokeObjectURL(url)
              return
            }
            urls.current.set(id, url)
            setImages(Object.fromEntries(urls.current))
          })
          .catch(() => undefined)
      })
  }, [idsKey, getCaptureImage])

  useEffect(() => {
    const loaded = urls.current
    mounted.current = true

    return () => {
      mounted.current = false
      loaded.forEach((url) => URL.revokeObjectURL(url))
      loaded.clear()
    }
  }, [])

  return images
}
