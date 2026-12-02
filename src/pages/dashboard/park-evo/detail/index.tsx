import { useEffect, useState, type ReactNode } from 'react'
import { useParams } from 'react-router-dom'
import { PageTabs, type PageTab } from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useDeviceConsoleStore } from '@/store'
import {
  BoxModal,
  CameraResetModal,
  CommandsTab,
  ConnectivityTab,
  DeliveriesTab,
  DetailModal,
  DeviceConsole,
  EquipmentTab,
  EventsTab,
  LockerTab,
  OverviewTab,
  PowerTab,
  QueuesTab,
  type DeviceTabProps,
  type Janela
} from './components'
import { detailContent } from './detail-content'
import { useDeviceConsoleData } from './hooks/use-device-console-data'
import { useDeviceTab, type DeviceTab } from './hooks/use-device-tab'

const ABAS: Record<DeviceTab, (props: DeviceTabProps) => ReactNode> = {
  visao: (props) => <OverviewTab {...props} />,
  armario: (props) => <LockerTab {...props} />,
  encomendas: (props) => <DeliveriesTab {...props} />,
  conectividade: (props) => <ConnectivityTab {...props} />,
  energia: (props) => <PowerTab {...props} />,
  equipamento: (props) => <EquipmentTab {...props} />,
  eventos: (props) => <EventsTab {...props} />,
  filas: (props) => <QueuesTab {...props} />,
  comandos: (props) => <CommandsTab {...props} />
}

const ParkEvoDeviceDetail = () => {
  const { serialNumber = '' } = useParams()
  const { tab, setTab, detail, openDetail, closeDetail } = useDeviceTab()
  const { bind, box } = useDeviceConsoleStore()

  const [janela, setJanela] = useState<Janela>('7')
  const [instante, setInstante] = useState(() => Date.now())

  useEffect(() => {
    bind(serialNumber)
  }, [bind, serialNumber])

  const data = useDeviceConsoleData(serialNumber, Number(janela), instante)
  const { atual, alertas, queues, equipamento } = data

  const atualizar = () => {
    setInstante(Date.now())
    data.refresh()
  }

  const problemasNoArmario =
    (atual?.boxesViolados ?? 0) +
    (atual?.boxesAbertos ?? 0) +
    (atual?.boxesOffline ?? 0)
  const problemasNasFilas = queues.queues.reduce(
    (soma, indicador) => soma + (indicador.total ?? 0),
    0
  )
  const semVersao =
    Number(!equipamento.controladora.presente) +
    Number(!equipamento.fonte.presente)

  const abas: PageTab<DeviceTab>[] = [
    {
      value: 'visao',
      label: 'Visão geral',
      count: alertas.length,
      tone: alertas.some((alerta) => alerta.tone === 'critico')
        ? 'critico'
        : 'atencao'
    },
    {
      value: 'armario',
      label: 'Armário',
      count: problemasNoArmario,
      tone: atual?.boxesViolados ? 'critico' : 'atencao'
    },
    { value: 'encomendas', label: 'Encomendas' },
    { value: 'conectividade', label: 'Conectividade' },
    { value: 'energia', label: 'Energia e hardware' },
    {
      value: 'equipamento',
      label: 'Equipamento',
      count: data.status.statusSnapshot ? semVersao : 0,
      tone: 'atencao'
    },
    { value: 'eventos', label: 'Eventos' },
    {
      value: 'filas',
      label: 'Inbox e outbox',
      count: problemasNasFilas,
      tone: 'atencao'
    }
  ]

  const header = childHeader(commonHeaders.dashboard.parkEvo, {
    title:
      data.device.deviceData?.device.description ||
      serialNumber ||
      'Dispositivo',
    goBack: '/dashboards/park-evo',
    extraCrumbs: [
      data.device.deviceData?.device.ownerDescription ?? 'Dispositivo'
    ]
  })

  const props: DeviceTabProps = { data, onDetail: openDetail, onTab: setTab }
  const conteudo = detailContent(data, detail)

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        <div className="mx-auto w-full text-left" style={{ maxWidth: 1600 }}>
          <div className="flex flex-col gap-4">
            <DeviceConsole
              data={data}
              janela={janela}
              instante={instante}
              onJanela={setJanela}
              onRefresh={atualizar}
              onDetail={openDetail}
              onTab={setTab}
            />
            <PageTabs<DeviceTab>
              value={tab}
              tabs={abas}
              trailing={[{ value: 'comandos', label: 'Comandos' }]}
              onChange={setTab}
            />
            {ABAS[tab](props)}
          </div>
        </div>

        {conteudo && (
          <DetailModal
            open
            title={conteudo.titulo}
            subtitle={conteudo.subtitulo}
            width={conteudo.largura}
            onClose={closeDetail}
          >
            {conteudo.conteudo}
          </DetailModal>
        )}

        <BoxModal
          key={box.openTag ?? 'nenhum'}
          serialNumber={serialNumber}
          boxes={data.boxesDaLeitura}
          fetchedAt={data.status.statusSnapshot?.fetchedAt}
        />
        <CameraResetModal serialNumber={serialNumber} />
      </PageContent>
    </ContentWrapper>
  )
}

export default ParkEvoDeviceDetail
