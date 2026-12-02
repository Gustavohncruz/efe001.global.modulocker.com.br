import { useEffect, useMemo, useState } from 'react'
import dayjs from 'dayjs'
import { IconBan, IconRefresh } from '@tabler/icons-react'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import {
  DataTable,
  ModalContainer,
  RefreshButton,
  SelectionToolbar,
  StatusBadge,
  Tooltip,
  type DataTableColumn
} from '@/components/common'
import { Button } from '@/components/form'
import { useSelection } from '@/hooks/useSelection'
import { FiltersProvider, useListingFilters } from '@/contexts/filters-context'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useTheme } from '@/theme'
import type {
  ResidentOutboxFailedRow,
  RetriggerResult
} from '@/pages/dashboard/types'
import {
  useServicesCancelarResidentOutbox,
  useServicesGetResidentOutboxFailed,
  useServicesRetriggerResidentOutbox
} from '../services'
import {
  OUTBOX_PAGE_SIZE,
  RESIDENT_STATE,
  RETRIGGER_COLUMN_WIDTH,
  UNKNOWN_STATE,
  RetriggerCell,
  SyncTimelinePanel,
  humanizeError,
  selectionColumn,
  useRetrigger
} from '../sync'
import { withFinishNotice } from '@/helpers/platform-notifications'
import { useCancelar } from './use-cancelar'

const RELINKED_BY_SYNC = 'aviso ao dispositivo religado'

const successMessage = (result: RetriggerResult) =>
  result.message === RELINKED_BY_SYNC
    ? withFinishNotice(`${result.message}.`)
    : `${result.message ?? 'Religado'}.`

const MONO = { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }

const CANCELAR_WIDTH = 110

interface ColumnsOptions {
  selected: string[]
  onSelect: (outboxId: string) => void
  onRetrigger: (row: ResidentOutboxFailedRow) => void
  refused: Record<string, string>
  isRunning: (outboxId: string) => boolean
  onCancelar: (row: ResidentOutboxFailedRow) => void
  recusadosCancelar: Record<string, string>
  isCancelando: (outboxId: string) => boolean
}

const columns = ({
  selected,
  onSelect,
  onRetrigger,
  refused,
  isRunning,
  onCancelar,
  recusadosCancelar,
  isCancelando
}: ColumnsOptions): DataTableColumn<ResidentOutboxFailedRow>[] => [
  selectionColumn((row) => row.outboxId, selected, onSelect),
  {
    id: 'condominio',
    header: 'Condomínio',
    cell: (row) => <span className="text-sm">{row.condominio ?? '-'}</span>
  },
  {
    id: 'modulocker',
    header: 'Modulocker',
    cell: (row) => (
      <div className="flex flex-col items-start text-left">
        <span className="text-sm">{row.modulocker ?? '-'}</span>
        <span className="text-xs opacity-70" style={MONO}>
          {row.serialNumber}
        </span>
      </div>
    )
  },
  {
    id: 'comando',
    header: 'Comando',
    width: 110,
    cell: (row) => (
      <StatusBadge tone={row.comando === 'remove' ? 'warning' : 'primary'}>
        {row.comando}
      </StatusBadge>
    )
  },
  {
    id: 'usuario',
    header: 'Usuário',
    cell: (row) => <span className="text-sm">{row.usuario ?? '-'}</span>
  },
  {
    id: 'data',
    header: 'Data',
    width: 160,
    cell: (row) => (
      <span className="text-sm">
        {dayjs(row.createdAt).format('DD/MM/YYYY HH:mm:ss')}
      </span>
    )
  },
  {
    id: 'erro',
    header: 'Erro',
    cell: (row) => (
      <Tooltip text={row.erro ?? ''} direction="top" disabled={!row.erro}>
        <span className="text-sm">{humanizeError(row.erro) ?? '-'}</span>
      </Tooltip>
    )
  },
  {
    id: 'acoes',
    header: '',
    width: RETRIGGER_COLUMN_WIDTH + CANCELAR_WIDTH,
    cell: (row) => {
      const refusal = refused[row.outboxId]
      const recusaCancelar = recusadosCancelar[row.outboxId]
      const state = (row.state && RESIDENT_STATE[row.state]) || UNKNOWN_STATE
      const cancelando = isCancelando(row.outboxId)

      return (
        <div className="inline-flex items-center gap-2">
          <RetriggerCell
            retriggerable={
              (row.retriggerable ?? true) && !refusal && !recusaCancelar
            }
            label={
              recusaCancelar
                ? 'Não cancelado'
                : refusal
                  ? 'Não religado'
                  : state.label
            }
            hint={state.hint}
            tone={recusaCancelar || refusal ? 'error' : state.tone}
            reason={recusaCancelar ?? refusal ?? row.stateReason ?? null}
            running={isRunning(row.outboxId)}
            onRetrigger={() => onRetrigger(row)}
          />
          <div className="inline-flex" onClick={(e) => e.stopPropagation()}>
            <Button
              label={cancelando ? 'Cancelando…' : 'Cancelar'}
              size="sm"
              variant="outline"
              disabled={cancelando || isRunning(row.outboxId)}
              className="h-[30px] rounded-full px-3 text-xs font-semibold whitespace-nowrap uppercase"
              onClick={() => onCancelar(row)}
            />
          </div>
        </div>
      )
    }
  }
]

const OutboxUsuariosContent = () => {
  const { theme } = useTheme()
  const { activeFilters } = useListingFilters()

  const {
    outboxItems,
    outboxInfo,
    loadingOutbox,
    refreshingOutbox,
    errorOutbox,
    refreshOutbox
  } = useServicesGetResidentOutboxFailed({
    offset: activeFilters.offset,
    limit: activeFilters.limit
  })

  const ids = useMemo(
    () => outboxItems.map((row) => row.outboxId),
    [outboxItems]
  )
  const { selected, count, toggle, toggleAll, clear } = useSelection(ids)

  useEffect(() => {
    clear()
  }, [activeFilters.offset, activeFilters.limit, clear])

  const { retrigger } = useServicesRetriggerResidentOutbox()
  const { run, runMany, refused, isRunning } = useRetrigger(
    retrigger,
    refreshOutbox,
    successMessage
  )

  const { cancelar } = useServicesCancelarResidentOutbox()
  const { executar, recusados, isCancelando, cancelando } = useCancelar(
    cancelar,
    refreshOutbox
  )
  const [pedido, setPedido] = useState<string[] | null>(null)
  const [unico] = outboxItems.filter((row) => pedido?.includes(row.outboxId))

  const confirmarCancelar = async () => {
    if (!pedido) return
    await executar(pedido)
    setPedido(null)
    clear()
  }

  const religarSelecionados = async () => {
    await runMany(selected)
    clear()
  }

  const tableColumns = columns({
    selected,
    onSelect: toggle,
    onRetrigger: (row) => run(row.outboxId),
    refused,
    isRunning,
    onCancelar: (row) => setPedido([row.outboxId]),
    recusadosCancelar: recusados,
    isCancelando
  })

  const header = childHeader(commonHeaders.dashboard.parkEvo, {
    title: 'Outbox Usuários',
    goBack: '/dashboards/park-evo',
    extraCrumbs: ['Outbox Usuários']
  })

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        <div className="mx-auto w-full text-left" style={{ maxWidth: 1600 }}>
          <div className="flex flex-col gap-4">
            <div className="flex flex-row flex-wrap items-center justify-between gap-3">
              <span
                className="text-[13px] font-medium"
                style={{ color: theme.text.opacity }}
              >
                Envios de usuários aos dispositivos recusados ou pendentes há
                mais de 5 minutos: o morador não aparece (ou não sai) do
                dispositivo até o envio ser confirmado. Abra a linha para ver a
                linha do tempo.
              </span>
              <RefreshButton
                onClick={() => refreshOutbox()}
                loading={loadingOutbox || refreshingOutbox}
              />
            </div>

            <SelectionToolbar
              total={outboxItems.length}
              selectedCount={count}
              onToggleAll={toggleAll}
              actions={[
                {
                  key: 'retrigger',
                  icon: <IconRefresh size={18} />,
                  label: 'Retrigar',
                  onClick: religarSelecionados
                },
                {
                  key: 'cancelar',
                  icon: <IconBan size={18} />,
                  label: 'Cancelar',
                  color: 'error',
                  onClick: () => setPedido(selected)
                }
              ]}
            />

            <DataTable
              columns={tableColumns}
              data={outboxItems}
              getRowKey={(row) => row.outboxId}
              loading={loadingOutbox}
              paginationInfo={outboxInfo}
              minWidth={1340}
              emptyMessage={
                errorOutbox
                  ? 'Não foi possível carregar os envios. Tente atualizar.'
                  : 'Nenhum envio de usuário com falha'
              }
              renderExpanded={(row) => (
                <SyncTimelinePanel source="resident" id={row.outboxId} />
              )}
            />
          </div>
        </div>

        {pedido && (
          <ModalContainer
            open
            size="md"
            title={pedido.length === 1 ? 'Cancelar envio' : 'Cancelar envios'}
            onClose={() => setPedido(null)}
            closeText="Voltar"
            onConfirm={confirmarCancelar}
            confirmText="Cancelar"
            loading={cancelando}
          >
            <div className="flex flex-col gap-3 text-left text-sm">
              <span>
                {pedido.length === 1
                  ? 'Tira este envio da fila do dispositivo: ele não é mais entregue e sai desta lista.'
                  : `Tira estes ${pedido.length} envios da fila do dispositivo: eles não são mais entregues e saem desta lista.`}
              </span>
              <span style={{ color: theme.text.warning }}>
                O dispositivo fica como está: a inclusão, alteração ou remoção
                do usuário que estava no envio não chega a ele. Esta ação não
                pode ser desfeita e fica registrada na auditoria.
              </span>
              <span style={{ color: theme.text.opacity }}>
                {pedido.length === 1 && unico
                  ? `${unico.serialNumber} · ${unico.comando} · ${unico.usuario ?? '-'}`
                  : `${pedido.length} envios selecionados`}
              </span>
            </div>
          </ModalContainer>
        )}
      </PageContent>
    </ContentWrapper>
  )
}

const OutboxUsuariosPage = () => (
  <FiltersProvider initialLimit={OUTBOX_PAGE_SIZE} replaceHistory>
    <OutboxUsuariosContent />
  </FiltersProvider>
)

export { OutboxUsuariosPage }
export default OutboxUsuariosPage
