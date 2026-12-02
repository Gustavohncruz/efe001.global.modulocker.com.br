import { useRef, useState } from 'react'
import Axios from 'axios'
import type { IGeocodedPlace } from '@/types/geo'

const GEOCODER_URL = process.env.GEOCODER_URL

/**
 * Instância própria: o Nominatim é um serviço público, fora do gateway, e não
 * pode receber o `Authorization` que o interceptor da aplicação injeta.
 */
const geocoderClient = Axios.create({ baseURL: GEOCODER_URL, timeout: 15000 })

/** A política de uso do serviço público admite no máximo uma consulta por segundo. */
const MIN_INTERVAL_MS = 1000

interface NominatimPlace {
  lat: string
  lon: string
  display_name: string
}

/**
 * @returns `searchAddress`, que devolve o primeiro resultado do endereço ou
 * `null` quando nada é encontrado, e `searchingAddress`
 */
export const useSearchAddressService = () => {
  const [searchingAddress, setSearchingAddress] = useState(false)
  const lastCallRef = useRef(0)

  const searchAddress = async (
    address: string
  ): Promise<IGeocodedPlace | null> => {
    const wait = MIN_INTERVAL_MS - (Date.now() - lastCallRef.current)

    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait))

    lastCallRef.current = Date.now()
    setSearchingAddress(true)

    try {
      const { data } = await geocoderClient.get<NominatimPlace[]>('/search', {
        params: { q: address, format: 'jsonv2', limit: 1, countrycodes: 'br' }
      })

      const [place] = data ?? []

      if (!place) return null

      return {
        latitude: Number(place.lat),
        longitude: Number(place.lon),
        label: place.display_name
      }
    } finally {
      setSearchingAddress(false)
    }
  }

  return { searchAddress, searchingAddress }
}
