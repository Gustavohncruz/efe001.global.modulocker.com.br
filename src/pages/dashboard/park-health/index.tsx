import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  IconAlertTriangle,
  IconBuildingStore,
  IconChartDots,
  IconHeartHandshake,
  IconMessage2,
  IconNetworkOff,
  IconRefreshAlert,
  IconServer2,
  IconWifiOff
} from '@tabler/icons-react'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { ContentHeader } from '@/types/common'
import type { ParkIssueType } from './types'
import {
  DiagnosticCard,
  IntegradoresSection,
  InventoryTable,
  NetworkCard,
  OperationCard,
  type ParkView,
  ParkHeader,
  PowerCard,
  ProblemsTable,
  SubsystemCard,
  TriageTiles,
  VersionCard,
  WhatsappSection
} from './components'
import { KpiItem, SectionCard } from '@/pages/dashboard/components'
import { useParkHealth } from './hooks/use-park-health'
// Reutiliza o data-layer MQTT/SMS já existente do park-status (mesma origem de
// dados: pipeline por eventos ews026) em vez de duplicar o parsing e a store.
import { notificationsMqttData } from '../park-status/components'
import { useServicesGetSmsMessages } from '../park-status/services'
import { commonHeaders } from '@/helpers/headers'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'
import { useLoginStore } from '@/store'

const SALDO_SMS_MINIMO = 1000

const dashboardHeader: ContentHeader = commonHeaders.dashboard.parkHealth

const ParkHealthDashboard = () => {
  const navigate = useNavigate()

  const { currentAccount } = useLoginStore()
  const hasSuperAccess = useMemo(
    () =>
      ['Devops', 'Manager', 'Suporte'].includes(currentAccount?.profile ?? ''),
    [currentAccount]
  )

  const origin = useCurrentPathWithFilters()

  const [view, setView] = useState<ParkView>('geral')

  // Cada indicador leva à página de afetados: link permanente, compartilhável
  // e que sobrevive a refresh — coisas que um drawer não dá.
  const verAfetados = (tipo: ParkIssueType | 'critico' | 'atencao') =>
    navigate(`/dashboards/park/afetados/${tipo}`, { state: { from: origin } })

  const verVersao = (versao: string) =>
    navigate(`/dashboards/park/versoes/${encodeURIComponent(versao)}`, {
      state: { from: origin }
    })

  const goToDetails = (value: string) =>
    navigate(`/dashboards/park/${value}`, { state: { from: origin } })

  const { smsMessages } = useServicesGetSmsMessages()

  const {
    system,
    partners,
    modulockers,
    offline,
    telnetFailed,
    networkInstability,
    driverOffline
    // loading: loadingParkStatus
  } = notificationsMqttData()

  const { summary, isLoading: loadingPark } = useParkHealth()

  const saldoSms = smsMessages?.object
  const saldoBaixo = typeof saldoSms === 'number' && saldoSms < SALDO_SMS_MINIMO

  return (
    <ContentWrapper contentHeader={dashboardHeader}>
      <PageContent>
        <div className="mx-auto w-full text-left" style={{ maxWidth: 1600 }}>
          <div className="flex flex-col gap-4">
            <ParkHeader
              summary={summary}
              loading={loadingPark}
              view={view}
              onViewChange={setView}
            />

            {view === 'geral' && (
              <TriageTiles
                summary={summary}
                loading={loadingPark}
                onSelect={verAfetados}
              />
            )}

            {view === 'problemas' && (
              <ProblemsTable ativo={view === 'problemas'} />
            )}

            {view === 'inventario' && (
              <InventoryTable ativo={view === 'inventario'} />
            )}

            {view === 'geral' && (
              <>
                <SectionCard title="Plataforma">
                  <KpiItem
                    label="Sistema"
                    value={
                      system?.dataValue?.value ? 'Operacional' : 'Instável'
                    }
                    icon={<IconServer2 size={21} />}
                    tone={system?.dataValue?.value ? 'ok' : 'critico'}
                    hint="Detalhes no NOC"
                    onClick={() =>
                      navigate('/dashboards/park/noc', {
                        state: { from: origin }
                      })
                    }
                    // loading={loadingParkStatus}
                  />
                  <KpiItem
                    label="Parceiros"
                    value={
                      partners?.dataValue?.value ? 'Operacional' : 'Instável'
                    }
                    icon={<IconHeartHandshake size={21} />}
                    tone={partners?.dataValue?.value ? 'ok' : 'critico'}
                    // loading={loadingParkStatus}
                  />
                  <KpiItem
                    label="Instalações"
                    value={modulockers?.dataValue?.total}
                    icon={<IconBuildingStore size={21} />}
                    tone="neutro"
                    // loading={loadingParkStatus}
                  />
                  <KpiItem
                    label="Saldo SMS"
                    value={saldoSms ?? '—'}
                    note={saldoBaixo ? 'saldo baixo' : undefined}
                    icon={
                      saldoBaixo ? (
                        <IconAlertTriangle size={21} />
                      ) : (
                        <IconMessage2 size={21} />
                      )
                    }
                    tone={saldoBaixo ? 'atencao' : 'ok'}
                    // loading={loadingSmsMessages}
                  />
                </SectionCard>

                <SectionCard title="Comunicação">
                  <KpiItem
                    label="Offline"
                    value={offline?.dataValue?.totalEvents}
                    note={
                      offline?.dataValue?.totalModulockers
                        ? `em ${offline.dataValue.totalModulockers} unidades`
                        : undefined
                    }
                    icon={<IconWifiOff size={21} />}
                    tone="critico"
                    hint="Ver dispositivos"
                    // loading={loadingParkStatus}
                    onClick={() => goToDetails('offline')}
                  />
                  <KpiItem
                    label="Desconectado do broker"
                    value={telnetFailed?.dataValue?.totalEvents}
                    note={
                      telnetFailed?.dataValue?.totalModulockers
                        ? `em ${telnetFailed.dataValue.totalModulockers} unidades`
                        : undefined
                    }
                    icon={<IconNetworkOff size={21} />}
                    tone="critico"
                    // loading={loadingParkStatus}
                  />
                  <KpiItem
                    label="Sem resposta ao polling"
                    value={summary?.polling?.naoResponderam}
                    note={
                      summary?.polling
                        ? `janela de ${summary.polling.janelaMinutos} min`
                        : undefined
                    }
                    afetados={summary?.polling?.naoResponderam}
                    icon={<IconRefreshAlert size={21} />}
                    tone="critico"
                    // loading={loadingPark}
                    onClick={
                      summary?.polling?.naoResponderam
                        ? () => verAfetados('sem-polling')
                        : undefined
                    }
                  />
                  <KpiItem
                    label="Oscilação"
                    value={networkInstability?.dataValue ?? 0}
                    icon={<IconChartDots size={21} />}
                    tone="atencao"
                    // loading={loadingParkStatus}
                    onClick={() => goToDetails('instability')}
                  />
                </SectionCard>

                <IntegradoresSection />

                <WhatsappSection hasSuperAccess={hasSuperAccess} />

                <SubsystemCard
                  summary={summary}
                  // loading={loadingPark}
                  driverOffline={driverOffline?.dataValue?.totalEvents}
                  driverOfflineUnidades={
                    driverOffline?.dataValue?.totalModulockers
                  }
                  onDetails={verAfetados}
                />

                <OperationCard
                  summary={summary}
                  // loading={loadingPark}
                  onDetails={verAfetados}
                />

                <PowerCard
                  summary={summary}
                  // loading={loadingPark}
                  onDetails={verAfetados}
                />

                <NetworkCard summary={summary} loading={loadingPark} />

                <VersionCard
                  summary={summary}
                  loading={loadingPark}
                  onSelect={verVersao}
                />

                <DiagnosticCard
                  summary={summary}
                  loading={loadingPark}
                  onDetails={verAfetados}
                />
              </>
            )}
          </div>
        </div>
      </PageContent>
    </ContentWrapper>
  )
}

export default ParkHealthDashboard
