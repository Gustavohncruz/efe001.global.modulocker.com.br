import { StatusBadge, type DataTableColumn } from '@/components/common'
import type { Theme } from '@/theme'
import type {
  ICondominiumKindUnit,
  IExternalCallTrace,
  IModulockerTrace,
  IResidentImportItem
} from '../../types'
import { ITEM_STATUS_LABEL, ITEM_STATUS_TONE } from '../constants'

/**
 * O sincronismo com o legado, resumido. `undefined` é a linha que nem chegou a
 * cadastrar: não há chamada externa nenhuma para mostrar.
 */
const legacyCell = (trace?: IExternalCallTrace) => {
  if (!trace || trace.state === 'NotRequested') return { tone: 'default' as const, text: '-' }
  if (trace.done) return { tone: 'success' as const, text: 'Sincronizado' }

  return {
    tone: 'error' as const,
    text: `Pendente (${trace.attempts} tentativa${trace.attempts === 1 ? '' : 's'})`
  }
}

/** "k de N": quantos modulockers do condomínio já receberam o morador. */
const modulockerCell = (trace?: IModulockerTrace) => {
  if (!trace || trace.state === 'NotRequested') return { tone: 'default' as const, text: '-' }
  if (!trace.expected) return { tone: 'default' as const, text: 'Sem equipamento' }

  return {
    tone: trace.accepted === trace.expected ? ('success' as const) : ('error' as const),
    text: `${trace.accepted} de ${trace.expected}`
  }
}

export const itemColumns = (
  theme: Theme,
  unitKinds: ICondominiumKindUnit[]
): DataTableColumn<IResidentImportItem>[] => {
  const kindLabel = new Map(unitKinds.map((kind) => [kind.id, kind.value]))

  return [
    {
      id: 'rowIndex',
      header: 'Linha',
      width: 70,
      cell: (row) => (
        <span style={{ color: theme.text.opacity }}>{row.rowIndex}</span>
      )
    },
    { id: 'name', header: 'Nome', cell: (row) => row.name },
    { id: 'phone', header: 'Telefone', width: 150, cell: (row) => row.phone },
    {
      id: 'units',
      header: 'Unidade',
      cell: (row) =>
        row.units
          .map((unit) =>
            `${kindLabel.get(unit.kindId) ?? ''} ${unit.value}`.trim()
          )
          .join(' · ') || '-'
    },
    {
      id: 'status',
      header: 'Situação',
      width: 130,
      cell: (row) => (
        <StatusBadge tone={ITEM_STATUS_TONE[row.status]} dot>
          {ITEM_STATUS_LABEL[row.status]}
        </StatusBadge>
      )
    },
    {
      id: 'legacy',
      header: 'Legado',
      width: 150,
      cell: (row) => {
        const { tone, text } = legacyCell(row.sync?.legacy)

        return (
          <StatusBadge tone={tone} dot>
            {text}
          </StatusBadge>
        )
      }
    },
    {
      id: 'modulockers',
      header: 'Modulockers',
      width: 130,
      cell: (row) => {
        const { tone, text } = modulockerCell(row.sync?.modulockers)

        return (
          <StatusBadge tone={tone} dot>
            {text}
          </StatusBadge>
        )
      }
    },
    {
      id: 'errorMessage',
      header: 'Motivo da falha',
      cell: (row) => (
        <span style={{ color: row.errorMessage ? theme.text.error : undefined }}>
          {row.errorMessage ?? '-'}
        </span>
      )
    }
  ]
}
