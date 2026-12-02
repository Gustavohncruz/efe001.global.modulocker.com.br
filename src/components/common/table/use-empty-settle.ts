import { useEffect, useState } from 'react'

const EMPTY_SETTLE_MS = 1000

interface UseEmptySettleParams {
  loading?: boolean
  fetching: boolean
  empty: boolean
}

/**
 * @param loading `loading` recebido pela listagem; omitido, a lista é estática
 * e o vazio aparece na hora
 * @param fetching requisição ou espera própria em andamento
 * @param empty a lista não tem registros para renderizar
 * @returns `true` enquanto a lista vazia ainda não ficou `EMPTY_SETTLE_MS` sem
 * nova requisição — cobre o intervalo entre buscas encadeadas
 */
const useEmptySettle = ({ loading, fetching, empty }: UseEmptySettleParams) => {
  const pending = loading !== undefined && !fetching && empty
  const [settled, setSettled] = useState(false)

  if (settled && !pending) {
    setSettled(false)
  }

  useEffect(() => {
    if (!pending || settled) return
    const timeout = setTimeout(() => setSettled(true), EMPTY_SETTLE_MS)
    return () => clearTimeout(timeout)
  }, [pending, settled])

  return pending && !settled
}

export { useEmptySettle, EMPTY_SETTLE_MS }
