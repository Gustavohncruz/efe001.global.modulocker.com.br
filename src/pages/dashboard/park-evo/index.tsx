import { useMemo, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  IconAlertTriangle,
  IconBell,
  IconBellOff,
  IconVolume,
  IconBuildingWarehouse,
  IconClock,
  IconCloudDownload,
  IconDatabase,
  IconDeviceSdCard,
  IconRefreshAlert,
  IconTemperature,
  IconTool,
  IconAntennaBars5,
  IconBattery1,
  IconBoxOff,
  IconDeviceDesktopAnalytics,
  IconDoorExit,
  IconLock,
  IconPackage,
  IconPackageExport,
  IconUserExclamation,
  IconPlugConnected,
  IconPlugConnectedX,
  IconRouter,
  IconShieldX,
  IconSignal4g,
  IconWifiOff
} from '@tabler/icons-react'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { DataTable, RefreshButton } from '@/components/common'
import { commonHeaders } from '@/helpers/headers'
import { useTheme } from '@/theme'
import type { ContentHeader } from '@/types/common'
import type { BoxesPorTamanho, ParkEvoFilter } from '@/pages/dashboard/types'
import { ChartCard, KpiItem, SectionCard } from '@/pages/dashboard/components'
import {
  DistributionChart,
  DropsChart,
  InboxFailuresChart,
  dropColumns,
  inboxFailureColumns,
  rebootColumns,
  simColumns
} from './components'
import {
  useServicesGetDeliveryInboxExhausted,
  useServicesGetDeliveryInboxSummary,
  useServicesGetResidentOutboxFailed,
  useServicesGetParkEvoDrops,
  useServicesGetParkEvoEvents,
  useServicesGetParkEvoSim,
  useServicesGetParkEvoSnapshot
} from './services'
import { useSimAlarm } from './use-sim-alarm'
import { humanizeError } from './sync/humanize'
import { useGetMlGroups } from '@/services/condominiums'
import { filtrarChips, resumoChips, versionLabel } from './helpers'
import type { ChipFiltro } from './helpers'

const TAMANHOS: [keyof BoxesPorTamanho, string][] = [
  ['p', 'P'],
  ['m', 'M'],
  ['g', 'G'],
  ['gg', 'GG'],
  ['xg', 'XG']
]

const somaTamanhos = (boxes?: BoxesPorTamanho | null): number | string =>
  boxes ? TAMANHOS.reduce((soma, [chave]) => soma + boxes[chave], 0) : '-'

const tamanhoSlices = (boxes?: BoxesPorTamanho | null) =>
  boxes
    ? TAMANHOS.map(([chave, rotulo]) => ({
        label: rotulo,
        total: boxes[chave]
      }))
    : []

const formatMs = (value?: number | null) =>
  value === null || value === undefined
    ? '-'
    : `${value.toLocaleString('pt-BR')} ms`

const LIMITE_CHIPS_PADRAO = 100

const ROTULO_FILTRO: Record<ChipFiltro, string> = {
  todos: 'Todos os chips monitorados',
  alerta: 'Chips com saldo no limite',
  acima80: 'Chips acima de 80% do plano',
  bloqueados: 'Chips com tráfego bloqueado',
  online: 'Chips online',
  offline: 'Chips offline',
  estoque: 'Chips em estoque',
  semDado: 'Chips sem leitura na operadora'
}

const plural = (total: number, um: string, muitos: string) =>
  `${total} ${total === 1 ? um : muitos}`

/**
 * Cada card é um recorte da mesma lista de chips: o valor conta, a nota explica
 * o que o número quer dizer e o clique filtra a tabela abaixo.
 */
const CARDS_CHIPS: {
  filtro: ChipFiltro
  label: (limite: number) => string
  icone: ReactNode
  tone?: 'critico' | 'atencao' | 'ok' | 'neutro'
  detalhe: (resumo: Record<ChipFiltro, number>, limite: number) => string
}[] = [
  {
    filtro: 'alerta',
    label: (limite) => `Saldo abaixo de ${limite} MB`,
    icone: <IconAlertTriangle size={21} />,
    tone: 'critico',
    detalhe: (_, limite) =>
      `Precisam de recarga antes de ficar sem ${limite} MB`
  },
  {
    filtro: 'todos',
    label: () => 'Chips monitorados',
    icone: <IconSignal4g size={21} />,
    detalhe: (resumo) =>
      `${plural(resumo.online, 'online', 'online')} · ${resumo.offline} offline · ${resumo.estoque} em estoque`
  },
  {
    filtro: 'acima80',
    label: () => 'Acima de 80% do plano',
    icone: <IconDeviceSdCard size={21} />,
    tone: 'atencao',
    detalhe: () => 'Consumo já passou de quatro quintos da franquia'
  },
  {
    filtro: 'bloqueados',
    label: () => 'Tráfego bloqueado',
    icone: <IconWifiOff size={21} />,
    tone: 'atencao',
    detalhe: () => 'Operadora cortou o tráfego do chip'
  },
  {
    filtro: 'online',
    label: () => 'Online na operadora',
    icone: <IconAntennaBars5 size={21} />,
    tone: 'ok',
    detalhe: (resumo) =>
      `De ${plural(resumo.todos, 'chip', 'chips')} monitorados`
  },
  {
    filtro: 'offline',
    label: () => 'Offline na operadora',
    icone: <IconPlugConnectedX size={21} />,
    tone: 'atencao',
    detalhe: () => 'Sem tráfego na última leitura da operadora'
  },
  {
    filtro: 'estoque',
    label: () => 'Em estoque',
    icone: <IconDatabase size={21} />,
    detalhe: () => 'Chip cadastrado que ainda não entrou em uso'
  },
  {
    filtro: 'semDado',
    label: () => 'Sem leitura na operadora',
    icone: <IconShieldX size={21} />,
    tone: 'atencao',
    detalhe: () => 'ICCID cadastrado que a V.eye não encontrou'
  }
]

const dashboardHeader: ContentHeader = commonHeaders.dashboard.parkEvo

const ParkEvoDashboard = () => {
  const navigate = useNavigate()
  const { theme } = useTheme()

  const { snapshot, loadingSnapshot, refreshingSnapshot, refreshSnapshot } =
    useServicesGetParkEvoSnapshot()

  const { dropsData, loadingDrops } = useServicesGetParkEvoDrops(7)
  const { simData, loadingSim } = useServicesGetParkEvoSim()
  const { data: { data: mlGroups } = {} } = useGetMlGroups()

  const condominioPorOwner = useMemo(
    () =>
      new Map(
        (mlGroups ?? []).map((grupo) => [grupo.ownerId, grupo.ownerDescription])
      ),
    [mlGroups]
  )

  const { eventsData, loadingEvents } = useServicesGetParkEvoEvents(7)
  const { inboxTotal, loadingInbox } = useServicesGetDeliveryInboxExhausted({
    offset: 0,
    limit: 1
  })
  const { inboxSummary, loadingInboxSummary } =
    useServicesGetDeliveryInboxSummary(7)
  const { outboxTotal, loadingOutbox } = useServicesGetResidentOutboxFailed({
    offset: 0,
    limit: 1
  })

  const verLista = (filtro: ParkEvoFilter) =>
    navigate(`/dashboards/park-evo/afetados/${filtro}`)

  const verDevice = (serialNumber: string) =>
    navigate(`/dashboards/park-evo/dispositivos/${serialNumber}`)

  const colunasReinicios = useMemo(() => rebootColumns(theme), [theme])
  const colunasChips = useMemo(
    () => simColumns(theme, condominioPorOwner),
    [theme, condominioPorOwner]
  )
  const colunasFalhasCriacao = useMemo(
    () => inboxFailureColumns(theme),
    [theme]
  )
  const colunasQuedas = useMemo(
    () => dropColumns(theme, dropsData?.limiteInstavel ?? 3),
    [theme, dropsData?.limiteInstavel]
  )

  /**
   * @param filtro filtro da lista de afetados
   * @param devices quantidade de dispositivos que a lista vai trazer
   * @param contarNoRodape `true` mostra "Ver N dispositivos"; útil quando o valor do card não é a contagem de dispositivos
   * @returns props de rodapé/clique do `KpiItem`, vazias quando não há afetado
   */
  const acao = (
    filtro: ParkEvoFilter,
    devices?: number | null,
    contarNoRodape = false
  ) =>
    devices
      ? {
          onClick: () => verLista(filtro),
          ...(contarNoRodape
            ? { afetados: devices }
            : { hint: 'Ver dispositivos' })
        }
      : {}

  const valor = (total?: number | null) => total ?? '-'

  /** Leva à lista de criações com falha quando há o que ver. */
  const verEncomendas = (total?: number | null) =>
    total
      ? {
          onClick: () => navigate('/dashboards/park-evo/outbox-encomendas'),
          hint: 'Ver encomendas'
        }
      : {}

  const mediaPorDia = (resumo?: { failedAttempts: number; days: number }) =>
    resumo
      ? `média de ${Math.round(resumo.failedAttempts / resumo.days).toLocaleString('pt-BR')} por dia`
      : undefined

  const parque = snapshot?.parque
  const conectividade = snapshot?.conectividade
  const diagnostico = snapshot?.diagnostico
  const energia = snapshot?.energia
  const operacao = snapshot?.operacao
  const bridges = snapshot?.bridges
  const encomendas = snapshot?.encomendas
  const rede = snapshot?.rede
  const saude = snapshot?.saude
  const cadastro = snapshot?.cadastro
  const capacidade = snapshot?.capacidade
  const conformidade = snapshot?.versoes.conformidade
  const diasParada = snapshot?.encomendaMaisAntiga.diasParada

  const chips = snapshot?.consumoChips
  const todosOsChips = useMemo(() => simData?.chips ?? [], [simData])
  const resumo = useMemo(() => resumoChips(todosOsChips), [todosOsChips])
  const [filtroChips, setFiltroChips] = useState<ChipFiltro>('todos')
  const chipsListados = useMemo(
    () => filtrarChips(todosOsChips, filtroChips),
    [todosOsChips, filtroChips]
  )
  const chipsEmAlerta = useMemo(
    () => todosOsChips.filter((chip) => chip.emAlerta),
    [todosOsChips]
  )
  const { desarmado, precisaLiberarAudio, desarmar, armar } = useSimAlarm(
    chipsEmAlerta.length
  )
  const limiteChips = simData?.limiteMb ?? chips?.limiteMb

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
                {snapshot
                  ? `Janela de ${snapshot.observationWindowMinutes} min · atualizado ${new Date(snapshot.computedAt).toLocaleTimeString('pt-BR')}`
                  : 'Carregando indicadores do parque'}
              </span>
              <RefreshButton
                onClick={() => refreshSnapshot()}
                loading={loadingSnapshot || refreshingSnapshot}
              />
            </div>

            <SectionCard title="Parque">
              <KpiItem
                label="Total de dispositivos"
                value={valor(parque?.total)}
                icon={<IconDeviceDesktopAnalytics size={21} />}
                loading={loadingSnapshot}
                {...acao('todos', parque?.total)}
              />
              <KpiItem
                label="Sem observação recente"
                value={valor(parque?.semObservacao)}
                icon={<IconAlertTriangle size={21} />}
                tone="atencao"
                loading={loadingSnapshot}
                {...acao('sem-observacao', parque?.semObservacao)}
              />
              <KpiItem
                label="Não responderam"
                value={valor(parque?.naoResponderam)}
                icon={<IconPlugConnectedX size={21} />}
                tone="critico"
                loading={loadingSnapshot}
                {...acao('nao-responderam', parque?.naoResponderam)}
              />
              <KpiItem
                label="Encomendas ativas"
                value={valor(encomendas?.ativas)}
                icon={<IconPackage size={21} />}
                loading={loadingSnapshot}
                {...acao('com-encomenda', encomendas?.ativas)}
              />
              <KpiItem
                label="Outbox Encomendas"
                value={valor(inboxTotal)}
                icon={<IconPackageExport size={21} />}
                tone="critico"
                loading={loadingInbox}
                {...(inboxTotal
                  ? {
                      onClick: () =>
                        navigate('/dashboards/park-evo/outbox-encomendas'),
                      hint: 'Ver encomendas'
                    }
                  : {})}
              />
              <KpiItem
                label="Outbox Usuários"
                value={valor(outboxTotal)}
                icon={<IconUserExclamation size={21} />}
                tone="critico"
                loading={loadingOutbox}
                {...(outboxTotal
                  ? {
                      onClick: () =>
                        navigate('/dashboards/park-evo/outbox-usuarios'),
                      hint: 'Ver envios'
                    }
                  : {})}
              />
            </SectionCard>

            <SectionCard
              title="Criação de encomendas (7 dias)"
              badge={
                inboxSummary?.failed
                  ? `${inboxSummary.failed} com falha`
                  : undefined
              }
              badgeAlerta
              onDetails={() =>
                navigate('/dashboards/park-evo/outbox-encomendas')
              }
              detailsDisabled={!inboxSummary?.failed}
            >
              <KpiItem
                label="Encomendas com falha"
                value={valor(inboxSummary?.failed)}
                icon={<IconPackageExport size={21} />}
                tone="critico"
                loading={loadingInboxSummary}
                {...verEncomendas(inboxSummary?.failed)}
              />
              <KpiItem
                label="Falha permanente"
                value={valor(inboxSummary?.permanent)}
                icon={<IconAlertTriangle size={21} />}
                tone="critico"
                note="referência inexistente ou payload inválido"
                loading={loadingInboxSummary}
                {...verEncomendas(inboxSummary?.permanent)}
              />
              <KpiItem
                label="Em nova tentativa"
                value={valor(inboxSummary?.retrying)}
                icon={<IconRefreshAlert size={21} />}
                tone="atencao"
                loading={loadingInboxSummary}
                {...verEncomendas(inboxSummary?.retrying)}
              />
              <KpiItem
                label="Tentativas com falha"
                value={valor(inboxSummary?.failedAttempts)}
                icon={<IconClock size={21} />}
                note={mediaPorDia(inboxSummary)}
                loading={loadingInboxSummary}
              />

              <div className="col-span-full grid grid-cols-1 gap-3 md:grid-cols-2">
                <ChartCard
                  title="Tentativas com falha por dia"
                  subtitle="Criações recusadas pelo ews006"
                >
                  <InboxFailuresChart
                    days={inboxSummary?.perDay ?? []}
                    loading={loadingInboxSummary}
                  />
                </ChartCard>
                <ChartCard
                  title="Motivo da falha"
                  subtitle="Último motivo registrado pelo ews006, por encomenda"
                >
                  <DistributionChart
                    slices={(inboxSummary?.reasons ?? []).map((motivo) => ({
                      label: humanizeError(motivo.reason) ?? motivo.reason,
                      total: motivo.deliveries
                    }))}
                    loading={loadingInboxSummary}
                  />
                </ChartCard>
              </div>

              {!!inboxSummary?.devices.length && (
                <div className="col-span-full">
                  <DataTable
                    data={inboxSummary.devices}
                    loading={loadingInboxSummary}
                    minWidth={760}
                    getRowKey={(row) => row.serialNumber}
                    columns={colunasFalhasCriacao}
                    onRowClick={(row) => verDevice(row.serialNumber)}
                  />
                </div>
              )}
            </SectionCard>

            <SectionCard
              title="Conectividade"
              colunas={3}
              badge={
                conectividade?.indisponivel
                  ? 'serviço de broker não respondeu nesta coleta'
                  : undefined
              }
              badgeAlerta
            >
              <KpiItem
                label="Online"
                value={valor(conectividade?.online)}
                icon={<IconPlugConnected size={21} />}
                tone={conectividade?.indisponivel ? 'atencao' : 'ok'}
                loading={loadingSnapshot}
                {...acao('online', conectividade?.online)}
              />
              <KpiItem
                label="Conectados ao broker"
                value={valor(conectividade?.conectadosAoBroker)}
                icon={<IconPlugConnected size={21} />}
                tone={conectividade?.indisponivel ? 'atencao' : 'ok'}
                loading={loadingSnapshot}
                {...acao('no-broker', conectividade?.conectadosAoBroker)}
              />
              <KpiItem
                label="Fora do broker"
                value={valor(conectividade?.foraDoBroker)}
                icon={<IconPlugConnectedX size={21} />}
                tone="critico"
                loading={loadingSnapshot}
                {...acao('sem-broker', conectividade?.foraDoBroker)}
              />
              <KpiItem
                label="Keepalive na janela"
                value={valor(conectividade?.comKeepaliveNaJanela)}
                icon={<IconAntennaBars5 size={21} />}
                loading={loadingSnapshot}
                {...acao('respondendo', conectividade?.comKeepaliveNaJanela)}
              />
              <KpiItem
                label="Bridges offline"
                value={valor(bridges?.devicesComBridgeOffline)}
                icon={<IconRouter size={21} />}
                tone="critico"
                loading={loadingSnapshot}
                {...acao('bridge-offline', bridges?.devicesComBridgeOffline)}
              />
              <KpiItem
                label="Controladora indisponível"
                value={valor(bridges?.devicesComControladoraIndisponivel)}
                icon={<IconBoxOff size={21} />}
                tone="atencao"
                loading={loadingSnapshot}
                {...acao(
                  'controladora-indisponivel',
                  bridges?.devicesComControladoraIndisponivel
                )}
              />
            </SectionCard>

            <SectionCard
              title="Diagnóstico do log"
              badge={
                diagnostico?.devicesComLog
                  ? `log lido de ${diagnostico.devicesComLog} dispositivos`
                  : undefined
              }
            >
              <KpiItem
                label="Latência ao broker (mediana)"
                value={formatMs(diagnostico?.latenciaBrokerMedianaMs)}
                icon={<IconClock size={21} />}
                tone={diagnostico?.indisponivel ? 'atencao' : 'neutro'}
                loading={loadingSnapshot}
              />
              <KpiItem
                label="Latência ao broker (pico)"
                value={formatMs(diagnostico?.latenciaBrokerMaxMs)}
                note={
                  diagnostico?.devicesComLatenciaAlta
                    ? `${diagnostico.devicesComLatenciaAlta} com latência alta`
                    : undefined
                }
                icon={<IconClock size={21} />}
                tone={
                  diagnostico?.devicesComLatenciaAlta ? 'atencao' : 'neutro'
                }
                loading={loadingSnapshot}
              />
              <KpiItem
                label="Com daemon travado"
                value={valor(diagnostico?.devicesComDaemonTravado)}
                icon={<IconRefreshAlert size={21} />}
                tone="critico"
                loading={loadingSnapshot}
              />
              <KpiItem
                label="Com falha de transporte"
                value={valor(diagnostico?.devicesComFalhaTransporte)}
                icon={<IconAlertTriangle size={21} />}
                tone="critico"
                loading={loadingSnapshot}
              />
              <KpiItem
                label="Barramento não pronto"
                value={valor(diagnostico?.devicesComTransporteNaoPronto)}
                icon={<IconRouter size={21} />}
                tone="atencao"
                loading={loadingSnapshot}
              />
              <KpiItem
                label="Sync de eventos falhando"
                value={valor(diagnostico?.devicesComFalhaSyncEventos)}
                icon={<IconCloudDownload size={21} />}
                tone="atencao"
                loading={loadingSnapshot}
              />
              <KpiItem
                label="Falha no cadastro de morador"
                value={valor(diagnostico?.devicesComFalhaCadastro)}
                icon={<IconShieldX size={21} />}
                tone="atencao"
                loading={loadingSnapshot}
              />
              <KpiItem
                label="Log lido de"
                value={valor(diagnostico?.devicesComLog)}
                icon={<IconDeviceDesktopAnalytics size={21} />}
                loading={loadingSnapshot}
              />
            </SectionCard>

            <SectionCard title="Energia e operação">
              <KpiItem
                label="Sem rede AC"
                value={valor(energia?.semRedeAc)}
                icon={<IconPlugConnectedX size={21} />}
                tone="critico"
                loading={loadingSnapshot}
                {...acao('sem-rede-ac', energia?.semRedeAc)}
              />
              <KpiItem
                label="Sem bateria"
                value={valor(energia?.semBateria)}
                icon={<IconBattery1 size={21} />}
                tone="critico"
                loading={loadingSnapshot}
                {...acao('sem-bateria', energia?.semBateria)}
              />
              <KpiItem
                label="Boxes violados"
                value={valor(operacao?.boxesViolados)}
                icon={<IconShieldX size={21} />}
                tone="critico"
                loading={loadingSnapshot}
                {...acao('box-violado', operacao?.devicesComBoxViolado, true)}
              />
              <KpiItem
                label="Portas abertas"
                value={valor(operacao?.boxesAbertos)}
                icon={<IconDoorExit size={21} />}
                tone="atencao"
                loading={loadingSnapshot}
                {...acao('box-aberto', operacao?.devicesComBoxAberto, true)}
              />
              <KpiItem
                label="Falha de abertura"
                value={valor(operacao?.boxesComFalhaAbertura)}
                icon={<IconLock size={21} />}
                tone="critico"
                loading={loadingSnapshot}
                {...acao(
                  'falha-abertura',
                  operacao?.devicesComFalhaAbertura,
                  true
                )}
              />
              <KpiItem
                label="Boxes em alarme de abertura"
                value={valor(operacao?.boxesEmAlarmeDeAbertura)}
                icon={<IconAlertTriangle size={21} />}
                tone="atencao"
                loading={loadingSnapshot}
                {...acao('falha-abertura', operacao?.boxesEmAlarmeDeAbertura)}
              />
              <KpiItem
                label="Boxes sem resposta"
                value={valor(bridges?.boxesOffline)}
                icon={<IconBoxOff size={21} />}
                tone="atencao"
                loading={loadingSnapshot}
                {...acao('box-offline', bridges?.devicesComBoxOffline, true)}
              />
              <KpiItem
                label="Boxes disponíveis"
                value={valor(encomendas?.boxesDisponiveis)}
                icon={<IconPackage size={21} />}
                loading={loadingSnapshot}
                {...acao('com-box-livre', encomendas?.boxesDisponiveis)}
              />
            </SectionCard>

            <SectionCard title="Saúde do hardware">
              <KpiItem
                label="Sem cadastro"
                value={valor(saude?.semCadastro)}
                icon={<IconDatabase size={21} />}
                tone="critico"
                loading={loadingSnapshot}
                {...acao('sem-cadastro', saude?.semCadastro)}
              />
              <KpiItem
                label={`Disco abaixo de ${saude?.limiteDiscoPercent ?? 15}%`}
                value={valor(saude?.discoBaixo)}
                icon={<IconDeviceSdCard size={21} />}
                tone="atencao"
                loading={loadingSnapshot}
                {...acao('disco-baixo', saude?.discoBaixo)}
              />
              <KpiItem
                label="Fonte sem resposta"
                value={valor(saude?.fonteMuda)}
                icon={<IconPlugConnectedX size={21} />}
                tone="critico"
                loading={loadingSnapshot}
                {...acao('fonte-muda', saude?.fonteMuda)}
              />
              <KpiItem
                label="Barramento ruidoso"
                value={valor(saude?.barramentoRuidoso)}
                icon={<IconAntennaBars5 size={21} />}
                tone="atencao"
                loading={loadingSnapshot}
                {...acao('barramento-ruidoso', saude?.barramentoRuidoso)}
              />
              <KpiItem
                label="Relógio desviado"
                value={valor(saude?.relogioDesviado)}
                icon={<IconClock size={21} />}
                tone="atencao"
                loading={loadingSnapshot}
                {...acao('relogio-desviado', saude?.relogioDesviado)}
              />
              <KpiItem
                label="Hora automática desligada"
                value={valor(saude?.semHoraAutomatica)}
                icon={<IconClock size={21} />}
                tone="atencao"
                loading={loadingSnapshot}
                {...acao('sem-hora-automatica', saude?.semHoraAutomatica)}
              />
              <KpiItem
                label="Encomenda mais antiga"
                value={
                  diasParada === null || diasParada === undefined
                    ? '-'
                    : `${diasParada} d`
                }
                icon={<IconPackage size={21} />}
                tone={(diasParada ?? 0) > 30 ? 'critico' : 'neutro'}
                loading={loadingSnapshot}
                {...acao('com-encomenda', encomendas?.ativas)}
              />
              <KpiItem
                label="Sensor de temperatura com erro"
                value={valor(saude?.sensorTemperaturaComErro)}
                icon={<IconTemperature size={21} />}
                tone="atencao"
                loading={loadingSnapshot}
                {...acao(
                  'sensor-temperatura-erro',
                  saude?.sensorTemperaturaComErro
                )}
              />
            </SectionCard>

            <SectionCard title="Conformidade e capacidade" colunas={3}>
              <KpiItem
                label="App desatualizado"
                value={valor(conformidade?.desatualizados)}
                note={
                  conformidade?.alvoApk
                    ? `alvo ${conformidade.alvoApk}`
                    : undefined
                }
                icon={<IconCloudDownload size={21} />}
                tone="atencao"
                loading={loadingSnapshot}
                {...acao('app-desatualizado', conformidade?.desatualizados)}
              />
              <KpiItem
                label="Na versão publicada"
                value={valor(conformidade?.atualizados)}
                icon={<IconCloudDownload size={21} />}
                tone="ok"
                loading={loadingSnapshot}
                {...acao('app-atualizado', conformidade?.atualizados)}
              />
              <KpiItem
                label="Instalados no cadastro"
                value={valor(cadastro?.instalados)}
                icon={<IconBuildingWarehouse size={21} />}
                loading={loadingSnapshot}
                {...acao('no-cadastro', cadastro?.instalados)}
              />
              <KpiItem
                label="Fora do cadastro"
                value={valor(cadastro?.foraDoCadastro)}
                icon={<IconAlertTriangle size={21} />}
                tone="atencao"
                loading={loadingSnapshot}
                {...acao('todos', cadastro?.foraDoCadastro)}
              />
              <KpiItem
                label="Sem keepalive (15 min)"
                value={valor(capacidade?.devicesSemKeepalive)}
                icon={<IconAntennaBars5 size={21} />}
                tone="atencao"
                loading={loadingSnapshot}
                {...acao('sem-keepalive', capacidade?.devicesSemKeepalive)}
              />
              <KpiItem
                label="Boxes livres no parque"
                value={somaTamanhos(capacidade?.disponivelPorTamanho)}
                icon={<IconPackage size={21} />}
                loading={loadingSnapshot}
                {...acao('com-box-livre', encomendas?.boxesDisponiveis)}
              />

              {!!capacidade?.disponivelPorTamanho && (
                <div className="col-span-full grid grid-cols-1 gap-3 md:grid-cols-2">
                  <ChartCard
                    title="Boxes livres por tamanho"
                    subtitle="Capacidade disponível agora"
                  >
                    <DistributionChart
                      loading={loadingSnapshot}
                      slices={tamanhoSlices(capacidade.disponivelPorTamanho)}
                    />
                  </ChartCard>

                  <ChartCard
                    title="Boxes instalados por tamanho"
                    subtitle="Capacidade total do parque"
                  >
                    <DistributionChart
                      loading={loadingSnapshot}
                      slices={tamanhoSlices(capacidade.totalPorTamanho)}
                    />
                  </ChartCard>
                </div>
              )}
            </SectionCard>

            <SectionCard title="Eventos dos dispositivos (7 dias)">
              <KpiItem
                label="Reinícios inesperados"
                value={eventsData?.reinicios.inesperados ?? 0}
                icon={<IconRefreshAlert size={21} />}
                tone="atencao"
                loading={loadingEvents}
                {...acao(
                  'com-reinicio-inesperado',
                  eventsData?.reinicios.inesperados
                )}
              />
              <KpiItem
                label={`Instáveis (${eventsData?.reinicios.limiteInstavel ?? 10}+ reinícios)`}
                value={eventsData?.reinicios.devicesInstaveis ?? 0}
                icon={<IconRefreshAlert size={21} />}
                tone="critico"
                loading={loadingEvents}
                {...acao(
                  'reinicio-instavel',
                  eventsData?.reinicios.devicesInstaveis
                )}
              />
              <KpiItem
                label="Teste de bateria sem desfecho"
                value={eventsData?.bateria.semDesfecho ?? 0}
                icon={<IconBattery1 size={21} />}
                tone="atencao"
                loading={loadingEvents}
                {...acao(
                  'bateria-sem-desfecho',
                  eventsData?.bateria.semDesfecho
                )}
              />
              <KpiItem
                label="Teste de bateria reprovado"
                value={eventsData?.bateria.testesReprovados ?? 0}
                icon={<IconBattery1 size={21} />}
                tone="critico"
                loading={loadingEvents}
                {...acao(
                  'bateria-reprovada',
                  eventsData?.bateria.testesReprovados
                )}
              />
              <KpiItem
                label="Violações registradas"
                value={eventsData?.violacoes.total ?? 0}
                icon={<IconShieldX size={21} />}
                tone="critico"
                loading={loadingEvents}
                {...acao('box-violado', operacao?.devicesComBoxViolado, true)}
              />
              <KpiItem
                label="Atualizações destravadas"
                value={eventsData?.atualizacoes.destravadas ?? 0}
                icon={<IconCloudDownload size={21} />}
                tone="atencao"
                loading={loadingEvents}
                {...acao(
                  'update-destravado',
                  eventsData?.atualizacoes.destravadas
                )}
              />
              <KpiItem
                label="Relógio zerado"
                value={eventsData?.relogio.devicesComDataInvalida ?? 0}
                icon={<IconClock size={21} />}
                tone="atencao"
                loading={loadingEvents}
                {...acao(
                  'relogio-zerado',
                  eventsData?.relogio.devicesComDataInvalida
                )}
              />
              <KpiItem
                label="Acessos ao menu técnico"
                value={eventsData?.acessoTecnico.total ?? 0}
                icon={<IconTool size={21} />}
                loading={loadingEvents}
                {...acao('acesso-tecnico', eventsData?.acessoTecnico.total)}
              />

              {!!eventsData?.reinicios.porDevice.length && (
                <div className="col-span-full">
                  <DataTable
                    data={eventsData.reinicios.porDevice}
                    loading={loadingEvents}
                    minWidth={800}
                    getRowKey={(row) => row.serialNumber}
                    columns={colunasReinicios}
                    onRowClick={(row) => verDevice(row.serialNumber)}
                  />
                </div>
              )}
            </SectionCard>

            <SectionCard title="Quedas de conexão (7 dias)" colunas={3}>
              <KpiItem
                label="Total de quedas"
                value={dropsData?.totalQuedas ?? 0}
                icon={<IconPlugConnectedX size={21} />}
                tone="atencao"
                loading={loadingDrops}
                {...acao('com-queda', dropsData?.devicesAfetados, true)}
              />
              <KpiItem
                label="Dispositivos afetados"
                value={dropsData?.devicesAfetados ?? 0}
                icon={<IconDeviceDesktopAnalytics size={21} />}
                loading={loadingDrops}
                {...acao('com-queda', dropsData?.devicesAfetados)}
              />
              <KpiItem
                label={`Instáveis (${dropsData?.limiteInstavel ?? 3}+ quedas)`}
                value={dropsData?.devicesInstaveis ?? 0}
                icon={<IconAlertTriangle size={21} />}
                tone="critico"
                loading={loadingDrops}
                {...acao('com-queda', dropsData?.devicesInstaveis)}
              />

              <div className="col-span-full flex flex-col gap-3">
                <ChartCard
                  title="Quedas por hora"
                  subtitle="Transições de conectado para desconectado"
                >
                  <DropsChart
                    buckets={dropsData?.porHora ?? []}
                    loading={loadingDrops}
                  />
                </ChartCard>

                {!!dropsData?.porDevice.length && (
                  <DataTable
                    data={dropsData.porDevice}
                    loading={loadingDrops}
                    minWidth={640}
                    getRowKey={(row) => row.serialNumber}
                    columns={colunasQuedas}
                    onRowClick={(row) => verDevice(row.serialNumber)}
                  />
                )}
              </div>
            </SectionCard>

            <SectionCard
              title="Chips (rede móvel)"
              colunas={4}
              badge={
                chipsEmAlerta.length
                  ? `${chipsEmAlerta.length} com saldo abaixo de ${limiteChips ?? 100} MB`
                  : undefined
              }
              badgeAlerta
              actions={
                chipsEmAlerta.length ? (
                  <button
                    type="button"
                    onClick={
                      desarmado || precisaLiberarAudio ? armar : desarmar
                    }
                    className="inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent text-xs font-semibold"
                    style={{ color: theme.decoration.main }}
                  >
                    {precisaLiberarAudio ? (
                      <>
                        <IconVolume size={14} />
                        Ativar som
                      </>
                    ) : desarmado ? (
                      <>
                        <IconBellOff size={14} />
                        Alarme desarmado
                      </>
                    ) : (
                      <>
                        <IconBell size={14} />
                        Desarmar alarme
                      </>
                    )}
                  </button>
                ) : undefined
              }
            >
              {CARDS_CHIPS.map(({ filtro, label, icone, tone, detalhe }) => (
                <KpiItem
                  key={filtro}
                  label={label(limiteChips ?? LIMITE_CHIPS_PADRAO)}
                  value={valor(resumo[filtro])}
                  icon={icone}
                  tone={tone}
                  loading={loadingSim}
                  note={detalhe(resumo, limiteChips ?? LIMITE_CHIPS_PADRAO)}
                  hint={
                    filtroChips === filtro ? 'Na lista abaixo' : 'Ver na lista'
                  }
                  onClick={() => setFiltroChips(filtro)}
                />
              ))}

              <div className="col-span-full flex flex-col gap-2">
                <div className="flex flex-row flex-wrap items-center justify-between gap-2">
                  <span
                    className="text-xs font-semibold uppercase"
                    style={{ color: theme.text.opacity }}
                  >
                    {`${ROTULO_FILTRO[filtroChips]} · ${chipsListados.length} de ${todosOsChips.length}`}
                  </span>
                  {filtroChips !== 'todos' && (
                    <button
                      type="button"
                      onClick={() => setFiltroChips('todos')}
                      className="inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent text-xs font-semibold"
                      style={{ color: theme.decoration.main }}
                    >
                      Mostrar todos os chips
                    </button>
                  )}
                </div>

                <DataTable
                  data={chipsListados}
                  loading={loadingSim}
                  minWidth={1200}
                  getRowKey={(row) => row.iccid}
                  columns={colunasChips}
                  onRowClick={(row) => verDevice(row.serialNumber)}
                />
              </div>
            </SectionCard>

            <SectionCard title="Composição do parque" colunas={3}>
              <ChartCard
                title="Tipo de conexão"
                subtitle="Como cada dispositivo chega à rede"
              >
                <DistributionChart
                  loading={loadingSnapshot}
                  slices={[
                    { label: 'Ethernet', total: rede?.ethernet ?? 0 },
                    { label: 'Wi-Fi', total: rede?.wifi ?? 0 },
                    { label: 'Chip', total: rede?.chip ?? 0 },
                    { label: 'Sem rede', total: rede?.semConexao ?? 0 },
                    {
                      label: 'Sem informação',
                      total: rede?.semInformacao ?? 0
                    }
                  ]}
                />
              </ChartCard>

              <ChartCard
                title="Versão do aplicativo"
                subtitle="Distribuição do APK no parque"
              >
                <DistributionChart
                  loading={loadingSnapshot}
                  slices={(snapshot?.versoes.app ?? []).map((versao) => ({
                    label: versionLabel(versao.label),
                    total: versao.total
                  }))}
                />
              </ChartCard>

              <ChartCard
                title="Versão do firmware"
                subtitle="Controladora reportada na última leitura"
              >
                <DistributionChart
                  loading={loadingSnapshot}
                  slices={(snapshot?.versoes.firmware ?? []).map((versao) => ({
                    label: versionLabel(versao.label),
                    total: versao.total
                  }))}
                />
              </ChartCard>

              <div className="col-span-full grid grid-cols-1 gap-3 md:grid-cols-2">
                <ChartCard
                  title="Operadora"
                  subtitle="Dispositivos que usam chip"
                >
                  <DistributionChart
                    loading={loadingSnapshot}
                    slices={(rede?.porOperadora ?? []).map((operadora) => ({
                      label: operadora.carrier ?? 'Sem informação',
                      total: operadora.total
                    }))}
                  />
                </ChartCard>

                <ChartCard
                  title="Tecnologia móvel"
                  subtitle="Geração da rede reportada pelo chip"
                >
                  <DistributionChart
                    loading={loadingSnapshot}
                    slices={(rede?.porTecnologia ?? []).map((tecnologia) => ({
                      label: versionLabel(tecnologia.label),
                      total: tecnologia.total
                    }))}
                  />
                </ChartCard>
              </div>
            </SectionCard>
          </div>
        </div>
      </PageContent>
    </ContentWrapper>
  )
}

export default ParkEvoDashboard
