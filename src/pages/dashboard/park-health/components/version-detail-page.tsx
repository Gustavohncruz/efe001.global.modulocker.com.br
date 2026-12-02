import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { IconAlertTriangle, IconSearch } from '@tabler/icons-react'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { useTheme, withAlpha } from '@/theme'
import { DeviceCard } from './device-card'
import { DeviceTable } from './device-table'
import { PollingLollipop } from './polling-lollipop'
import { useGetParkByVersion } from '../services'
import { useParkHealth } from '../hooks/use-park-health'
import { PARK_VERSION_NONE, type ParkHealthDevice } from '../types'
import { versaoAtrasada } from '../helpers'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

/**
 * Modulockers de uma versão de firmware.
 *
 * É rota própria (e não drawer) pelo mesmo motivo de `device-list-page.tsx`: o
 * link é compartilhável e sobrevive a refresh — o operador manda a URL para
 * quem vai atuar.
 */
const VersionDetailPage = () => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()
  const { versao = '' } = useParams()
  const { theme, isMobile } = useTheme()

  const [busca, setBusca] = useState('')
  const [pollingDevice, setPollingDevice] = useState<
    ParkHealthDevice | undefined
  >()

  const { data, isLoading } = useGetParkByVersion(versao)

  // O denominador e a régua de "atrasada" vêm do mesmo snapshot do card; o SWR
  // deduplica a chamada com a do dashboard.
  const { summary } = useParkHealth()

  const semVersao = versao === PARK_VERSION_NONE

  const atrasada = useMemo(
    () => !semVersao && versaoAtrasada(versao, summary?.versoes ?? []),
    [semVersao, versao, summary]
  )

  const devices = useMemo(() => {
    const termo = busca.trim().toLowerCase()

    if (!termo) return data

    return data.filter(
      (d) =>
        d.serialNumber?.toLowerCase().includes(termo) ||
        d.description?.toLowerCase().includes(termo)
    )
  }, [data, busca])

  const proporcao = useMemo(() => {
    const total = summary?.total

    if (!total || isLoading) return undefined

    const pct = (data.length / total) * 100

    return `${data.length} de ${total} modulockers (${pct.toLocaleString(
      'pt-BR',
      { maximumFractionDigits: 1 }
    )}%)`
  }, [data.length, summary?.total, isLoading])

  const abrirPainel = (serialNumber: string) =>
    navigate(`/legacy/controlpanel/${serialNumber}`, {
      state: { from: origin }
    })

  const header = childHeader(commonHeaders.dashboard.parkHealth, {
    title: semVersao ? 'Sem versão reportada' : `Versão ${versao}`,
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
                  <div className="flex flex-row items-center gap-2">
                    <span
                      className="text-sm font-semibold"
                      style={{ color: theme.text.primary }}
                    >
                      {isLoading
                        ? 'Carregando…'
                        : (proporcao ?? `${devices.length} dispositivos`)}
                    </span>

                    {atrasada && (
                      <span
                        className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium"
                        style={{
                          color: theme.text.warning,
                          borderColor: withAlpha(theme.text.warning, 0.5)
                        }}
                      >
                        <IconAlertTriangle size={12} />
                        atrás da linha atual
                      </span>
                    )}
                  </div>

                  <span
                    className="text-xs"
                    style={{ color: theme.text.opacity }}
                  >
                    {semVersao
                      ? 'Não reportaram versão no último status — normalmente devices sem resposta da controladora.'
                      : 'Modulockers nesta versão de firmware. Abra o painel de controle para diagnosticar e agir.'}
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
                      Nenhum modulocker nesta versão.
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

export { VersionDetailPage }
export default VersionDetailPage
