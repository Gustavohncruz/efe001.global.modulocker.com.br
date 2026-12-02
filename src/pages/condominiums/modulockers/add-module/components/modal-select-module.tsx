import { useMemo, useState, type FC } from 'react'
import {
  BuilderLocker,
  EmptyState,
  ModalContainer,
  SkeletonCard,
  boxesSize
} from '@/components/common'
import { useTheme } from '@/theme'
import { DISPLAY_BOX_SIZES } from '../../transformers'
import type { IModulesResponse } from '@/pages/template/types'
import { useServicesGetSystemModules } from '../services'

interface ModalSelectModuleProps {
  open: boolean
  loading?: boolean
  onClose: () => void
  onConfirm: (moduleTemplateId: string) => void
}

const HMI_TAG = 255

const ModuleCard = ({
  module,
  selected,
  onSelect
}: {
  module: IModulesResponse
  selected: boolean
  onSelect: () => void
}) => {
  const { theme } = useTheme()

  const counts = useMemo(
    () =>
      DISPLAY_BOX_SIZES.reduce(
        (acc, size) => ({
          ...acc,
          [size]: (module.boxes ?? []).filter((box) => box.size === size).length
        }),
        {} as Record<string, number>
      ),
    [module.boxes]
  )

  const hasControl = (module.boxes ?? []).some((box) => box.tag === HMI_TAG)

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelect()}
      className="flex cursor-pointer gap-4 rounded-md border border-solid p-4 transition-colors"
      style={{
        borderColor: selected ? '#FF6500' : theme.border.secondary,
        backgroundColor: selected ? '#FF650010' : 'transparent'
      }}
    >
      <div className="flex shrink-0 items-center justify-center">
        <BuilderLocker data={boxesSize(module.boxes)} size="sm" />
      </div>

      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex items-center gap-2">
          <span className="font-semibold uppercase">{module.code}</span>
          {hasControl && (
            <span className="text-xs" style={{ color: theme.text.opacity }}>
              com controladora
            </span>
          )}
        </div>

        {module.description && (
          <p className="text-sm" style={{ color: theme.text.opacity }}>
            {module.description}
          </p>
        )}

        <div className="mt-2 flex flex-wrap gap-2">
          {DISPLAY_BOX_SIZES.map((size) => (
            <span
              key={size}
              className="rounded-md border border-solid px-2 py-0.5 text-xs"
              style={{ borderColor: theme.border.secondary }}
            >
              {size}: {counts[size] ?? 0}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

const ModalSelectModule: FC<ModalSelectModuleProps> = ({
  open,
  loading,
  onClose,
  onConfirm
}) => {
  const { modulesData, loadingModules } = useServicesGetSystemModules()
  const [selectedId, setSelectedId] = useState<string>()

  const handleClose = () => {
    setSelectedId(undefined)
    onClose()
  }

  const handleConfirm = () => {
    if (!selectedId) return
    setSelectedId(undefined)
    onConfirm(selectedId)
  }

  return (
    <ModalContainer
      title="Selecionar módulo do sistema"
      open={open}
      size="full"
      loading={loading}
      onClose={handleClose}
      confirmText="Adicionar"
      confirmDisabled={!selectedId}
      onConfirm={handleConfirm}
    >
      <div className="max-h-[70vh] overflow-y-auto pr-1">
        {loadingModules && <SkeletonCard mode="list" lineCount={4} />}

        {!loadingModules && modulesData.length === 0 && (
          <EmptyState message="Nenhum módulo cadastrado no sistema." />
        )}

        <div className="grid grid-cols-1 gap-3 xl:grid-cols-2 2xl:grid-cols-3">
          {modulesData.map((module) => (
            <ModuleCard
              key={module.id}
              module={module}
              selected={selectedId === module.id}
              onSelect={() => setSelectedId(module.id)}
            />
          ))}
        </div>
      </div>
    </ModalContainer>
  )
}

export { ModalSelectModule }
