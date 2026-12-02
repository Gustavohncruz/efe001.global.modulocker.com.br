import { useEffect, useMemo, type FC } from 'react'
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import { DivIcon } from 'leaflet'
import { renderToStaticMarkup } from 'react-dom/server'
import { IconMapPinFilled } from '@tabler/icons-react'
import { BRAZIL_CENTER, MAP_TILE_ATTRIBUTION, MAP_TILE_URL } from '@/constants'
import { useTheme } from '@/theme'
import 'leaflet/dist/leaflet.css'

interface LocationPickerProps {
  latitude?: number
  longitude?: number
  onChange: (latitude: number, longitude: number) => void
  /** Enquadramento inicial quando ainda não há coordenada. */
  fallbackCenter?: [number, number]
  className?: string
}

const pinIcon = (color: string) =>
  new DivIcon({
    html: renderToStaticMarkup(<IconMapPinFilled size={34} color={color} />),
    className: '',
    iconSize: [34, 34],
    iconAnchor: [17, 32]
  })

const MapClick: FC<{ onChange: LocationPickerProps['onChange'] }> = ({
  onChange
}) => {
  useMapEvents({
    click: (event) => onChange(event.latlng.lat, event.latlng.lng)
  })

  return null
}

const MapCenter: FC<{ position: [number, number] }> = ({ position }) => {
  const map = useMap()

  useEffect(() => {
    if (!map.getBounds().contains(position)) map.setView(position, map.getZoom())
  }, [map, position])

  return null
}

/**
 * @param latitude coordenada atual; sem ela o mapa abre no `fallbackCenter`
 * @param onChange chamado ao arrastar o pino ou clicar no mapa
 */
const LocationPicker: FC<LocationPickerProps> = ({
  latitude,
  longitude,
  onChange,
  fallbackCenter,
  className = 'h-72 w-full'
}) => {
  const { theme } = useTheme()

  const hasPoint = latitude !== undefined && longitude !== undefined

  const position = useMemo<[number, number]>(
    () =>
      hasPoint
        ? [latitude as number, longitude as number]
        : (fallbackCenter ?? BRAZIL_CENTER),
    [hasPoint, latitude, longitude, fallbackCenter]
  )

  const icon = useMemo(() => pinIcon(theme.decoration.main), [theme])

  const zoom = hasPoint ? 16 : 4

  return (
    <div className={`overflow-hidden rounded-xl ${className}`}>
      <MapContainer center={position} zoom={zoom} className="h-full w-full">
        <TileLayer attribution={MAP_TILE_ATTRIBUTION} url={MAP_TILE_URL} />

        <MapClick onChange={onChange} />
        <MapCenter position={position} />

        {hasPoint && (
          <Marker
            position={position}
            icon={icon}
            draggable
            eventHandlers={{
              dragend: (event) => {
                const { lat, lng } = event.target.getLatLng()
                onChange(lat, lng)
              }
            }}
          />
        )}
      </MapContainer>
    </div>
  )
}

export { LocationPicker }
