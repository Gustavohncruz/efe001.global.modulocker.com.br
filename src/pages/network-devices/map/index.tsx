import { useEffect, useMemo, useState, type FC } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Circle,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap
} from 'react-leaflet'
import { divIcon, latLngBounds } from 'leaflet'
import {
  EmptyState,
  FilterButton,
  SkeletonBlock,
  type StatTone
} from '@/components/common'
import { InputSearch, Select } from '@/components/form'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useTheme } from '@/theme'
import type { IInstallationSite, IModem } from '../types'
import { useServicesSites } from '../sites/services'
import { useServicesAllModems } from '../modems/services'
import { connectionLabel } from '../modems/components/status'
import { ModemBalloon } from './modem-balloon'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'
import 'leaflet/dist/leaflet.css'

const mapHeader = childHeader(commonHeaders.networkDevices.modems, {
  title: 'Modens no mapa',
  goBack: '/network-devices/modems'
})

const BRAZIL_CENTER: [number, number] = [-15.7801, -47.9292]

const CONNECTIONS = [
  'Online',
  'Agente parado',
  'Sem broker',
  'Offline',
  'Sem informação'
]

const MARKER_SIZE = 32

const ROUTER_SVG =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 15a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2z"/><path d="M17 17v.01"/><path d="M13 17v.01"/><path d="M15 13v-2"/><path d="M11.75 8.75a4 4 0 0 1 6.5 0"/><path d="M8.5 6.5a8 8 0 0 1 13 0"/></svg>'

/**
 * @param points posições que o mapa deve enquadrar
 */
const FitPoints: FC<{ points: [number, number][] }> = ({ points }) => {
  const map = useMap()

  useEffect(() => {
    if (!points.length) return

    map.fitBounds(latLngBounds(points), { padding: [40, 40], maxZoom: 15 })
  }, [map, points])

  return null
}

/**
 * @param focus posição escolhida na lista; muda a cada clique pelo `nonce`
 */
const FocusPoint: FC<{
  focus: { position: [number, number]; nonce: number } | null
}> = ({ focus }) => {
  const map = useMap()

  useEffect(() => {
    if (!focus) return

    map.setView(focus.position, 16)
  }, [map, focus])

  return null
}

const matchesModem = (modem: IModem, term: string) =>
  [modem.serialNumber, modem.description, modem.ssid, modem.line]
    .filter(Boolean)
    .some((field) => field!.toLowerCase().includes(term))

/**
 * @param color cor da conexão
 * @param offset posição do modem entre os do mesmo local, para não empilhar
 * @returns ícone do Leaflet com o desenho do modem
 */
const modemIcon = (color: string, offset: number) =>
  divIcon({
    className: '',
    html: `<div style="width:${MARKER_SIZE}px;height:${MARKER_SIZE}px;border-radius:50%;background:${color};border:2.5px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center">${ROUTER_SVG}</div>`,
    iconSize: [MARKER_SIZE, MARKER_SIZE],
    iconAnchor: [MARKER_SIZE / 2 - offset * (MARKER_SIZE - 4), MARKER_SIZE / 2]
  })

interface PlacedModem {
  modem: IModem
  position: [number, number]
  site?: IInstallationSite
  offset: number
  accuracyM?: number | null
}

const NetworkDevicesMap = () => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()
  const { theme } = useTheme()

  const { sites, isLoading: loadingSites } = useServicesSites()
  const { modems, loadingModems } = useServicesAllModems()

  const [search, setSearch] = useState('')
  const [connections, setConnections] = useState<string[]>([])
  const [operators, setOperators] = useState<string[]>([])
  const [siteId, setSiteId] = useState('')
  const [focus, setFocus] = useState<{
    position: [number, number]
    nonce: number
  } | null>(null)

  const term = search.trim().toLowerCase()

  const toneColor: Record<StatTone, string> = {
    default: theme.text.opacity ?? theme.text.primary,
    primary: theme.decoration.main,
    success: theme.text.success ?? theme.decoration.main,
    warning: theme.text.warning ?? theme.decoration.main,
    error: theme.text.error ?? theme.decoration.main
  }

  const colorOf = (modem: IModem) =>
    toneColor[connectionLabel(modem.presence).tone]

  const operatorOptions = useMemo(
    () =>
      [...new Set(modems.map((modem) => modem.operator).filter(Boolean))].sort() as string[],
    [modems]
  )

  const siteById = useMemo(
    () => new Map(sites.map((site) => [site.id, site])),
    [sites]
  )

  const filtered = useMemo(
    () =>
      modems.filter((modem) => {
        const site = modem.siteId ? siteById.get(modem.siteId) : undefined

        if (
          connections.length &&
          !connections.includes(connectionLabel(modem.presence).label)
        )
          return false

        if (operators.length && !operators.includes(modem.operator ?? ''))
          return false

        if (siteId && modem.siteId !== siteId) return false

        if (!term) return true

        return (
          matchesModem(modem, term) ||
          [site?.name, site?.address]
            .filter(Boolean)
            .some((field) => field!.toLowerCase().includes(term))
        )
      }),
    [modems, siteById, connections, operators, siteId, term]
  )

  const placed = useMemo(() => {
    const perSite = new Map<string, number>()
    const list: PlacedModem[] = []

    for (const modem of filtered) {
      const site = modem.siteId ? siteById.get(modem.siteId) : undefined

      if (site?.latitude && site?.longitude) {
        const offset = perSite.get(site.id) ?? 0
        perSite.set(site.id, offset + 1)

        list.push({
          modem,
          site,
          offset,
          position: [Number(site.latitude), Number(site.longitude)]
        })
      } else if (modem.location) {
        list.push({
          modem,
          offset: 0,
          position: [modem.location.latitude, modem.location.longitude],
          accuracyM: modem.location.accuracyM
        })
      }
    }

    return list
  }, [filtered, siteById])

  const byCell = placed.filter((item) => !item.site)

  const fitPoints = useMemo(
    () => placed.map(({ position }) => position),
    [placed]
  )

  const center = placed.length ? placed[0].position : BRAZIL_CENTER

  const withoutPoint = sites.filter(
    (site) => !site.latitude || !site.longitude
  ).length

  const modemsWithoutPoint = filtered.length - placed.length

  const countByConnection = (label: string) =>
    modems.filter((modem) => connectionLabel(modem.presence).label === label)
      .length

  const toggle = (list: string[], value: string) =>
    list.includes(value)
      ? list.filter((item) => item !== value)
      : [...list, value]

  const openPanel = (modem: IModem) =>
    navigate(`/network-devices/modems/${modem.id}`, {
      state: { from: origin }
    })

  if (loadingSites || loadingModems)
    return (
      <ContentWrapper contentHeader={mapHeader}>
        <PageContent>
          <SkeletonBlock className="h-[60vh] w-full rounded-xl" />
        </PageContent>
      </ContentWrapper>
    )

  return (
    <ContentWrapper contentHeader={mapHeader}>
      <PageContent>
        {placed.length === 0 ? (
          <EmptyState
            message={
              term
                ? 'Nenhum modem no mapa para essa busca. O aparelho pode existir sem local com coordenada e sem célula resolvida.'
                : 'Nenhum ponto para mostrar. Informe latitude e longitude no local, ou aguarde o modem reportar a célula no keepalive.'
            }
          />
        ) : null}

        <div className="flex flex-col">
          {withoutPoint > 0 && !term ? (
            <span className="text-sm" style={{ color: theme.text.opacity }}>
              {withoutPoint} local(is) sem coordenada não aparecem aqui.
            </span>
          ) : null}

          {byCell.length > 0 ? (
            <span className="text-sm" style={{ color: theme.text.opacity }}>
              {byCell.length} modem(s) aparecem pela célula, com o círculo de
              incerteza — posição aproximada, não é o endereço cadastrado.
            </span>
          ) : null}

          {modemsWithoutPoint > 0 && !term ? (
            <span className="text-sm" style={{ color: theme.text.opacity }}>
              {modemsWithoutPoint} modem(s) sem local cadastrado e sem célula
              resolvida não aparecem aqui.
            </span>
          ) : null}
        </div>

        <div
          className="flex h-[70vh] w-full flex-col overflow-hidden rounded-xl border md:flex-row"
          style={{ borderColor: theme.border.secondary }}
        >
          <aside
            className="flex max-h-[45%] w-full shrink-0 flex-col border-b md:max-h-none md:w-80 md:border-b-0 md:border-r"
            style={{
              backgroundColor: theme.background.secondary,
              borderColor: theme.border.secondary
            }}
          >
            <div
              className="flex flex-col gap-3 border-b px-4 py-3"
              style={{ borderColor: theme.border.secondary }}
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold">Filtros</span>
                <span
                  className="font-mono text-xs"
                  style={{ color: theme.text.opacity }}
                >
                  {filtered.length}/{modems.length}
                </span>
              </div>

              <InputSearch
                placeholder="Buscar por série, nome, SSID, linha ou local"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />

              <span
                className="text-xs uppercase"
                style={{ color: theme.text.opacity }}
              >
                Conexão
              </span>
              <div className="flex flex-wrap gap-1.5">
                {CONNECTIONS.map((label) => (
                  <FilterButton
                    key={label}
                    size="sm"
                    active={connections.includes(label)}
                    onClick={() => setConnections(toggle(connections, label))}
                  >
                    {`${label} (${countByConnection(label)})`}
                  </FilterButton>
                ))}
              </div>

              {operatorOptions.length ? (
                <>
                  <span
                    className="text-xs uppercase"
                    style={{ color: theme.text.opacity }}
                  >
                    Operadora
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {operatorOptions.map((operator) => (
                      <FilterButton
                        key={operator}
                        size="sm"
                        active={operators.includes(operator)}
                        onClick={() =>
                          setOperators(toggle(operators, operator))
                        }
                      >
                        {operator}
                      </FilterButton>
                    ))}
                  </div>
                </>
              ) : null}

              <Select
                label="Local"
                value={siteId}
                onChange={setSiteId}
                options={[
                  { value: '', label: 'Todos' },
                  ...sites.map((site) => ({ value: site.id, label: site.name }))
                ]}
                searchable
              />
            </div>

            <div className="flex-1 overflow-y-auto">
              {filtered.map((modem) => {
                const point = placed.find((item) => item.modem.id === modem.id)
                const site = modem.siteId
                  ? siteById.get(modem.siteId)
                  : undefined

                return (
                  <button
                    key={modem.id}
                    type="button"
                    className="flex w-full items-start gap-2.5 border-b px-4 py-2.5 text-left transition-colors hover:bg-amber-600/10"
                    style={{ borderColor: theme.border.secondary }}
                    onClick={() =>
                      point &&
                      setFocus({ position: point.position, nonce: Date.now() })
                    }
                  >
                    <span
                      className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: colorOf(modem) }}
                    />
                    <span className="flex min-w-0 flex-col">
                      <span className="font-mono text-sm font-semibold">
                        {modem.serialNumber || '-'}
                      </span>
                      <span
                        className="truncate text-xs"
                        style={{ color: theme.text.opacity }}
                      >
                        {modem.description || '-'}
                      </span>
                      <span
                        className="truncate text-xs"
                        style={{ color: theme.text.opacity }}
                      >
                        {site
                          ? site.name
                          : point
                            ? 'Posição pela célula'
                            : 'Sem posição no mapa'}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
          </aside>

          <div className="relative min-h-0 flex-1">
            <MapContainer
              center={center}
              zoom={placed.length === 1 ? 15 : 5}
              className="h-full w-full"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <FitPoints points={fitPoints} />
              <FocusPoint focus={focus} />

              {byCell.map(({ modem, position, accuracyM }) => (
                <Circle
                  key={`circle-${modem.id}`}
                  center={position}
                  radius={accuracyM ?? 500}
                  pathOptions={{
                    color: theme.text.opacity,
                    weight: 1,
                    dashArray: '4'
                  }}
                />
              ))}

              {placed.map(({ modem, position, site, offset, accuracyM }) => (
                <Marker
                  key={modem.id}
                  position={position}
                  icon={modemIcon(colorOf(modem), offset)}
                >
                  <Popup>
                    <ModemBalloon
                      modem={modem}
                      site={site}
                      accuracyM={accuracyM}
                      color={colorOf(modem)}
                      onOpen={() => openPanel(modem)}
                    />
                  </Popup>
                </Marker>
              ))}
            </MapContainer>

            <div
              className="absolute bottom-6 left-2.5 z-[400] flex flex-wrap gap-3 rounded-md px-2.5 py-1.5 text-xs shadow"
              style={{
                backgroundColor: theme.background.secondary,
                color: theme.text.primary
              }}
            >
              {[
                { label: 'Online', color: toneColor.success },
                { label: 'Agente parado / sem broker', color: toneColor.warning },
                { label: 'Offline', color: toneColor.error },
                { label: 'Sem informação', color: toneColor.default }
              ].map((item) => (
                <span key={item.label} className="flex items-center gap-1.5">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </PageContent>
    </ContentWrapper>
  )
}

export default NetworkDevicesMap
