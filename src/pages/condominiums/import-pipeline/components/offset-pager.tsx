import type { FC } from 'react'
import { Button } from '@/components/form'
import { useTheme } from '@/theme'

interface OffsetPagerProps {
  offset: number
  pageCount: number
  total: number
  pageSize: number
  onChange: (offset: number) => void
}

/**
 * Paginação controlada por offset local.
 *
 * A do `DataTable`/`CardList` escreve `offset` no filtro ativo, que é único por
 * tela — e a etapa aberta tem duas listas com offsets independentes, mais a
 * paginação da própria listagem. Aqui cada lista guarda o seu.
 */
const OffsetPager: FC<OffsetPagerProps> = ({
  offset,
  pageCount,
  total,
  pageSize,
  onChange
}) => {
  const { theme } = useTheme()

  if (total <= pageSize) return null

  return (
    <div className="flex flex-wrap items-center justify-end gap-3">
      <span className="text-xs tabular-nums" style={{ color: theme.text.opacity }}>
        {`${(offset + 1).toLocaleString('pt-BR')}–${(
          offset + pageCount
        ).toLocaleString('pt-BR')} de ${total.toLocaleString('pt-BR')}`}
      </span>

      <Button
        label="Anterior"
        size="sm"
        variant="outline"
        disabled={offset === 0}
        onClick={() => onChange(Math.max(0, offset - pageSize))}
      />
      <Button
        label="Próxima"
        size="sm"
        variant="outline"
        disabled={offset + pageCount >= total}
        onClick={() => onChange(offset + pageSize)}
      />
    </div>
  )
}

export { OffsetPager }
