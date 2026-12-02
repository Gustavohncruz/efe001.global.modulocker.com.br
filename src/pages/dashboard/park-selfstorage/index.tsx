import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  IconAlertTriangle,
  IconArrowBackUp,
  IconCash,
  IconCreditCard,
  IconCreditCardPay,
  IconDeviceDesktopAnalytics,
  IconPlugConnected,
  IconPlugConnectedX,
  IconQrcode,
  IconReceipt,
  IconReceiptRefund
} from '@tabler/icons-react'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import {
  DataTable,
  EmptyState,
  RefreshButton,
  Segmented
} from '@/components/common'
import { commonHeaders } from '@/helpers/headers'
import { useTheme } from '@/theme'
import { formatCurrency } from '@/utils'
import type { ContentHeader } from '@/types/common'
import type {
  ParkSelfStorageCheckout,
  ParkSelfStorageFilter,
  ParkSelfStorageWindow
} from '@/pages/dashboard/types'
import { KpiItem, SectionCard } from '@/pages/dashboard/components'
import { checkoutColumns } from './components'
import {
  useServicesGetParkSelfStorageBilling,
  useServicesGetParkSelfStorageCounts,
  useServicesGetParkSelfStorageLatest,
  useServicesGetParkSelfStorageModulockers
} from './services'
import {
  JANELAS,
  JANELA_PADRAO,
  ROTULO_JANELA,
  intervaloDaJanela,
  isJanela,
  ticketMedio
} from './helpers'

const TIPOS_PAGAMENTO = [
  { type: 'PIX', label: 'PIX', icon: <IconQrcode size={21} /> },
  {
    type: 'Cartão de Crédito',
    label: 'Cartão de crédito',
    icon: <IconCreditCard size={21} />
  },
  {
    type: 'Cartão de Débito',
    label: 'Cartão de débito',
    icon: <IconCreditCardPay size={21} />
  }
]

const dashboardHeader: ContentHeader = commonHeaders.dashboard.parkSelfStorage

const ParkSelfStorageDashboard = () => {
  const navigate = useNavigate()
  const { theme } = useTheme()
  const [searchParams, setSearchParams] = useSearchParams()

  const parametroJanela = searchParams.get('janela')
  const janela: ParkSelfStorageWindow = isJanela(parametroJanela)
    ? parametroJanela
    : JANELA_PADRAO

  const [marco, setMarco] = useState(() => Date.now())
  const range = useMemo(() => intervaloDaJanela(janela, marco), [janela, marco])

  const {
    resumoModulockers,
    serialPorId,
    loadingModulockers,
    refreshingModulockers,
    refreshModulockers
  } = useServicesGetParkSelfStorageModulockers()
  const { billing, loadingBilling, refreshingBilling } =
    useServicesGetParkSelfStorageBilling(range)
  const {
    estornos,
    aguardandoEstorno,
    falhasPagamento,
    loadingCounts,
    refreshingCounts
  } = useServicesGetParkSelfStorageCounts(range)
  const {
    ultimosEstornos,
    ultimasFalhas,
    loadingEstornos,
    refreshingEstornos,
    loadingFalhas,
    refreshingFalhas,
    refreshLatest
  } = useServicesGetParkSelfStorageLatest()

  const atualizando =
    loadingModulockers ||
    refreshingModulockers ||
    refreshingBilling ||
    refreshingCounts ||
    refreshingEstornos ||
    refreshingFalhas

  const atualizar = () => {
    setMarco(Date.now())
    refreshModulockers()
    refreshLatest()
  }

  const trocarJanela = (valor: ParkSelfStorageWindow) =>
    setSearchParams({ janela: valor }, { replace: true })

  const verLista = (filtro: ParkSelfStorageFilter) =>
    navigate(
      `/dashboards/park-selfstorage/modulockers/${filtro}?janela=${janela}`
    )

  /**
   * @param filtro filtro da listagem de modulockers
   * @param total valor do card; zerado não navega
   */
  const acao = (filtro: ParkSelfStorageFilter, total?: number | null) =>
    total ? { onClick: () => verLista(filtro), hint: 'Ver modulockers' } : {}

  const verControlPanel = (checkout: ParkSelfStorageCheckout) => {
    const serial = serialPorId.get(checkout.modulockerId)
    if (serial) navigate(`/guarda-volumes/control-panel/${serial}`)
  }

  const colunasEstornos = useMemo(
    () =>
      checkoutColumns(theme, (checkout) =>
        checkout.paymentStatus === 'Devolvido' ? 'default' : 'warning'
      ),
    [theme]
  )
  const colunasFalhas = useMemo(
    () => checkoutColumns(theme, () => 'error'),
    [theme]
  )

  const moeda = (centavos?: number) =>
    billing ? formatCurrency(centavos ?? 0) : '-'

  const porTipo = (type: string) =>
    billing?.paymentTypes?.find((pagamento) => pagamento.type === type)

  const ticket = ticketMedio(billing?.totalAmount, billing?.totalTransactions)

  return (
    <ContentWrapper contentHeader={dashboardHeader}>
      <PageContent>
        <div className="mx-auto w-full text-left" style={{ maxWidth: 1600 }}>
          <div className="flex flex-col gap-4">
            <div className="flex flex-row flex-wrap items-center justify-between gap-3">
              <span
                className="text-[13px] font-medium"
                style={{ color: theme.text.opacity }}
              >
                {resumoModulockers
                  ? `${resumoModulockers.total.toLocaleString('pt-BR')} modulockers · atualizado ${new Date(marco).toLocaleTimeString('pt-BR')}`
                  : 'Carregando indicadores dos guarda-volumes'}
              </span>
              <RefreshButton onClick={atualizar} loading={atualizando} />
            </div>

            <SectionCard title="Parque" colunas={3}>
              <KpiItem
                label="Total de dispositivos"
                value={resumoModulockers?.total ?? '-'}
                icon={<IconDeviceDesktopAnalytics size={21} />}
                loading={loadingModulockers}
                {...acao('todos', resumoModulockers?.total)}
              />
              <KpiItem
                label="Online"
                value={resumoModulockers?.online ?? '-'}
                icon={<IconPlugConnected size={21} />}
                tone="ok"
                loading={loadingModulockers}
                {...acao('online', resumoModulockers?.online)}
              />
              <KpiItem
                label="Offline"
                value={resumoModulockers?.offline ?? '-'}
                icon={<IconPlugConnectedX size={21} />}
                tone="critico"
                loading={loadingModulockers}
                {...acao('offline', resumoModulockers?.offline)}
              />
            </SectionCard>

            <SectionCard
              title="Faturamento"
              actions={
                <Segmented
                  value={janela}
                  options={JANELAS}
                  onChange={trocarJanela}
                />
              }
              badge={ROTULO_JANELA[janela]}
            >
              <KpiItem
                label="Faturamento"
                value={moeda(billing?.totalAmount)}
                icon={<IconCash size={21} />}
                note="pagamentos recebidos"
                loading={loadingBilling}
                {...acao('todos', resumoModulockers?.total)}
              />
              <KpiItem
                label="Transações"
                value={billing?.totalTransactions ?? '-'}
                icon={<IconReceipt size={21} />}
                loading={loadingBilling}
                {...acao('todos', resumoModulockers?.total)}
              />
              <KpiItem
                label="Ticket médio"
                value={ticket === undefined ? '-' : formatCurrency(ticket)}
                icon={<IconCash size={21} />}
                loading={loadingBilling}
                {...acao('todos', resumoModulockers?.total)}
              />
              <KpiItem
                label="Falhas de pagamento"
                value={falhasPagamento}
                icon={<IconAlertTriangle size={21} />}
                tone="critico"
                note="locações criadas na janela"
                loading={loadingCounts}
                {...acao('falhas-pagamento', falhasPagamento)}
              />
              {TIPOS_PAGAMENTO.map(({ type, label, icon }) => {
                const pagamento = porTipo(type)
                return (
                  <KpiItem
                    key={type}
                    label={label}
                    value={moeda(pagamento?.amount)}
                    icon={icon}
                    note={
                      pagamento
                        ? `${pagamento.count.toLocaleString('pt-BR')} transações · ${Math.round(pagamento.percentage)}%`
                        : undefined
                    }
                    loading={loadingBilling}
                    {...acao('todos', resumoModulockers?.total)}
                  />
                )
              })}
              <KpiItem
                label="Estornos"
                value={estornos}
                icon={<IconReceiptRefund size={21} />}
                tone="atencao"
                note={
                  aguardandoEstorno
                    ? `${aguardandoEstorno.toLocaleString('pt-BR')} em processamento`
                    : 'locações criadas na janela'
                }
                loading={loadingCounts}
                {...acao('estornos', estornos)}
              />
            </SectionCard>

            <SectionCard title="Últimos estornos" colunas={2}>
              <div className="col-span-full">
                {!loadingEstornos && !ultimosEstornos.length ? (
                  <EmptyState
                    message="Nenhum estorno registrado"
                    icon={<IconArrowBackUp size={32} />}
                  />
                ) : (
                  <DataTable
                    data={ultimosEstornos}
                    loading={loadingEstornos}
                    minWidth={900}
                    getRowKey={(checkout) => checkout.id}
                    columns={colunasEstornos}
                    onRowClick={verControlPanel}
                  />
                )}
              </div>
            </SectionCard>

            <SectionCard title="Últimas falhas de pagamento" colunas={2}>
              <div className="col-span-full">
                {!loadingFalhas && !ultimasFalhas.length ? (
                  <EmptyState
                    message="Nenhuma falha de pagamento registrada"
                    icon={<IconAlertTriangle size={32} />}
                  />
                ) : (
                  <DataTable
                    data={ultimasFalhas}
                    loading={loadingFalhas}
                    minWidth={900}
                    getRowKey={(checkout) => checkout.id}
                    columns={colunasFalhas}
                    onRowClick={verControlPanel}
                  />
                )}
              </div>
            </SectionCard>
          </div>
        </div>
      </PageContent>
    </ContentWrapper>
  )
}

export default ParkSelfStorageDashboard
