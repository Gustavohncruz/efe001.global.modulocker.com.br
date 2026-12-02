import { useState } from 'react'
import { IconZoomScan } from '@tabler/icons-react'
import { Button } from '@/components/form'
import { IconButton, Spinner, Tooltip } from '@/components/common'
import { useTheme } from '@/theme'
import { DialogSetView } from './dialog-set-view'
import { useGetSetsService } from '../services'
import { BOX_SIZES, countSetBoxes } from '../transformers'
import type { IGetSet } from '../../types'

interface SetSelectorStepProps {
  onSubmit: (set: IGetSet) => void
  onBack: () => void
  loading?: boolean
  /** Conjunto pré-selecionado (edição). */
  selectedId?: string
  confirmLabel?: string
}

const SetCard = ({
  set,
  selected,
  onSelect,
  onView
}: {
  set: IGetSet
  selected: boolean
  onSelect: () => void
  onView: () => void
}) => {
  const { theme } = useTheme()
  const counts = countSetBoxes(set)
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelect()}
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
                onView()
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
        {BOX_SIZES.map((size) => (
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
}

/** Etapa 2 do wizard: seleção do conjunto (template) de modulocker. */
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
  const [viewSet, setViewSet] = useState<IGetSet | undefined>()

  const sets: IGetSet[] = setsData ?? []
  const selected = sets.find((set) => set.id === selectedId)

  return (
    <div className="flex flex-col gap-4">
      <Spinner active={loadingSets || Boolean(loading)} />

      {!loadingSets && sets.length === 0 && (
        <p className="text-sm" style={{ opacity: 0.7 }}>
          Nenhum conjunto disponível.
        </p>
      )}

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {sets.map((set) => (
          <SetCard
            key={set.id}
            set={set}
            selected={selectedId === set.id}
            onSelect={() => setSelectedId(set.id)}
            onView={() => setViewSet(set)}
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
