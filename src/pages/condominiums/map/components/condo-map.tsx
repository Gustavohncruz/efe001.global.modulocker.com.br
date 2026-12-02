import { useEffect, useMemo, type FC, type JSX } from 'react'
import {
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
  useMapEvents
} from 'react-leaflet'
import { DivIcon, latLngBounds } from 'leaflet'
import { renderToStaticMarkup } from 'react-dom/server'
import { IconBuildingCommunity, IconFlag, IconMapPinFilled } from '@tabler/icons-react'
import { BRAZIL_CENTER, MAP_TILE_ATTRIBUTION, MAP_TILE_URL } from '@/constants'
import { useTheme } from '@/theme'
import type { IRoutePoint } from '@/types/geo'
import type { ICondoLocation } from '../../types'
import 'leaflet/dist/leaflet.css'

interface CondoMapProps {
  condos: ICondoLocation[]
  routePoints: IRoutePoint[]
  routeLine: [number, number][]
  /** Ativo no modo rota: clique no mapa vira ponto livre do roteiro. */
  onMapClick?: (latitude: number, longitude: number) => void
}

const markerIcon = (icon: JSX.Element, size: number) =>
  new DivIcon({
    html: renderToStaticMarkup(icon),
    className: '',
    iconSize: [size, size],
    iconAnchor: [size / 2, size]
  })

const MapClick: FC<{ onMapClick: CondoMapProps['onMapClick'] }> = ({
  onMapClick
}) => {
  useMapEvents({
    click: (event) => onMapClick?.(event.latlng.lat, event.latlng.lng)
  })

  return null
}

const FitPoints: FC<{ points: [number, number][] }> = ({ points }) => {
  const map = useMap()

  useEffect(() => {
    if (!points.length) return

    map.fitBounds(latLngBounds(points), { padding: [40, 40], maxZoom: 15 })
  }, [map, points])

  return null
}

/**
 * @param condos condomínios a plotar; só chegam aqui os que têm coordenada
 * @param routeLine traçado devolvido pelo roteirizador, vazio enquanto não há rota
 */
const CondoMap: FC<CondoMapProps> = ({
  condos,
  routePoints,
  routeLine,
  onMapClick
}) => {
  const { theme } = useTheme()

  const condoIcon = useMemo(
    () =>
      markerIcon(
        <IconBuildingCommunity size={30} color={theme.decoration.main} />,
        30
      ),
    [theme]
  )

  const stopIcon = useMemo(
    () => markerIcon(<IconMapPinFilled size={26} color={theme.text.primary} />, 26),
    [theme]
  )

  const endIcon = useMemo(
    () => markerIcon(<IconFlag size={26} color={theme.text.primary} />, 26),
    [theme]
  )

  const bounds = useMemo<[number, number][]>(
    () =>
      routeLine.length
        ? routeLine
        : condos.map((condo) => [condo.latitude, condo.longitude]),
    [condos, routeLine]
  )

  const freePoints = useMemo(
    () => routePoints.filter((point) => point.id.startsWith('point:')),
    [routePoints]
  )

  return (
    <div className="h-[70vh] w-full overflow-hidden rounded-xl">
      <MapContainer center={BRAZIL_CENTER} zoom={4} className="h-full w-full">
        <TileLayer attribution={MAP_TILE_ATTRIBUTION} url={MAP_TILE_URL} />

        <MapClick onMapClick={onMapClick} />
        <FitPoints points={bounds} />

        {condos.map((condo) => (
          <Marker
            key={condo.id}
            position={[condo.latitude, condo.longitude]}
            icon={condoIcon}
          >
            <Popup>
              <div className="flex flex-col">
                <span className="font-semibold">{condo.name}</span>
                <span className="text-xs">{condo.publicCode}</span>
                <span className="text-xs">
                  {[condo.cidade, condo.uf].filter(Boolean).join(' - ')}
                </span>
              </div>
            </Popup>
          </Marker>
        ))}

        {freePoints.map((point, index) => (
          <Marker
            key={point.id}
            position={[point.latitude, point.longitude]}
            icon={index === freePoints.length - 1 ? endIcon : stopIcon}
          >
            <Popup>{point.label}</Popup>
          </Marker>
        ))}

        {routeLine.length > 0 && (
          <Polyline positions={routeLine} color={theme.decoration.main} weight={5} />
        )}
      </MapContainer>
    </div>
  )
}

export { CondoMap }
