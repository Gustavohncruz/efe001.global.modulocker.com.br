/** Ponto devolvido pela busca de endereço. */
export interface IGeocodedPlace {
  latitude: number
  longitude: number
  label: string
}

/** Ponto do roteiro: um condomínio escolhido ou um ponto livre marcado no mapa. */
export interface IRoutePoint {
  id: string
  label: string
  latitude: number
  longitude: number
}

/** Rota calculada: traçado em `[latitude, longitude]`, distância em metros e duração em segundos. */
export interface IRouteResult {
  line: [number, number][]
  distance: number
  duration: number
}
