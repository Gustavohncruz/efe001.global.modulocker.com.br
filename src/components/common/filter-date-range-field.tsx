import type { FC } from 'react'
import { FilterDateField } from './filter-date-field'
import { Label } from '@/components/form/label'

interface FilterDateRangeFieldProps {
  /** Rótulo acima do par de campos. */
  label?: string
  startPlaceholder?: string
  endPlaceholder?: string
  startDate?: Date
  endDate?: Date
  /**
   * Recebe o intervalo inteiro a cada alteração — encaixa direto no `apply`
   * de `useDateRangeFilter`.
   */
  onChange: (start?: Date | null, end?: Date | null) => void
  /**
   * Limite superior do intervalo. Padrão: hoje — períodos de cadastro/evento
   * não olham para o futuro. Passe `undefined` explícito só se a tela precisar
   * permitir datas futuras.
   */
  maxDate?: Date
  /** Limite inferior do intervalo. */
  minDate?: Date
  /**
   * Largura de cada campo. Padrão: largura total até `sm` — assim o par ocupa
   * a mesma faixa dos demais filtros quando eles quebram para linha própria —
   * e largura fixa a partir daí.
   */
  fieldClassName?: string
}

/**
 * Período de um filtro: dois `FilterDateField` (início e fim) sob um único
 * rótulo, já com os limites cruzados — o início nunca passa do fim, o fim nunca
 * fica antes do início, e nenhum dos dois ultrapassa `maxDate`.
 */
const FilterDateRangeField: FC<FilterDateRangeFieldProps> = ({
  label = 'Período',
  startPlaceholder = 'Início',
  endPlaceholder = 'Fim',
  startDate,
  endDate,
  onChange,
  maxDate = new Date(),
  minDate,
  fieldClassName = 'w-full sm:w-44'
}) => (
  <div className="flex w-full flex-col sm:w-auto">
    <Label label={label} />
    <div className="flex items-center gap-2">
      <div className="min-w-0 flex-1">
        <FilterDateField
          placeholder={startPlaceholder}
          value={startDate}
          minDate={minDate}
          maxDate={endDate ?? maxDate}
          onChange={(date) => onChange(date, endDate)}
          showIcon={false}
          className={fieldClassName}
        />
      </div>
      <div className="min-w-0 flex-1">
        <FilterDateField
          placeholder={endPlaceholder}
          value={endDate}
          minDate={startDate ?? minDate}
          maxDate={maxDate}
          onChange={(date) => onChange(startDate, date)}
          showIcon={false}
          className={fieldClassName}
        />
      </div>
    </div>
  </div>
)

export { FilterDateRangeField }
export type { FilterDateRangeFieldProps }
