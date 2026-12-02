import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { IconSearch } from '@tabler/icons-react'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { useTheme, withAlpha } from '@/theme'
import { DeviceCard } from './device-card'
import { DeviceTable } from './device-table'
import { PollingLollipop } from './polling-lollipop'
import { useGetParkDevices, useGetParkIssues } from '../services'
import type { ParkHealthDevice, ParkIssueType } from '../types'
import {
  porMaisAntigo,
  severidadeDoEstado,
  temBridgeOffline,
  temPendencia
} from '../helpers'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

const TITULO: Record<string, string> = {
  bridges: 'Modulockers com bridge offline',
  'sem-controladora': 'Sem comunicação com a controladora',
  'falha-abertura': 'Falha na abertura',
  'porta-aberta': 'Portas abertas',
  violado: 'Violações',
  energia: 'Alimentação',
  health: 'Diagnóstico',
  'sem-polling': 'Sem resposta ao polling',
  critico: 'Dispositivos críticos',
  atencao: 'Dispositivos em atenção'
}

/** Filtros de severidade não existem no backend — resolvem-se sobre `/devices`. */
const SEVERIDADES = ['critico', 'atencao']

/**
 * Página de dispositivos afetados por um indicador.
 *
 * É rota própria (e não drawer) para que o link seja compartilhável e
 * sobreviva a refresh — o operador manda a URL para quem vai atuar.
 */
const DeviceListPage = () => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()
  const { tipo = 'bridges' } = useParams()
  const { theme, isMobile } = useTheme()

  const [busca, setBusca] = useState('')
  const [pollingDevice, setPollingDevice] = useState<
    ParkHealthDevice | undefined
  >()

  const porSeveridade = SEVERIDADES.includes(tipo)

  const { data: porTipo, isLoading: loadingTipo } = useGetParkIssues(
    tipo as ParkIssueType,
    !porSeveridade
  )
  const { data: todos, isLoading: loadingTodos } =
    useGetParkDevices(porSeveridade)

  const isLoading = porSeveridade ? loadingTodos : loadingTipo

  const devices = useMemo(() => {
    const base = porSeveridade
      ? todos.filter(
          (d) => temPendencia(d) && severidadeDoEstado(d.estado) === tipo
        )
      : // `/issues/bridges` traz todo o subsistema (bridge fora, controladora
        // muda, sem resposta). O KPI que traz o operador até aqui conta só quem
        // tem bridge fora — a lista precisa fechar com ele.
        tipo === 'bridges'
        ? porTipo.filter(temBridgeOffline)
        : porTipo

    const termo = busca.trim().toLowerCase()

    const filtrados = termo
      ? base.filter(
          (d) =>
            d.serialNumber?.toLowerCase().includes(termo) ||
            d.description?.toLowerCase().includes(termo)
        )
      : base

    return [...filtrados].sort(porMaisAntigo)
  }, [porSeveridade, todos, porTipo, tipo, busca])

  const abrirPainel = (serialNumber: string) =>
    navigate(`/legacy/controlpanel/${serialNumber}`, {
      state: { from: origin }
    })

  const header = childHeader(commonHeaders.dashboard.parkHealth, {
    title: TITULO[tipo] ?? 'Dispositivos afetados',
    goBack: '/dashboards/park'
  })

  return (
    <>
      <ContentWrapper contentHeader={header}>
        <PageContent>
          <div className="w-full text-left mx-auto" style={{ maxWidth: 1600 }}>
            <div className="flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-col gap-0.5">
                  <span
                    className="text-sm font-semibold"
                    style={{ color: theme.text.primary }}
                  >
                    {isLoading
                      ? 'Carregando…'
                      : `${devices.length} dispositivos`}
                  </span>
                  <span
                    className="text-xs"
                    style={{ color: theme.text.opacity }}
                  >
                    Dispositivos afetados neste indicador. Abra o painel de
                    controle para diagnosticar e agir.
                  </span>
                </div>

                <div
                  className="flex items-center gap-2 rounded-lg border px-2.5 py-1.5 w-full sm:w-72"
                  style={{ borderColor: theme.border.secondary }}
                >
                  <IconSearch size={16} color={theme.text.opacity} />
                  <input
                    placeholder="Buscar serial ou local"
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                    className="bg-transparent border-0 outline-none text-sm w-full"
                    style={{ color: theme.text.primary }}
                  />
                </div>
              </div>

              {isLoading ? (
                <div className="flex flex-col gap-2">
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="rounded animate-pulse"
                      style={{
                        height: isMobile ? 150 : 52,
                        backgroundColor: withAlpha(theme.text.primary, 0.06)
                      }}
                    />
                  ))}
                </div>
              ) : isMobile ? (
                <div className="flex flex-col gap-3">
                  {devices.map((device) => (
                    <DeviceCard
                      key={device.serialNumber}
                      device={device}
                      onOpenPanel={abrirPainel}
                      onOpenPolling={setPollingDevice}
                    />
                  ))}

                  {!devices.length && (
                    <span
                      className="text-[13px] text-center py-8"
                      style={{ color: theme.text.opacity }}
                    >
                      Nenhum dispositivo nesta condição.
                    </span>
                  )}
                </div>
              ) : (
                <div
                  className="rounded-xl border overflow-hidden"
                  style={{
                    backgroundColor: theme.background.secondary,
                    borderColor: theme.border.secondary
                  }}
                >
                  <DeviceTable
                    devices={devices}
                    onOpenPanel={abrirPainel}
                    onOpenPolling={setPollingDevice}
                  />
                </div>
              )}
            </div>
          </div>
        </PageContent>
      </ContentWrapper>

      <PollingLollipop
        device={pollingDevice}
        open={!!pollingDevice}
        onClose={() => setPollingDevice(undefined)}
      />
    </>
  )
}

export { DeviceListPage }
export default DeviceListPage
