import toast from 'react-hot-toast'
import type { AxiosError } from 'axios'
import { handleError, useGet, useMutate } from '@/hooks/useHttpRequest'
import { MESSAGES } from '@/constants/messages'
import type { CustomSWRConfiguration } from '@/types/common'
import type {
  IOcrCaptureListResponse,
  IOcrCaptureStats,
  IOcrDeleteOldestPayload,
  IOcrDeleteOldestResponse,
  IOcrReportPayload
} from '@/pages/condominiums/types'

const OCR_CAPTURE_URL = '/admin/device-ocr-capture'

export const useGetOcrCapturesService = (
  params: { serialNumber: string; offset: number; limit: number },
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: OCR_CAPTURE_URL,
      params: {
        'serialNumber[eq]': params.serialNumber,
        'order[desc]': 'createdAt',
        limit: params.limit,
        offset: params.offset
      }
    },
    undefined,
    { enabled: !!params.serialNumber, ...options }
  )

  return { data: data as IOcrCaptureListResponse, ...rest }
}

export const useGetOcrCaptureStatsService = (
  serialNumber: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: `${OCR_CAPTURE_URL}/stats`,
      params: { serialNumber }
    },
    undefined,
    { enabled: !!serialNumber, ...options }
  )

  return { data: data as IOcrCaptureStats, ...rest }
}

export const useGetOcrCaptureImageService = () => {
  const { mutate, ...rest } = useMutate(OCR_CAPTURE_URL, 'POST')

  const getImage = async (captureId: string) =>
    await mutate({
      responseType: 'blob',
      url: `${OCR_CAPTURE_URL}/file`,
      data: { id: captureId }
    }).then((response) =>
      URL.createObjectURL(new Blob([response], { type: 'image/jpeg' }))
    )

  return { mutate: getImage, ...rest }
}

export const useDeleteOcrCaptureService = () => {
  const { mutate, ...rest } = useMutate(OCR_CAPTURE_URL, 'DELETE')

  const deleteCapture = async (captureId: string) =>
    await mutate({ url: `${OCR_CAPTURE_URL}/${captureId}` })

  return { mutate: deleteCapture, ...rest }
}

export const useDeleteOldestOcrCapturesService = () => {
  const { mutate, ...rest } = useMutate(
    `${OCR_CAPTURE_URL}/delete-oldest`,
    'POST'
  )

  const deleteOldest = async (data: IOcrDeleteOldestPayload) =>
    (await mutate({
      url: `${OCR_CAPTURE_URL}/delete-oldest`,
      data
    })) as IOcrDeleteOldestResponse

  return { mutate: deleteOldest, ...rest }
}

/**
 * Com `responseType: 'blob'` o erro do backend também chega como blob; os
 * avisos do relatório (período vazio, acima do limite) vêm no `message` dele.
 */
const reportErrorHandler = (error: AxiosError) => {
  const { status, data } = error.response ?? {}

  if ((status === 400 || status === 404) && data instanceof Blob) {
    data
      .text()
      .then((text) => JSON.parse(text)?.message)
      .catch(() => undefined)
      .then((message) => toast.error(message || MESSAGES.error.fetch))
    return
  }

  handleError(error, error.config)
}

export const useGenerateOcrReportService = () => {
  const { mutate, ...rest } = useMutate(
    `${OCR_CAPTURE_URL}/report`,
    'POST',
    undefined,
    { onError: reportErrorHandler }
  )

  const generateReport = async (data: IOcrReportPayload) => {
    const response = await mutate({
      responseType: 'blob',
      url: `${OCR_CAPTURE_URL}/report`,
      data
    })

    const url = URL.createObjectURL(
      new Blob([response], { type: 'application/pdf' })
    )
    const link = document.createElement('a')
    link.href = url
    link.download = `analise-ocr-${data.serialNumber}.pdf`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return { mutate: generateReport, ...rest }
}
