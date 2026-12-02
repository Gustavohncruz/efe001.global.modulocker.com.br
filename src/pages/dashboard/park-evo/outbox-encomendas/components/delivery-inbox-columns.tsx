import dayjs from 'dayjs'
import type { DataTableColumn } from '@/components/common'
import { Button } from '@/components/form'
import type { DeliveryInboxExhaustedRow } from '@/pages/dashboard/types'
import {
  DELIVERY_STATE,
  RETRIGGER_COLUMN_WIDTH,
  RetriggerCell,
  UNKNOWN_STATE,
  selectionColumn
} from '../../sync'

const ENCERRAR_WIDTH = 110

interface DeliveryInboxColumnsOptions {
  selected: string[]
  onSelect: (inboxId: string) => void
  onRetrigger: (row: DeliveryInboxExhaustedRow) => void
  refused: Record<string, string>
  isRunning: (inboxId: string) => boolean
  onEncerrar: (row: DeliveryInboxExhaustedRow) => void
  recusadosEncerrar: Record<string, string>
  isEncerrando: (inboxId: string) => boolean
}

export const deliveryInboxColumns = ({
  selected,
  onSelect,
  onRetrigger,
  refused,
  isRunning,
  onEncerrar,
  recusadosEncerrar,
  isEncerrando
}: DeliveryInboxColumnsOptions): DataTableColumn<DeliveryInboxExhaustedRow>[] => [
  selectionColumn((row) => row.inboxId, selected, onSelect),
  {
    id: 'condominio',
    header: 'Condomínio',
    cell: (row) => <span className="text-sm">{row.condominio ?? '-'}</span>
  },
  {
    id: 'modulocker',
    header: 'Modulocker',
    cell: (row) => <span className="text-sm">{row.modulocker ?? '-'}</span>
  },
  {
    id: 'serial',
    header: 'Serial',
    width: 170,
    cellClassName: 'font-mono',
    cell: (row) => <span className="text-sm">{row.serialNumber}</span>
  },
  {
    id: 'data',
    header: 'Data',
    width: 110,
    cell: (row) => (
      <span className="text-sm">
        {dayjs(row.createdAt).format('DD/MM/YYYY')}
      </span>
    )
  },
  {
    id: 'hora',
    header: 'Hora',
    width: 90,
    cell: (row) => (
      <span className="text-sm">{dayjs(row.createdAt).format('HH:mm:ss')}</span>
    )
  },
  {
    id: 'box',
    header: 'Box',
    width: 70,
    cell: (row) => <span className="text-sm">{row.box ?? '-'}</span>
  },
  {
    id: 'destinatario',
    header: 'Destinatário',
    cell: (row) => <span className="text-sm">{row.destinatario ?? '-'}</span>
  },
  {
    id: 'acoes',
    header: '',
    width: RETRIGGER_COLUMN_WIDTH + ENCERRAR_WIDTH,
    cell: (row) => {
      const refusal = refused[row.inboxId]
      const recusaEncerrar = recusadosEncerrar[row.inboxId]
      const state = (row.state && DELIVERY_STATE[row.state]) || UNKNOWN_STATE
      const encerrando = isEncerrando(row.inboxId)

      return (
        <div className="inline-flex items-center gap-2">
          <RetriggerCell
            retriggerable={
              (row.retriggerable ?? true) && !refusal && !recusaEncerrar
            }
            label={
              recusaEncerrar
                ? 'Não encerrada'
                : refusal
                  ? 'Não religada'
                  : state.label
            }
            hint={state.hint}
            tone={recusaEncerrar || refusal ? 'error' : state.tone}
            reason={recusaEncerrar ?? refusal ?? row.stateReason ?? null}
            running={isRunning(row.inboxId)}
            onRetrigger={() => onRetrigger(row)}
          />
          <div className="inline-flex" onClick={(e) => e.stopPropagation()}>
            <Button
              label={encerrando ? 'Encerrando…' : 'Encerrar'}
              size="sm"
              variant="outline"
              disabled={encerrando || isRunning(row.inboxId)}
              className="h-[30px] rounded-full px-3 text-xs font-semibold whitespace-nowrap uppercase"
              onClick={() => onEncerrar(row)}
            />
          </div>
        </div>
      )
    }
  }
]
