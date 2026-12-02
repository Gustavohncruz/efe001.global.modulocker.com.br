import { StatusBadge, type DataTableColumn } from '@/components/common'
import { Checkbox } from '@/components/form'
import { BOX_STATUS_LABEL, formatDateTime } from '../../helpers'
import type { BoxDaLeitura } from '../hooks/use-device-console-data'
import { numero, rotuloDoBox } from '../helpers'

const TOM_DO_STATUS = {
  livre: 'success',
  ocupado: 'default',
  aberto: 'warning',
  violado: 'error',
  offline: 'warning',
  indisponivel: 'default'
} as const

export const boxColumns: DataTableColumn<BoxDaLeitura>[] = [
  { id: 'numero', header: 'Box', cell: (row) => numero(row.numero) },
  { id: 'tag', header: 'Tag', cell: (row) => numero(row.tag) },
  { id: 'size', header: 'Tamanho', cell: (row) => row.size },
  { id: 'modulo', header: 'Módulo', cell: (row) => numero(row.modulo) },
  {
    id: 'status',
    header: 'Estado',
    cell: (row) => BOX_STATUS_LABEL[row.status]
  },
  {
    id: 'delivery',
    header: 'Encomenda desde',
    cell: (row) => formatDateTime(row.deliveredAt)
  }
]

interface BoxSelection {
  selectedTags: number[]
  onToggle: (tag: number) => void
}

/**
 * @param selection tags marcadas e a troca de uma tag
 * @returns as colunas da tabela de boxes, com a caixa de seleção na primeira
 */
export const selectableBoxColumns = ({
  selectedTags,
  onToggle
}: BoxSelection): DataTableColumn<BoxDaLeitura>[] => [
  {
    id: 'selecao',
    header: '',
    width: 48,
    cell: (item) => (
      <div onClick={(event) => event.stopPropagation()}>
        <Checkbox
          checked={selectedTags.includes(item.tag)}
          onCheck={() => onToggle(item.tag)}
        />
      </div>
    )
  },
  { id: 'box', header: 'Box', cell: (item) => rotuloDoBox(item) },
  { id: 'tamanho', header: 'Tamanho', cell: (item) => item.size },
  {
    id: 'modulo',
    header: 'Módulo',
    cell: (item) => numero(item.modulo)
  },
  {
    id: 'estado',
    header: 'Estado',
    cell: (item) => (
      <StatusBadge tone={TOM_DO_STATUS[item.status]} dot>
        {BOX_STATUS_LABEL[item.status]}
      </StatusBadge>
    )
  },
  {
    id: 'porta',
    header: 'Porta',
    cell: (item) => (item.doorClosed ? 'Fechada' : 'Aberta')
  },
  {
    id: 'fechadura',
    header: 'Fechadura',
    cell: (item) => (item.alive ? 'Respondendo' : 'Sem resposta')
  },
  {
    id: 'encomenda',
    header: 'Encomenda desde',
    cell: (item) => formatDateTime(item.deliveredAt)
  }
]
