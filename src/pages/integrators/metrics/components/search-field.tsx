import { type FC, useEffect, useState } from 'react'
import { InputSearch } from '@/components/form'
import { useListingFilters } from '@/contexts/filters-context'

/** Tempo de espera antes de a busca digitada virar requisição. */
const DEBOUNCE_MS = 500

interface SearchFieldProps {
  placeholder?: string
}

/**
 * Busca da aba corrente.
 *
 * O campo é controlado localmente para não disparar uma requisição por tecla; o
 * filtro ativo só recebe o termo depois da pausa de digitação. Quem troca de aba
 * remonta este componente (via `key`), então o estado local nasce do que está na
 * URL em vez de precisar ser sincronizado por efeito.
 */
const SearchField: FC<SearchFieldProps> = ({ placeholder }) => {
  const { activeFilters, setActiveSearchFilterNoRegex } = useListingFilters()

  const busca = (activeFilters.search as string) ?? ''
  const [termo, setTermo] = useState(busca)

  useEffect(() => {
    if (termo === busca) return

    const timer = setTimeout(
      () => setActiveSearchFilterNoRegex(termo),
      DEBOUNCE_MS
    )

    return () => clearTimeout(timer)
  }, [termo])

  // Quem limpa a busca por fora (o chip do recorte ativo) precisa esvaziar o
  // campo também: sem isso o texto continua na tela sem valer para o resultado.
  useEffect(() => {
    setTermo(busca)
  }, [busca])

  return (
    <InputSearch
      className="w-full sm:w-80"
      placeholder={placeholder ?? 'Buscar'}
      value={termo}
      onChange={(event) => setTermo(event.target.value)}
    />
  )
}

export { SearchField }
