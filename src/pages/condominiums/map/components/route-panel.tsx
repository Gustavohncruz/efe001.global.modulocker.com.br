import type { FC } from 'react'
import {
  IconArrowDown,
  IconArrowUp,
  IconBrandGoogleMaps,
  IconDownload,
  IconPlus,
  IconRoute,
  IconTrash,
  IconWand
} from '@tabler/icons-react'
import { Button } from '@/components/form'
import { EmptyState, IconButton, Tooltip } from '@/components/common'
import { useTheme } from '@/theme'
import type { IRoutePoint, IRouteResult } from '@/types/geo'
import type { ICondoLocation } from '../../types'

interface RoutePanelProps {
  condos: ICondoLocation[]
  points: IRoutePoint[]
  route: IRouteResult | null
  tracing: boolean
  onAdd: (point: IRoutePoint) => void
  onMove: (index: number, direction: -1 | 1) => void
  onRemove: (index: number) => void
  onTrace: () => void
  onOptimize: () => void
  onClear: () => void
}

const ROLE_LABELS = ['Partida', 'Chegada']

const roleOf = (index: number, total: number) => {
  if (index === 0) return ROLE_LABELS[0]
  if (index === total - 1) return ROLE_LABELS[1]
  return `Parada ${index}`
}

const formatDistance = (meters: number) =>
  `${(meters / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} km`

const formatDuration = (seconds: number) => {
  const total = Math.round(seconds / 60)
  const hours = Math.floor(total / 60)
  const minutes = total % 60

  return hours ? `${hours}h ${minutes}min` : `${minutes}min`
}

const googleMapsUrl = (points: IRoutePoint[]) => {
  const [origin, ...rest] = points
  const destination = rest.pop()
  const waypoints = rest
    .map((point) => `${point.latitude},${point.longitude}`)
    .join('|')

  const params = new URLSearchParams({
    api: '1',
    origin: `${origin.latitude},${origin.longitude}`,
    destination: `${destination?.latitude},${destination?.longitude}`
  })

  if (waypoints) params.set('waypoints', waypoints)

  return `https://www.google.com/maps/dir/?${params.toString()}`
}

const downloadGeoJson = (points: IRoutePoint[], route: IRouteResult) => {
  const geoJson = {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        properties: {
          distance: route.distance,
          duration: route.duration
        },
        geometry: {
          type: 'LineString',
          coordinates: route.line.map(([lat, lon]) => [lon, lat])
        }
      },
      ...points.map((point, index) => ({
        type: 'Feature',
        properties: { name: point.label, order: index },
        geometry: {
          type: 'Point',
          coordinates: [point.longitude, point.latitude]
        }
      }))
    ]
  }

  const url = URL.createObjectURL(
    new Blob([JSON.stringify(geoJson, null, 2)], {
      type: 'application/geo+json'
    })
  )

  const link = document.createElement('a')
  link.href = url
  link.download = 'rota-condominios.geojson'
  link.click()
  URL.revokeObjectURL(url)
}

/**
 * @param condos condomínios selecionados, candidatos a entrar no roteiro
 * @param points roteiro na ordem atual: o primeiro é a partida, o último é a chegada
 */
const RoutePanel: FC<RoutePanelProps> = ({
  condos,
  points,
  route,
  tracing,
  onAdd,
  onMove,
  onRemove,
  onTrace,
  onOptimize,
  onClear
}) => {
  const { theme } = useTheme()

  const available = condos.filter(
    (condo) => !points.some((point) => point.id === condo.id)
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h3
          className="text-lg font-semibold"
          style={{ color: theme.text.primary }}
        >
          Roteiro
        </h3>

        {points.length === 0 ? (
          <EmptyState message="Adicione os condomínios ao roteiro, ou clique no mapa para marcar um ponto livre." />
        ) : (
          <ul className="flex flex-col gap-2">
            {points.map((point, index) => (
              <li
                key={point.id}
                className="flex items-center justify-between gap-2 rounded-xl border p-3"
                style={{
                  backgroundColor: theme.background.primary,
                  borderColor: theme.border.secondary
                }}
              >
                <div className="flex flex-col">
                  <span
                    className="text-xs"
                    style={{ color: theme.text.opacity }}
                  >
                    {roleOf(index, points.length)}
                  </span>
                  <span
                    className="text-sm"
                    style={{ color: theme.text.primary }}
                  >
                    {point.label}
                  </span>
                </div>

                <div className="flex items-center">
                  <Tooltip text="Subir">
                    <IconButton
                      disabled={index === 0}
                      onClick={() => onMove(index, -1)}
                    >
                      <IconArrowUp size={16} color={theme.text.secondary} />
                    </IconButton>
                  </Tooltip>

                  <Tooltip text="Descer">
                    <IconButton
                      disabled={index === points.length - 1}
                      onClick={() => onMove(index, 1)}
                    >
                      <IconArrowDown size={16} color={theme.text.secondary} />
                    </IconButton>
                  </Tooltip>

                  <Tooltip text="Remover">
                    <IconButton onClick={() => onRemove(index)}>
                      <IconTrash size={16} color={theme.text.secondary} />
                    </IconButton>
                  </Tooltip>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="flex flex-wrap gap-3">
          <Button
            label="Traçar rota"
            variant="primary"
            type="button"
            onClick={onTrace}
            disabled={points.length < 2 || tracing}
            icon={<IconRoute size={16} />}
          />

          <Button
            label="Otimizar paradas"
            variant="outline"
            type="button"
            onClick={onOptimize}
            disabled={points.length < 3 || tracing}
            icon={<IconWand size={16} />}
          />

          <Button
            label="Limpar"
            variant="outline"
            type="button"
            onClick={onClear}
            disabled={!points.length || tracing}
            icon={<IconTrash size={16} />}
          />
        </div>
      </div>

      {route && (
        <div className="flex flex-col gap-3">
          <h3
            className="text-lg font-semibold"
            style={{ color: theme.text.primary }}
          >
            Resumo
          </h3>

          <div
            className="flex flex-col gap-1 rounded-xl border p-3"
            style={{
              backgroundColor: theme.background.primary,
              borderColor: theme.border.secondary
            }}
          >
            <span className="text-sm" style={{ color: theme.text.primary }}>
              {formatDistance(route.distance)} — {formatDuration(route.duration)}
            </span>
            <span className="text-xs" style={{ color: theme.text.opacity }}>
              Tempo de percurso estimado pelo roteirizador, sem paradas.
            </span>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button
              label="Abrir no Google Maps"
              variant="outline"
              type="button"
              onClick={() => window.open(googleMapsUrl(points), '_blank')}
              icon={<IconBrandGoogleMaps size={16} />}
            />

            <Button
              label="Exportar GeoJSON"
              variant="outline"
              type="button"
              onClick={() => downloadGeoJson(points, route)}
              icon={<IconDownload size={16} />}
            />
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3">
        <h3
          className="text-lg font-semibold"
          style={{ color: theme.text.primary }}
        >
          Condomínios selecionados
        </h3>

        {available.length === 0 ? (
          <span className="text-sm" style={{ color: theme.text.opacity }}>
            {condos.length
              ? 'Todos os selecionados já estão no roteiro.'
              : 'Nenhum condomínio selecionado.'}
          </span>
        ) : (
          <ul className="flex flex-col gap-2">
            {available.map((condo) => (
              <li
                key={condo.id}
                className="flex items-center justify-between gap-2 rounded-xl border p-3"
                style={{
                  backgroundColor: theme.background.primary,
                  borderColor: theme.border.secondary
                }}
              >
                <div className="flex flex-col">
                  <span
                    className="text-sm"
                    style={{ color: theme.text.primary }}
                  >
                    {condo.name}
                  </span>
                  <span
                    className="text-xs"
                    style={{ color: theme.text.opacity }}
                  >
                    {[condo.cidade, condo.uf].filter(Boolean).join(' - ')}
                  </span>
                </div>

                <Tooltip text="Adicionar ao roteiro">
                  <IconButton
                    onClick={() =>
                      onAdd({
                        id: condo.id,
                        label: condo.name,
                        latitude: condo.latitude,
                        longitude: condo.longitude
                      })
                    }
                  >
                    <IconPlus size={16} color={theme.decoration.main} />
                  </IconButton>
                </Tooltip>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export { RoutePanel }
