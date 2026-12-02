import { Checkbox } from '@/components/form/checkbox'
import { Select } from '@/components/form/select'
import {
  StatusBadge,
  Tooltip,
  type DataTableColumn,
  type StatTone
} from '@/components/common'
import {
  LegacyDeliveryImportResult,
  LegacyDeliveryTargetState,
  legacyDeliveryImportResultLabel,
  legacyDeliveryTargetStateLabel,
  type ILegacyDeliveryRow
} from '../../types'
import {
  isDiscardLocked,
  isNewQrEnabled,
  isTargetStateDisabled,
  setDiscard,
  setNewQrCode,
  setTargetState
} from '../helpers'

const TARGET_STATE_OPTIONS = Object.values(LegacyDeliveryTargetState).map(
  (state) => ({ value: state, label: legacyDeliveryTargetStateLabel[state] })
)

const TONE_BY_RESULT: Record<LegacyDeliveryImportResult, StatTone> = {
  [LegacyDeliveryImportResult.imported]: 'success',
  [LegacyDeliveryImportResult.finalized]: 'success',
  [LegacyDeliveryImportResult.discarded]: 'default',
  [LegacyDeliveryImportResult.alreadyImported]: 'warning',
  [LegacyDeliveryImportResult.error]: 'error'
}

type ChangeRow = (
  legacyId: number,
  update: (row: ILegacyDeliveryRow) => ILegacyDeliveryRow
) => void

/**
 * @param onChangeRow aplica a alteração à linha de mesmo legacyId
 * @returns as colunas da tabela de migração de encomendas
 */
export const deliveriesColumns = (
  onChangeRow: ChangeRow
): DataTableColumn<ILegacyDeliveryRow>[] => [
  {
    id: 'box',
    header: 'BOX',
    cell: (row) => <span className="font-mono">{row.boxTag}</span>
  },
  {
    id: 'code',
    header: 'CODE',
    cell: (row) => <span className="font-mono">{row.legacyId}</span>
  },
  {
    id: 'resident',
    header: 'MORADOR',
    cell: (row) => row.residentName || '-'
  },
  {
    id: 'unit',
    header: 'UNIDADE',
    cell: (row) => (
      <span className="inline-flex items-center gap-2">
        {row.residentUnit || '-'}
        {row.otherResidents.length > 0 && (
          <Tooltip
            text={row.otherResidents
              .map((resident) => `${resident.name} (${resident.unit})`)
              .join(', ')}
          >
            <span className="text-xs font-semibold">
              +{row.otherResidents.length}
            </span>
          </Tooltip>
        )}
      </span>
    )
  },
  {
    id: 'legacyStatus',
    header: 'ESTADO ATUAL LEGADO',
    cell: (row) => row.legacyStatusLabel
  },
  {
    id: 'targetState',
    header: 'ESTADO ALVO',
    width: 260,
    cell: (row) => (
      <Select
        aria-label={`Estado alvo da encomenda ${row.legacyId}`}
        value={row.targetState ?? ''}
        options={TARGET_STATE_OPTIONS}
        placeholder={row.found ? 'Selecione' : 'Não encontrada'}
        disabled={isTargetStateDisabled(row)}
        onChange={(value) =>
          onChangeRow(row.legacyId, (current) =>
            setTargetState(current, value as LegacyDeliveryTargetState)
          )
        }
      />
    )
  },
  {
    id: 'newQrCode',
    header: 'QR NOVO',
    align: 'center',
    cell: (row) => (
      <Checkbox
        checked={row.newQrCode}
        disabled={!isNewQrEnabled(row)}
        onCheck={() =>
          onChangeRow(row.legacyId, (current) =>
            setNewQrCode(current, !current.newQrCode)
          )
        }
      />
    )
  },
  {
    id: 'discard',
    header: 'DESCARTAR',
    align: 'center',
    cell: (row) => (
      <Checkbox
        checked={row.discard}
        disabled={isDiscardLocked(row)}
        onCheck={() =>
          onChangeRow(row.legacyId, (current) =>
            setDiscard(current, !current.discard)
          )
        }
      />
    )
  },
  {
    id: 'result',
    header: 'RESULTADO',
    cell: (row) => {
      if (row.result) {
        return (
          <Tooltip text={row.result.message || 'Sem mensagem'}>
            <StatusBadge dot tone={TONE_BY_RESULT[row.result.result]}>
              {legacyDeliveryImportResultLabel[row.result.result]}
            </StatusBadge>
          </Tooltip>
        )
      }

      return row.imported ? <StatusBadge dot>Já importada</StatusBadge> : '-'
    }
  }
]
