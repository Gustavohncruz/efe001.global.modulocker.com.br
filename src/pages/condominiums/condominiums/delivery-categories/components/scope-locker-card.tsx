import { useState, type FC } from 'react'
import { IconCube, IconX } from '@tabler/icons-react'
import { BuilderLocker, Chip, EntityCard, IconButton, StatusBadge } from '@/components/common'
import type { BuilderBox } from '@/components/common/module-builder/transformers'
import { Input, Select } from '@/components/form'
import { useTheme, withAlpha } from '@/theme'
import type { IDeliveryCategory } from '../../../types'
import { categoryColor } from '../model/category-model'

export const SCOPE_DRAG_TYPE = 'application/x-delivery-category'

export interface ScopeLocker {
  serialNumber: string
  description: string | null
  state: 'active' | 'inactive'
  sets: { data: BuilderBox[]; startKey: number }[]
}

interface ScopeLockerCardProps {
  locker: ScopeLocker
  assigned: IDeliveryCategory[]
  available: IDeliveryCategory[]
  installationPoint: string
  operational: boolean
  pendingLabel: string
  readOnly: boolean
  onToggle: (categoryId: string) => void
  onInstallationChange: (point: string) => void
}

const ScopeLockerCard: FC<ScopeLockerCardProps> = ({
  locker,
  assigned,
  available,
  installationPoint,
  operational,
  pendingLabel,
  readOnly,
  onToggle,
  onInstallationChange
}) => {
  const { theme } = useTheme()
  const [over, setOver] = useState(false)

  return (
    <div
      className="h-full rounded-xl"
      style={{ boxShadow: over ? `0 0 0 2px ${theme.decoration.main}` : undefined }}
      onDragOver={(event) => {
        if (readOnly || !event.dataTransfer.types.includes(SCOPE_DRAG_TYPE)) return
        event.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        event.preventDefault()
        setOver(false)
        const id = event.dataTransfer.getData(SCOPE_DRAG_TYPE)
        if (id && !assigned.some((category) => category.id === id)) onToggle(id)
      }}
    >
      <EntityCard
        className="h-full"
        title={locker.serialNumber}
        icon={<IconCube size={22} />}
        subtitle={locker.description || '-'}
        media={
          locker.sets.length > 0 ? (
            <div className="flex gap-1 p-3">
              {locker.sets.map((set, index) => (
                <BuilderLocker key={index} data={set.data} startKey={set.startKey} size="sm" inertEmptyCells />
              ))}
            </div>
          ) : undefined
        }
        footer={
          <div className="flex justify-end">
            <StatusBadge tone={operational ? 'success' : 'warning'} dot>
              {operational ? 'Em operação' : pendingLabel}
            </StatusBadge>
          </div>
        }
      >
        <div className="flex flex-wrap gap-1.5">
          {assigned.map((category) => (
            <span
              key={category.id}
              className="inline-flex items-center gap-1 rounded-full"
              style={{ backgroundColor: withAlpha(categoryColor(category.code, theme), 0.14) }}
            >
              <Chip>{`C${category.code} · ${category.name}`}</Chip>
              {!readOnly && (
                <IconButton aria-label={`Tirar C${category.code} de ${locker.serialNumber}`} onClick={() => onToggle(category.id)}>
                  <IconX size={14} color={theme.text.opacity} />
                </IconButton>
              )}
            </span>
          ))}
          {!assigned.length && (
            <span className="text-xs italic" style={{ color: theme.text.opacity }}>
              Arraste categorias para cá
            </span>
          )}
        </div>
        <Input
          name={`installation-${locker.serialNumber}`}
          label="Ponto de instalação"
          placeholder="Ex.: HALL TORRE A"
          value={installationPoint}
          disabled={readOnly}
          onChange={(event) => onInstallationChange(event.target.value)}
        />
        {!readOnly && available.length > 0 && (
          <Select
            label="Adicionar categoria"
            placeholder="Escolha…"
            value=""
            options={available.map((category) => ({ value: category.id, label: `C${category.code} · ${category.name}` }))}
            onChange={(id) => id && onToggle(id)}
          />
        )}
      </EntityCard>
    </div>
  )
}

export { ScopeLockerCard }
