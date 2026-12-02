export interface ArgusPoint {
  x: number
  y: number
}

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

export interface TapRect {
  left: number
  top: number
  width: number
  height: number
}

/**
 * @param rect retângulo da área exibida da imagem, em coordenadas de viewport
 * @returns o ponto normalizado (0..1) que o device remapeia para pixels da própria janela, ou null se o retângulo for degenerado
 */
export const normalizeTapPoint = (
  rect: TapRect,
  clientX: number,
  clientY: number
): ArgusPoint | null => {
  if (!rect.width || !rect.height) return null

  return {
    x: clamp01((clientX - rect.left) / rect.width),
    y: clamp01((clientY - rect.top) / rect.height)
  }
}

/**
 * @param rect caixa do `<img>` com `object-contain`
 * @param naturalWidth largura intrínseca do frame, em pixels
 * @param naturalHeight altura intrínseca do frame, em pixels
 * @returns a área onde o frame é desenhado, sem as faixas de letterbox
 */
export const containedRect = (
  rect: TapRect,
  naturalWidth: number,
  naturalHeight: number
): TapRect => {
  if (!naturalWidth || !naturalHeight || !rect.width || !rect.height) {
    return rect
  }

  const scale = Math.min(
    rect.width / naturalWidth,
    rect.height / naturalHeight
  )
  const width = naturalWidth * scale
  const height = naturalHeight * scale

  return {
    left: rect.left + (rect.width - width) / 2,
    top: rect.top + (rect.height - height) / 2,
    width,
    height
  }
}
