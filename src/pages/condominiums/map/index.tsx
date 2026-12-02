import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { IconBuildingCommunity, IconRoute } from '@tabler/icons-react'
import {
  MultiSelectSheet,
  RefreshButton,
  SkeletonBlock,
  EmptyState,
  Segmented
} from '@/components/common'
import { Button } from '@/components/form'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useTheme } from '@/theme'
import type { IRoutePoint, IRouteResult } from '@/types/geo'
import { useRouteService } from '@/services/routing'
import { useServicesCondoLocations } from './services'
import { CondoMap, RoutePanel } from './components'

const LIST_PATH = '/condominiums/condominiums'

const mapHeader = childHeader(commonHeaders.condominiums.condominiums, {
  title: 'Mapa dos condomínios',
  goBack: LIST_PATH,
  crumb: 'Condomínio'
})

type MapMode = 'map' | 'route'

const CondominiumsMap = () => {
  const { theme } = useTheme()

  const {
    condoLocations,
    getCondoLocations,
    loadingCondoLocations,
    refreshingCondoLocations
  } = useServicesCondoLocations()

  const { traceRoute, optimizeRoute, tracingRoute } = useRouteService()

  const [mode, setMode] = useState<MapMode>('map')
  const [selectionOpen, setSelectionOpen] = useState(false)
  const [selected, setSelected] = useState<string[]>([])
  const [points, setPoints] = useState<IRoutePoint[]>([])
  const [route, setRoute] = useState<IRouteResult | null>(null)

  const options = useMemo(
    () =>
      condoLocations.map((condo) => ({
        value: condo.id,
        label: `${condo.name} — ${[condo.cidade, condo.uf]
          .filter(Boolean)
          .join(' - ')}`
      })),
    [condoLocations]
  )

  const visibleCondos = useMemo(
    () =>
      selected.length
        ? condoLocations.filter((condo) => selected.includes(condo.id))
        : condoLocations,
    [condoLocations, selected]
  )

  const selectedCondos = useMemo(
    () => condoLocations.filter((condo) => selected.includes(condo.id)),
    [condoLocations, selected]
  )

  const handleAddPoint = (point: IRoutePoint) => {
    setPoints((prev) => [...prev, point])
    setRoute(null)
  }

  const handleMapClick = (latitude: number, longitude: number) => {
    if (mode !== 'route') return

    handleAddPoint({
      id: `point:${latitude},${longitude}`,
      label: `Ponto livre (${latitude.toFixed(5)}, ${longitude.toFixed(5)})`,
      latitude,
      longitude
    })
  }

  const handleMovePoint = (index: number, direction: -1 | 1) => {
    setPoints((prev) => {
      const next = [...prev]
      const target = index + direction

      ;[next[index], next[target]] = [next[target], next[index]]

      return next
    })
    setRoute(null)
  }

  const handleRemovePoint = (index: number) => {
    setPoints((prev) => prev.filter((_, position) => position !== index))
    setRoute(null)
  }

  const handleClearRoute = () => {
    setPoints([])
    setRoute(null)
  }

  const handleTrace = async () => {
    const result = await traceRoute(points).catch(() => null)

    if (!result) {
      toast.error('Não foi possível traçar a rota. Tente novamente.')
      return
    }

    setRoute(result)
  }

  const handleOptimize = async () => {
    const result = await optimizeRoute(points).catch(() => null)

    if (!result) {
      toast.error('Não foi possível otimizar o roteiro. Tente novamente.')
      return
    }

    setPoints(result.points)
    setRoute(result.route)
  }

  return (
    <ContentWrapper contentHeader={mapHeader}>
      <PageContent>
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <Segmented<MapMode>
            value={mode}
            options={[
              {
                value: 'map',
                label: 'Mapa',
                icon: <IconBuildingCommunity size={16} />
              },
              { value: 'route', label: 'Rotas', icon: <IconRoute size={16} /> }
            ]}
            onChange={setMode}
          />

          <div className="flex items-center gap-2">
            <Button
              label={
                selected.length
                  ? `${selected.length} condomínio(s)`
                  : 'Selecionar condomínios'
              }
              variant="outline"
              type="button"
              onClick={() => setSelectionOpen(true)}
              disabled={!condoLocations.length}
            />

            <RefreshButton
              onClick={() => getCondoLocations()}
              loading={loadingCondoLocations || refreshingCondoLocations}
            />
          </div>
        </div>

        {loadingCondoLocations ? (
          <SkeletonBlock className="h-[70vh] w-full rounded-xl" />
        ) : condoLocations.length === 0 ? (
          <EmptyState message="Nenhum condomínio com localização cadastrada. Use “Editar local” no condomínio para marcar o ponto no mapa." />
        ) : (
          <div className="flex flex-col gap-6 lg:flex-row">
            <div className="flex-1">
              <CondoMap
                condos={visibleCondos}
                routePoints={points}
                routeLine={route?.line ?? []}
                onMapClick={handleMapClick}
              />

              {mode === 'route' && (
                <span
                  className="mt-2 block text-sm"
                  style={{ color: theme.text.opacity }}
                >
                  Clique no mapa para acrescentar um ponto livre ao roteiro.
                </span>
              )}
            </div>

            {mode === 'route' && (
              <div className="w-full lg:w-96">
                <RoutePanel
                  condos={selectedCondos}
                  points={points}
                  route={route}
                  tracing={tracingRoute}
                  onAdd={handleAddPoint}
                  onMove={handleMovePoint}
                  onRemove={handleRemovePoint}
                  onTrace={handleTrace}
                  onOptimize={handleOptimize}
                  onClear={handleClearRoute}
                />
              </div>
            )}
          </div>
        )}

        <MultiSelectSheet
          open={selectionOpen}
          title="Selecionar condomínios"
          options={options}
          selected={selected}
          searchPlaceholder="Buscar por nome ou cidade"
          emptyText="Nenhum condomínio encontrado"
          onClose={() => setSelectionOpen(false)}
          onConfirm={(values) => {
            setSelected(values)
            setSelectionOpen(false)
          }}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export default CondominiumsMap
