const MAX_DIMENSION = 1920
const COMPRESS_THRESHOLD = 1.5 * 1024 * 1024 // 1.5MB
const JPEG_QUALITY = 0.8

/**
 * Reduz a resolução e recomprime imagens grandes antes do upload, diminuindo
 * o payload sem bloquear a UI. Retorna o arquivo original quando não há ganho
 * ou em caso de falha (fallback seguro).
 */
export const compressImage = async (file: File): Promise<File> => {
  if (!file.type.startsWith('image/') || file.size <= COMPRESS_THRESHOLD) {
    return file
  }

  try {
    const bitmap = await createImageBitmap(file)

    const scale = Math.min(
      1,
      MAX_DIMENSION / Math.max(bitmap.width, bitmap.height)
    )
    const width = Math.round(bitmap.width * scale)
    const height = Math.round(bitmap.height * scale)

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height

    const ctx = canvas.getContext('2d')
    if (!ctx) {
      bitmap.close()
      return file
    }

    ctx.drawImage(bitmap, 0, 0, width, height)
    bitmap.close()

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', JPEG_QUALITY)
    )

    if (!blob || blob.size >= file.size) return file

    const name = file.name.replace(/\.[^.]+$/, '') + '.jpg'
    return new File([blob], name, { type: 'image/jpeg' })
  } catch {
    return file
  }
}
