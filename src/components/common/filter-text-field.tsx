import { useMemo, useState, type FC } from 'react'
import { InputSearch } from '@/components/form'
import { useListingFilters } from '@/contexts/filters-context'
import debounce from '@/helpers/debounce'

// Campo de texto que escreve direto no filtro ativo, no mesmo formato dos
// demais filtros dinâmicos (`${attribute}[${operator}]=${value}`), assim como
// o `FilterPills`. Ao digitar, o valor é aplicado com debounce e o request é
// refeito com o novo filtro.
interface FilterTextFieldProps {
  attribute: string
  operator: string // 'eq' | 'like' | 'in' | 'gte' | ...
  placeholder?: string
  /** Tempo (ms) de espera após a digitação antes de aplicar o filtro. */
  debounceTime?: number
  /**
   * Transforma o que foi digitado no valor que vai para o filtro — use quando o
   * backend espera um formato diferente do exibido (ex.: CNPJ só com dígitos).
   * O padrão envia o texto como está.
   */
  sanitize?: (value: string) => string
  /**
   * Máscara de exibição aplicada ao que foi digitado e ao valor que volta do
   * filtro. O padrão exibe o texto como está.
   */
  mask?: (value: string) => string
  className?: string
}

const omit = (obj: Record<string, unknown>, key: string) => {
  const result = { ...obj }
  delete result[key]
  return result
}

const FilterTextField: FC<FilterTextFieldProps> = ({
  attribute,
  operator,
  placeholder = 'Buscar...',
  debounceTime,
  sanitize,
  mask,
  className = 'max-w-[280px]'
}) => {
  const { activeFilters, setActiveFilters } = useListingFilters()

  const filterKey = `${attribute}[${operator}]`
  const filterValue = (activeFilters[filterKey] as string) ?? ''

  const display = (raw: string) => (mask ? mask(raw) : raw)

  const [value, setValue] = useState(() => display(filterValue))
  const [lastApplied, setLastApplied] = useState(filterValue)

  // Mantém o campo em sincronia quando o filtro é alterado por fora (limpar
  // filtros, voltar para a listagem com filtros salvos). O ajuste é feito na
  // renderização — mesmo padrão do `ContentWrapper` — para não depender de um
  // efeito que dispararia uma renderização em cascata.
  if (filterValue !== lastApplied) {
    setLastApplied(filterValue)
    setValue(display(filterValue))
  }

  const applyFilter = useMemo(
    () =>
      // Recebe o valor já sanitizado: `sanitize` roda no evento, para o
      // debounce não depender dela e renascer a cada tecla.
      debounce((nextValue: string) => {
        setLastApplied(nextValue)
        setActiveFilters((prevFilters: Record<string, unknown>) =>
          nextValue
            ? { ...omit(prevFilters, filterKey), offset: 0, [filterKey]: nextValue }
            : { ...omit(prevFilters, filterKey), offset: 0 }
        )
      }, debounceTime),
    [filterKey, debounceTime, setActiveFilters]
  )

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value

    setValue(display(raw))
    applyFilter(sanitize ? sanitize(raw) : raw)
  }

  return (
    <InputSearch
      value={value}
      onChange={handleChange}
      placeholder={placeholder}
      className={className}
    />
  )
}

export { FilterTextField }
export type { FilterTextFieldProps }
