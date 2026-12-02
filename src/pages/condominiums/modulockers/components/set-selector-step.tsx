import { memo, useCallback, useMemo, useState } from 'react'
import { IconZoomScan } from '@tabler/icons-react'
import { Button, Input } from '@/components/form'
import { IconButton, Spinner, Tooltip } from '@/components/common'
import { useTheme } from '@/theme'
import { DialogSetView } from './dialog-set-view'
import { useGetSetsService } from '../services'
import {
  DISPLAY_BOX_SIZES,
  countSetBoxes,
  matchesBoxesCriteria,
  parseBoxesQuery
} from '../transformers'
import type { SetCounts } from '../transformers'
import type { ICondoSet } from '../../types'

interface SetSelectorStepProps {
  onSubmit: (set: ICondoSet) => void
  onBack: () => void
  loading?: boolean
  /** Conjunto pré-selecionado (edição). */
  selectedId?: string
  confirmLabel?: string
}

interface IndexedSet {
  set: ICondoSet
  counts: SetCounts
  code: string
}

const SetCard = memo(function SetCard({
  set,
  counts,
  selected,
  onSelect,
  onView
}: {
  set: ICondoSet
  counts: SetCounts
  selected: boolean
  onSelect: (set: ICondoSet) => void
  onView: (set: ICondoSet) => void
}) {
  const { theme } = useTheme()
  const select = () => onSelect(set)

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={select}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && select()}
      className="cursor-pointer rounded-md border border-solid p-4 transition-colors"
      style={{
        borderColor: selected ? '#FF6500' : theme.border.secondary,
        backgroundColor: selected ? '#FF650010' : 'transparent'
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold uppercase">{set.code}</span>
        <div className="flex items-center gap-2">
          <span className="text-xs" style={{ color: theme.text.opacity }}>
            Módulos: {counts.modulesCount} · Boxes: {counts.boxesCount}
          </span>
          <Tooltip text="Visualizar modulocker">
            <IconButton
              onClick={(event) => {
                event.stopPropagation()
                onView(set)
              }}
            >
              <IconZoomScan size={18} />
            </IconButton>
          </Tooltip>
        </div>
      </div>

      {set.description && (
        <p className="mt-1 text-sm" style={{ color: theme.text.opacity }}>
          {set.description}
        </p>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        {DISPLAY_BOX_SIZES.map((size) => (
          <span
            key={size}
            className="rounded-md border border-solid px-2 py-0.5 text-xs"
            style={{ borderColor: theme.border.secondary }}
          >
            {size}: {counts.bySize[size] ?? 0}
          </span>
        ))}
      </div>
    </div>
  )
})

interface SetFilters {
  code: string
  modules: string
  boxes: string
}

const EMPTY_FILTERS: SetFilters = { code: '', modules: '', boxes: '' }

/**
 * @param sets conjuntos já indexados com contagens e código normalizado
 * @param filters código (parcial), quantidade exata de módulos e filtro de boxes (total ou por tamanho); campo vazio não filtra
 * @returns os conjuntos que atendem a todos os filtros preenchidos
 */
const filterSets = (sets: IndexedSet[], filters: SetFilters): IndexedSet[] => {
  const code = filters.code.trim().toLowerCase()
  const modules = filters.modules === '' ? undefined : Number(filters.modules)
  const boxes = parseBoxesQuery(filters.boxes)

  return sets.filter(
    (item) =>
      (!code || item.code.includes(code)) &&
      (modules === undefined || item.counts.modulesCount === modules) &&
      matchesBoxesCriteria(item.counts, boxes)
  )
}

/** Etapa de seleção do conjunto (template) do modulocker. */
const SetSelectorStep = ({
  onSubmit,
  onBack,
  loading,
  selectedId: initialSelectedId,
  confirmLabel = 'Enviar'
}: SetSelectorStepProps) => {
  const { setsData, loadingSets } = useGetSetsService()
  const [selectedId, setSelectedId] = useState<string | undefined>(
    initialSelectedId
  )
  const [viewSet, setViewSet] = useState<ICondoSet | undefined>()
  const [filters, setFilters] = useState<SetFilters>(EMPTY_FILTERS)

  const sets: ICondoSet[] = setsData ?? []
  const selected = sets.find((set) => set.id === selectedId)
  const indexedSets = useMemo<IndexedSet[]>(
    () =>
      ((setsData ?? []) as ICondoSet[]).map((set) => ({
        set,
        counts: countSetBoxes(set),
        code: set.code.toLowerCase()
      })),
    [setsData]
  )
  const filteredSets = useMemo(
    () => filterSets(indexedSets, filters),
    [indexedSets, filters]
  )

  const updateFilter =
    (key: keyof SetFilters) => (event: React.ChangeEvent<HTMLInputElement>) =>
      setFilters((prev) => ({ ...prev, [key]: event.target.value }))
  const handleSelect = useCallback((set: ICondoSet) => setSelectedId(set.id), [])
  const handleView = useCallback((set: ICondoSet) => setViewSet(set), [])

  return (
    <div className="flex flex-col gap-4">
      <Spinner active={loadingSets || Boolean(loading)} />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="col-span-2 sm:col-span-1">
          <Input
            name="code"
            label="Código"
            placeholder="Buscar por código"
            value={filters.code}
            onChange={updateFilter('code')}
          />
        </div>
        <Input
          name="modules"
          label="Módulos"
          type="number"
          min={0}
          placeholder="Quantidade de módulos"
          value={filters.modules}
          onChange={updateFilter('modules')}
        />
        <Input
          name="boxes"
          label="Boxes"
          placeholder="Ex.: 12 ou M 2, G 3"
          value={filters.boxes}
          onChange={updateFilter('boxes')}
        />
      </div>

      {!loadingSets && sets.length === 0 && (
        <p className="text-sm" style={{ opacity: 0.7 }}>
          Nenhum conjunto disponível.
        </p>
      )}

      {!loadingSets && sets.length > 0 && filteredSets.length === 0 && (
        <p className="text-sm" style={{ opacity: 0.7 }}>
          Nenhum conjunto encontrado para o filtro informado.
        </p>
      )}

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {filteredSets.map(({ set, counts }) => (
          <SetCard
            key={set.id}
            set={set}
            counts={counts}
            selected={selectedId === set.id}
            onSelect={handleSelect}
            onView={handleView}
          />
        ))}
      </div>

      <div className="flex items-center justify-between gap-3 pt-2">
        <Button
          label="Voltar"
          variant="outline"
          type="button"
          onClick={onBack}
          disabled={loading}
        />
        <Button
          label={confirmLabel}
          type="button"
          onClick={() => selected && onSubmit(selected)}
          disabled={!selected || loading}
        />
      </div>

      <DialogSetView
        open={Boolean(viewSet)}
        onClose={() => setViewSet(undefined)}
        set={viewSet}
      />
    </div>
  )
}

export { SetSelectorStep }
