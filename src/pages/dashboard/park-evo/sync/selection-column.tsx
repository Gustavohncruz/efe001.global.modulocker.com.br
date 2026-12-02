import { Tooltip, type DataTableColumn } from '@/components/common'
import { Checkbox } from '@/components/form'

/**
 * @param getId id do item, o mesmo passado à seleção
 * @param selected ids selecionados
 * @param onToggle marca ou desmarca o item
 * @returns coluna de seleção para as ações em massa
 */
export const selectionColumn = <T,>(
  getId: (row: T) => string,
  selected: string[],
  onToggle: (id: string) => void
): DataTableColumn<T> => ({
  id: 'selecao',
  header: '',
  width: 48,
  cell: (row) => (
    <div onClick={(event) => event.stopPropagation()}>
      <Tooltip text="Selecionar" direction="right">
        <Checkbox
          checked={selected.includes(getId(row))}
          onCheck={() => onToggle(getId(row))}
        />
      </Tooltip>
    </div>
  )
})
