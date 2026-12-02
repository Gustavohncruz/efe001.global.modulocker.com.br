import { useState } from 'react'
import Axios from 'axios'
import type { IRoutePoint, IRouteResult } from '@/types/geo'

const ROUTING_URL = process.env.ROUTING_URL

/**
 * Instância própria: o roteirizador é um serviço público, fora do gateway, e
 * não pode receber o `Authorization` que o interceptor da aplicação injeta.
 */
const routingClient = Axios.create({ baseURL: ROUTING_URL, timeout: 30000 })

interface OsrmGeometry {
  coordinates: [number, number][]
}

interface OsrmRoute {
  geometry: OsrmGeometry
  distance: number
  duration: number
}

interface OsrmRouteResponse {
  code: string
  routes: OsrmRoute[]
}

interface OsrmTripResponse extends OsrmRouteResponse {
  trips: OsrmRoute[]
  waypoints: { waypoint_index: number }[]
}

/** O OSRM recebe e devolve `longitude,latitude` — o Leaflet trabalha ao contrário. */
const toCoordinates = (points: IRoutePoint[]) =>
  points.map((point) => `${point.longitude},${point.latitude}`).join(';')

const toResult = (route: OsrmRoute): IRouteResult => ({
  line: route.geometry.coordinates.map(([lon, lat]) => [lat, lon]),
  distance: route.distance,
  duration: route.duration
})

/**
 * @returns `traceRoute`, que devolve o traçado na ordem recebida, e
 * `optimizeRoute`, que devolve o traçado com as paradas do meio reordenadas
 * (partida e chegada ficam onde estão)
 */
export const useRouteService = () => {
  const [tracingRoute, setTracingRoute] = useState(false)

  const traceRoute = async (
    points: IRoutePoint[]
  ): Promise<IRouteResult | null> => {
    setTracingRoute(true)

    try {
      const { data } = await routingClient.get<OsrmRouteResponse>(
        `/route/v1/driving/${toCoordinates(points)}`,
        { params: { overview: 'full', geometries: 'geojson' } }
      )

      const [route] = data?.routes ?? []

      return route ? toResult(route) : null
    } finally {
      setTracingRoute(false)
    }
  }

  const optimizeRoute = async (
    points: IRoutePoint[]
  ): Promise<{ route: IRouteResult; points: IRoutePoint[] } | null> => {
    setTracingRoute(true)

    try {
      const { data } = await routingClient.get<OsrmTripResponse>(
        `/trip/v1/driving/${toCoordinates(points)}`,
        {
          params: {
            overview: 'full',
            geometries: 'geojson',
            source: 'first',
            destination: 'last',
            roundtrip: false
          }
        }
      )

      const [trip] = data?.trips ?? []

      if (!trip) return null

      const ordered = [...points].sort(
        (first, second) =>
          data.waypoints[points.indexOf(first)].waypoint_index -
          data.waypoints[points.indexOf(second)].waypoint_index
      )

      return { route: toResult(trip), points: ordered }
    } finally {
      setTracingRoute(false)
    }
  }

  return { traceRoute, optimizeRoute, tracingRoute }
}
