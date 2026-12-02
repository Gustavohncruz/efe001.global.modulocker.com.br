import { useEffect, useRef, useState } from 'react'

/**
 * @param data o valor devolvido pelo hook de busca
 * @param validating o `isValidating` do mesmo hook — a leitura nova é quando ele
 * volta a `false`, e não quando o dado muda: o SWR mantém a mesma referência
 * quando a resposta vem igual, e o relógio seguia contando logo depois de uma
 * consulta que deu certo
 * @returns a frase pronta em pt-BR e os segundos desde a última leitura; a tela
 * só se revalida enquanto há execução andando, e parada ela fica igual por
 * minutos, sem nada que distinga "está assim mesmo" de "a tela travou"
 */
export const useFreshness = (
  data: unknown,
  validating = false
): { label: string; seconds: number } => {
  const fetchedAt = useRef(0)
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    if (data === undefined || validating) return

    fetchedAt.current = Date.now()
  }, [data, validating])

  useEffect(() => {
    fetchedAt.current = fetchedAt.current || Date.now()

    const timer = setInterval(
      () => setSeconds(Math.floor((Date.now() - fetchedAt.current) / 1000)),
      1000
    )

    return () => clearInterval(timer)
  }, [])

  if (seconds < 5) return { label: 'consultado agora', seconds }
  if (seconds < 60) return { label: `consultado há ${seconds}s`, seconds }

  const minutes = Math.floor(seconds / 60)

  return { label: `consultado há ${minutes} min`, seconds }
}
