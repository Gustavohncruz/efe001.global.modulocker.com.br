import { useEffect, useMemo, useState } from 'react'
import { IconArchive, IconRefresh } from '@tabler/icons-react'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import {
  DataTable,
  ModalContainer,
  RefreshButton,
  SelectionToolbar
} from '@/components/common'
import { FiltersProvider, useListingFilters } from '@/contexts/filters-context'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useTheme } from '@/theme'
import { useSelection } from '@/hooks/useSelection'
import {
  useServicesEncerrarDeliveryInbox,
  useServicesGetDeliveryInboxExhausted,
  useServicesRetriggerDeliveryInbox
} from '../services'
import { OUTBOX_PAGE_SIZE, SyncTimelinePanel, useRetrigger } from '../sync'
import { deliveryInboxColumns } from './components'
import { useEncerrar } from './use-encerrar'

const OutboxEncomendasContent = () => {
  const { theme } = useTheme()
  const { activeFilters } = useListingFilters()
  const {
    inboxItems,
    inboxInfo,
    loadingInbox,
    refreshingInbox,
    errorInbox,
    refreshInbox
  } = useServicesGetDeliveryInboxExhausted({
    offset: activeFilters.offset,
    limit: activeFilters.limit
  })

  const ids = useMemo(() => inboxItems.map((row) => row.inboxId), [inboxItems])
  const { selected, count, toggle, toggleAll, clear } = useSelection(ids)

  useEffect(() => {
    clear()
  }, [activeFilters.offset, activeFilters.limit, clear])

  const { retrigger } = useServicesRetriggerDeliveryInbox()
  const { run, runMany, refused, isRunning } = useRetrigger(
    retrigger,
    refreshInbox
  )

  const { encerrar } = useServicesEncerrarDeliveryInbox()
  const { executar, recusados, isEncerrando, encerrando } = useEncerrar(
    encerrar,
    refreshInbox
  )
  const [pedido, setPedido] = useState<string[] | null>(null)
  const pedidos = inboxItems.filter((row) => pedido?.includes(row.inboxId))
  const [unico] = pedidos

  const confirmarEncerrar = async () => {
    if (!pedido) return
    await executar(pedido)
    setPedido(null)
    clear()
  }

  const religarSelecionadas = async () => {
    await runMany(selected)
    clear()
  }

  const columns = deliveryInboxColumns({
    selected,
    onSelect: toggle,
    onRetrigger: (row) => run(row.inboxId),
    refused,
    isRunning,
    onEncerrar: (row) => setPedido([row.inboxId]),
    recusadosEncerrar: recusados,
    isEncerrando
  })

  const header = childHeader(commonHeaders.dashboard.parkEvo, {
    title: 'Outbox Encomendas',
    goBack: '/dashboards/park-evo',
    extraCrumbs: ['Outbox Encomendas']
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
                Encomendas criadas no dispositivo cuja sincronização com o
                servidor falhou: o dispositivo não recebeu o código e não envia
                os passos da entrega. Abra a linha para ver a linha do tempo.
              </span>
              <RefreshButton
                onClick={() => refreshInbox()}
                loading={loadingInbox || refreshingInbox}
              />
            </div>

            <SelectionToolbar
              total={inboxItems.length}
              selectedCount={count}
              onToggleAll={toggleAll}
              actions={[
                {
                  key: 'retrigger',
                  icon: <IconRefresh size={18} />,
                  label: 'Retrigar',
                  onClick: religarSelecionadas
                },
                {
                  key: 'encerrar',
                  icon: <IconArchive size={18} />,
                  label: 'Encerrar',
                  color: 'error',
                  onClick: () => setPedido(selected)
                }
              ]}
            />

            <DataTable
              columns={columns}
              data={inboxItems}
              getRowKey={(row) => row.inboxId}
              loading={loadingInbox}
              paginationInfo={inboxInfo}
              minWidth={1230}
              emptyMessage={
                errorInbox
                  ? 'Não foi possível carregar as encomendas. Tente atualizar.'
                  : 'Nenhuma encomenda com sincronização falhando'
              }
              renderExpanded={(row) => (
                <SyncTimelinePanel source="delivery" id={row.inboxId} />
              )}
            />
          </div>
        </div>

        {pedido && (
          <ModalContainer
            open
            size="md"
            title="Encerrar acompanhamento"
            onClose={() => setPedido(null)}
            onConfirm={confirmarEncerrar}
            confirmText="Encerrar"
            loading={encerrando}
          >
            <div className="flex flex-col gap-3 text-left text-sm">
              {pedido.length === 1 ? (
                <span>
                  Encerra só o acompanhamento desta encomenda no servidor: ela
                  sai desta lista e não é mais religada. Nada é enviado ao
                  equipamento.
                </span>
              ) : (
                <span>
                  Encerra só o acompanhamento destas {pedido.length} encomendas
                  no servidor: elas saem desta lista e não são mais religadas.
                  Nada é enviado ao equipamento.
                </span>
              )}
              <span style={{ color: theme.text.warning }}>
                Se a encomenda ainda existir no equipamento, o box continua
                ocupado lá até ela ser cancelada no próprio equipamento.
              </span>
              <span style={{ color: theme.text.opacity }}>
                {pedido.length === 1 && unico
                  ? `${unico.serialNumber} · Box ${unico.box ?? '-'} · ${unico.destinatario ?? '-'}`
                  : `${pedido.length} encomendas selecionadas`}
              </span>
            </div>
          </ModalContainer>
        )}
      </PageContent>
    </ContentWrapper>
  )
}

const OutboxEncomendasPage = () => (
  <FiltersProvider initialLimit={OUTBOX_PAGE_SIZE} replaceHistory>
    <OutboxEncomendasContent />
  </FiltersProvider>
)

export { OutboxEncomendasPage }
export default OutboxEncomendasPage
