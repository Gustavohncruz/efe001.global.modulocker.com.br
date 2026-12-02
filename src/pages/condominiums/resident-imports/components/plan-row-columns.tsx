import { StatusBadge, type DataViewerField } from '@/components/common'
import type { Theme } from '@/theme'
import { formatPhone } from '@/utils'
import { PLAN_ROW_VERDICT, type IPlanRow } from '../../types'
import {
  DESTINATION_TONE,
  destinationLabel,
  PLAN_CODE_LABEL
} from '../constants'
import { ownSignals, rowDestination } from '../helpers/plan-rows'
import { CopyLinkButton } from './copy-link-button'

interface PlanRowColumnsOptions {
  kindNames: string[]
  showSheet: boolean
  shared: string[]
  direct: boolean
}

const codeLabel = (code: string) => PLAN_CODE_LABEL[code] ?? code

const unitOf = (row: IPlanRow, kindNames: string[]) =>
  kindNames
    .map((kind) => `${kind} ${row.location?.[kind] ?? ''}`.trim())
    .join(' · ')

/**
 * @param shared sinais presentes em todas as linhas, que não se repetem por linha
 */
export const planRowColumns = (
  theme: Theme,
  { kindNames, showSheet, shared, direct }: PlanRowColumnsOptions
): DataViewerField<IPlanRow>[] => [
  {
    id: 'rowIndex',
    label: 'Linha',
    width: showSheet ? 170 : 70,
    colSpan: 3,
    value: (row) => (
      <span style={{ color: theme.text.opacity }}>
        {showSheet ? `${row.sheet} · ${row.rowIndex}` : row.rowIndex}
      </span>
    )
  },
  {
    id: 'name',
    label: 'Nome',
    colSpan: 9,
    value: (row) => (
      <span className="inline-flex flex-wrap items-center gap-2">
        <span>{row.name || '-'}</span>
        {row.edited && <StatusBadge>Editada</StatusBadge>}
      </span>
    )
  },
  {
    id: 'phone',
    label: 'Telefone',
    width: 160,
    colSpan: 6,
    value: (row) => (
      <span className="whitespace-nowrap">
        {row.phone ? formatPhone(row.phone) : '-'}
      </span>
    )
  },
  {
    id: 'location',
    label: 'Unidade',
    colSpan: 6,
    value: (row) => (
      <span className="whitespace-nowrap">{unitOf(row, kindNames) || '-'}</span>
    )
  },
  {
    id: 'destination',
    label: 'Destino',
    width: 150,
    colSpan: 6,
    value: (row) => {
      const destination = rowDestination(row)

      return (
        <span className="flex items-center gap-3">
          <span className="whitespace-nowrap">
            <StatusBadge tone={DESTINATION_TONE[destination]} dot>
              {destinationLabel(destination, direct)}
            </StatusBadge>
          </span>
          {row.invite && <CopyLinkButton size="sm" link={row.invite.link} />}
        </span>
      )
    }
  },
  {
    id: 'reasons',
    label: 'Motivo',
    colSpan: 6,
    value: (row) => {
      const signals = ownSignals(row, shared)
      const duplicate = row.verdict === PLAN_ROW_VERDICT.Duplicate

      if (!duplicate && !row.errors.length && !signals.length) return null

      return (
        <span className="inline-flex flex-wrap gap-1">
          {duplicate && <StatusBadge>Cópia de outra linha</StatusBadge>}
          {row.errors.map((code) => (
            <StatusBadge key={code} tone="error">
              {codeLabel(code)}
            </StatusBadge>
          ))}
          {signals.map((code) => (
            <StatusBadge key={code} tone="warning">
              {codeLabel(code)}
            </StatusBadge>
          ))}
        </span>
      )
    }
  }
]

export const sharedSignalsNote = (shared: string[]) =>
  shared.map(codeLabel).join(', ')
