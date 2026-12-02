import type { EmulatorChannel } from '../../types'

export const STREAM_PATH = '/emuladores/stream'

export const CAMERA_WIDTH = 640
export const CAMERA_HEIGHT = 480
export const CAMERA_FRAMES_PER_SECOND = 8
export const CAMERA_HEADER_BYTES = 4
export const CAMERA_CHUNK_BYTES = 16384
export const CAMERA_MAX_QUEUED_BYTES =
  2 * (CAMERA_HEADER_BYTES + CAMERA_WIDTH * CAMERA_HEIGHT)

const RGBA_BYTES = 4
const LUMA_RED = 77
const LUMA_GREEN = 150
const LUMA_BLUE = 29
const LUMA_SHIFT = 8

/**
 * @param ticket bilhete temporário emitido pela API
 * @param channel tela ou câmera
 * @param origin endereço da página, de onde saem o host e o esquema
 * @returns endereço WebSocket do canal, no próprio host do portal
 */
export const emulatorChannelUrl = (
  ticket: string,
  channel: EmulatorChannel,
  origin: Pick<Location, 'protocol' | 'host'> = window.location
): string => {
  const scheme = origin.protocol === 'https:' ? 'wss:' : 'ws:'

  return `${scheme}//${origin.host}${STREAM_PATH}/${ticket}/${channel}`
}

/**
 * @param rgba pixels RGBA do quadro, como o canvas devolve
 * @param width largura do quadro
 * @param height altura do quadro
 * @returns quadro no formato da câmera do emulador: largura e altura em 16 bits
 * little-endian, seguidas de um byte de luminância (BT.601) por pixel
 */
export const cameraFrame = (
  rgba: ArrayLike<number>,
  width: number,
  height: number
): Uint8Array => {
  const frame = new Uint8Array(CAMERA_HEADER_BYTES + width * height)
  const view = new DataView(frame.buffer)
  view.setUint16(0, width, true)
  view.setUint16(2, height, true)

  for (let pixel = 0, offset = 0; pixel < width * height; pixel++, offset += RGBA_BYTES) {
    frame[CAMERA_HEADER_BYTES + pixel] =
      (rgba[offset] * LUMA_RED +
        rgba[offset + 1] * LUMA_GREEN +
        rgba[offset + 2] * LUMA_BLUE) >>
      LUMA_SHIFT
  }

  return frame
}

/**
 * @param frame quadro completo
 * @param size tamanho máximo de cada pedaço
 * @returns o quadro em pedaços, porque o websockify da instância não aceita
 * mensagem fragmentada pelo navegador
 */
export const frameChunks = (
  frame: Uint8Array,
  size: number = CAMERA_CHUNK_BYTES
): Uint8Array[] => {
  const chunks: Uint8Array[] = []

  for (let start = 0; start < frame.length; start += size)
    chunks.push(frame.subarray(start, Math.min(start + size, frame.length)))

  return chunks
}
