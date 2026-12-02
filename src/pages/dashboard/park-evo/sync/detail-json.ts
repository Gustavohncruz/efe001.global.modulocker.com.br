const MAX_STRING = 300

const MAX_ITEMS = 50

const shorten = (value: unknown): unknown => {
  if (typeof value === 'string') {
    return value.length > MAX_STRING
      ? `${value.slice(0, MAX_STRING)}… (+${value.length - MAX_STRING} caracteres)`
      : value
  }

  if (Array.isArray(value)) {
    const items = value.slice(0, MAX_ITEMS).map(shorten)
    return value.length > MAX_ITEMS
      ? [...items, `… mais ${value.length - MAX_ITEMS} itens`]
      : items
  }

  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [key, shorten(entry)])
    )
  }

  return value
}

/**
 * @param detail `detail` cru de um marco da linha do tempo
 * @returns JSON indentado, com strings longas (base64 de foto) e listas grandes
 * cortadas, para caber no `JsonViewer` sem travar a página
 */
export const detailJson = (detail: unknown) =>
  JSON.stringify(shorten(detail), null, 2)
