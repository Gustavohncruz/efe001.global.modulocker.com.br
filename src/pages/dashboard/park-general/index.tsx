import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { RefreshButton } from '@/components/common'
import { commonHeaders } from '@/helpers/headers'
import { useTheme } from '@/theme'
import type { ContentHeader } from '@/types/common'
import { ParkSection } from './components'
import {
  useServicesGetParkGeneralEvo,
  useServicesGetParkGeneralLegacy,
  useServicesGetParkGeneralModems,
  useServicesGetParkGeneralSelfStorage
} from './services'

const dashboardHeader: ContentHeader = commonHeaders.dashboard.parkGeneral

const ParkGeneralDashboard = () => {
  const { theme } = useTheme()

  const { legado, janelaLegado, loadingLegado, refreshLegado } =
    useServicesGetParkGeneralLegacy()
  const { evo, evoIndisponivel, loadingEvo, refreshingEvo, refreshEvo } =
    useServicesGetParkGeneralEvo()
  const {
    guardaVolumes,
    loadingGuardaVolumes,
    refreshingGuardaVolumes,
    refreshGuardaVolumes
  } = useServicesGetParkGeneralSelfStorage()
  const {
    modems,
    modemsParcial,
    loadingModems,
    refreshingModems,
    refreshModems
  } = useServicesGetParkGeneralModems()

  const refresh = () => {
    refreshLegado()
    refreshEvo()
    refreshGuardaVolumes()
    refreshModems()
  }

  const atualizando =
    loadingLegado ||
    loadingEvo ||
    loadingGuardaVolumes ||
    loadingModems ||
    refreshingEvo ||
    refreshingGuardaVolumes ||
    refreshingModems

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
                Online e offline de cada parque
              </span>
              <RefreshButton onClick={refresh} loading={atualizando} />
            </div>

            <ParkSection
              titulo="Legado"
              contagem={legado}
              loading={loadingLegado}
              destino="/dashboards/park"
              hint="Ver dashboard"
              notaOnline={
                janelaLegado
                  ? `responderam ao polling em ${janelaLegado} min`
                  : undefined
              }
            />

            <ParkSection
              titulo="Evo"
              contagem={evo}
              loading={loadingEvo}
              destino="/dashboards/park-evo"
              hint="Ver dashboard"
              badge={
                evoIndisponivel
                  ? 'serviço de broker não respondeu nesta coleta'
                  : undefined
              }
            />

            <ParkSection
              titulo="Guarda-volumes pagamento"
              contagem={guardaVolumes}
              loading={loadingGuardaVolumes}
              destino="/dashboards/park-selfstorage"
              hint="Ver dashboard"
            />

            <ParkSection
              titulo="Modem"
              contagem={modems}
              loading={loadingModems}
              destino="/network-devices/modems"
              hint="Ver modems"
              notaOnline="no broker e com keepalive recente"
              notaTotal={
                modemsParcial
                  ? 'online contado só nos primeiros modems da frota'
                  : undefined
              }
            />
          </div>
        </div>
      </PageContent>
    </ContentWrapper>
  )
}

export default ParkGeneralDashboard
