import { useMemo, useState } from 'react'
import { IconTemperature } from '@tabler/icons-react'
import {
  BuilderLocker,
  BulletPointer,
  getSortedModuleBoxes,
  ModalContainer
} from '@/components/common'
import { Input } from '@/components/form'
import { matchesBoxesCount, parseBoxesQuery } from '@/helpers/boxes-query'
import { useServicesGetModules } from '../services'
import { useTheme } from '@/theme'
import type { Box, IModulesResponse } from '../../types'

interface ModalSetAddProps {
  open: boolean
  onClose: () => void
  modulocker?: string
  setModulocker?: (modulocker: string) => void
  onAdd?: (module: { id: string; boxes: Box[] }) => void
}

const getModuleCounts = (mod: IModulesResponse) => ({
  hasControl: mod.boxes.some((b) => b.tag === 255),
  P: mod.boxes.filter((b) => b.size === 'P' && !b.isThermal).length,
  M: mod.boxes.filter((b) => b.size === 'M' && !b.isThermal).length,
  G: mod.boxes.filter((b) => b.size === 'G' && !b.isThermal).length,
  GG: mod.boxes.filter((b) => b.size === 'GG' && !b.isThermal).length,
  XG: mod.boxes.filter((b) => b.size === 'XG' && !b.isThermal).length,
  Th: mod.boxes.filter((b) => b.isThermal).length
})

const ModalSetAdd = ({
  open,
  onClose,
  modulocker,
  setModulocker,
  onAdd
}: ModalSetAddProps) => {
  const { modules } = useServicesGetModules()
  const { theme, isMobile } = useTheme()
  const [selectedId, setSelectedId] = useState<string | undefined>(modulocker)
  const [hoveredId, setHoveredId] = useState<string | undefined>()
  const [boxesQuery, setBoxesQuery] = useState('')

  const typedModules = modules as IModulesResponse[] | undefined

  const filteredModules = useMemo(() => {
    const criteria = parseBoxesQuery(boxesQuery)
    return typedModules?.filter((mod) => {
      const { P, M, G, GG, XG, Th } = getModuleCounts(mod)
      const bySize = { P, M, G, GG, XG }
      const total = P + M + G + GG + XG + Th
      return matchesBoxesCount({ total, bySize }, criteria)
    })
  }, [typedModules, boxesQuery])

  const selectedModule = useMemo(
    () => typedModules?.find(({ id }) => id === selectedId),
    [typedModules, selectedId]
  )

  const selectedBoxes = useMemo(
    () => (selectedModule ? getSortedModuleBoxes(selectedModule.boxes) : []),
    [selectedModule]
  )

  const selectedCounts = useMemo(
    () => (selectedModule ? getModuleCounts(selectedModule) : null),
    [selectedModule]
  )

  const handleConfirm = () => {
    if (selectedId && selectedModule) {
      setModulocker?.(selectedId)
      onAdd?.({ id: selectedId, boxes: selectedBoxes })
      setSelectedId(undefined)
    }
    setBoxesQuery('')
    onClose()
  }

  const handleClose = () => {
    setSelectedId(modulocker)
    setBoxesQuery('')
    onClose()
  }

  return (
    <ModalContainer
      title="Escolher ModuLocker"
      open={open}
      onClose={handleClose}
      onConfirm={handleConfirm}
      confirmText="Confirmar"
      closeText="Cancelar"
      size="2xl"
    >
      <div className="mb-5">
        <Input
          name="boxes"
          label="Boxes"
          placeholder="Ex.: 12 ou M 2, G 3"
          value={boxesQuery}
          onChange={(event) => setBoxesQuery(event.target.value)}
        />
      </div>
      <div className="grid grid-cols-10 gap-5" style={{ minHeight: '22rem' }}>
        <div
          className="col-span-4 flex flex-col gap-1 overflow-y-auto rounded-lg p-1 md:col-span-3"
          style={{ maxHeight: '22rem' }}
        >
          {filteredModules?.map((mod) => {
            const counts = getModuleCounts(mod)
            const isSelected = selectedId === mod.id
            const summaryText = [
              counts.hasControl && 'C',
              `P: ${counts.P}`,
              `M: ${counts.M}`,
              `G: ${counts.G}`,
              `GG: ${counts.GG}`,
              `XG: ${counts.XG}`,
              `Th: ${counts.Th}`
            ]
              .filter(Boolean)
              .join(', ')

            return (
              <div
                key={mod.id}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedId(mod.id)}
                onKeyDown={(e) => e.key === 'Enter' && setSelectedId(mod.id)}
                className="flex cursor-pointer flex-col items-baseline justify-between gap-2 rounded-lg border px-3 py-2 transition-colors"
                style={{
                  borderColor: isSelected ? '#FF6500' : 'transparent',
                  backgroundColor:
                    hoveredId === mod.id
                      ? theme.decoration.opacity
                      : 'transparent'
                }}
                onMouseEnter={() => setHoveredId(mod.id)}
                onMouseLeave={() => setHoveredId(undefined)}
              >
                <div
                  className="shrink-0 text-sm font-semibold"
                  style={{ color: isSelected ? '#FF6500' : theme.text.primary }}
                >
                  {mod.code}
                </div>
                <div className="text-xs" style={{ color: theme.text.opacity }}>
                  {summaryText}
                </div>
              </div>
            )
          })}
          {!filteredModules?.length && (
            <span className="p-3 text-sm" style={{ color: theme.text.opacity }}>
              {typedModules?.length
                ? 'Nenhum módulo encontrado para o filtro informado'
                : 'Nenhum módulo disponível'}
            </span>
          )}
        </div>

        {/* Preview BuilderLocker */}
        <div className="col-span-6 flex items-center justify-center md:col-span-4">
          {selectedModule ? (
            <BuilderLocker data={selectedBoxes} size="md" />
          ) : (
            <span className="text-sm" style={{ color: theme.text.opacity }}>
              Selecione um módulo
            </span>
          )}
        </div>

        {/* Composição */}
        {!isMobile && (
          <div className="col-span-3 flex flex-col gap-3">
            <span
              className="text-xs font-semibold tracking-wider uppercase"
              style={{ color: theme.text.opacity }}
            >
              Composição
            </span>
            {(
              [
                { key: 'P', label: 'Box P', count: selectedCounts?.P ?? 0 },
                { key: 'M', label: 'Box M', count: selectedCounts?.M ?? 0 },
                { key: 'G', label: 'Box G', count: selectedCounts?.G ?? 0 },
                { key: 'GG', label: 'Box GG', count: selectedCounts?.GG ?? 0 },
                { key: 'XG', label: 'Box XG', count: selectedCounts?.XG ?? 0 },
                {
                  key: 'Th',
                  label: 'Térmico',
                  count: selectedCounts?.Th ?? 0
                }
              ] as const
            ).map(({ key, label, count }) => (
              <div key={key} className="flex items-center gap-3">
                {key === 'Th' ? (
                  <div
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border"
                    style={{
                      borderColor: theme.decoration.main,
                      backgroundColor: theme.decoration.opacity
                    }}
                  >
                    <IconTemperature
                      size={14}
                      style={{ color: theme.decoration.main }}
                    />
                  </div>
                ) : (
                  <BulletPointer mode="text">{key}</BulletPointer>
                )}
                <span
                  className="flex-1 text-sm"
                  style={{ color: theme.text.secondary }}
                >
                  {label}
                </span>
                <span
                  className="text-sm font-semibold"
                  style={{
                    color: count > 0 ? theme.text.primary : theme.text.opacity
                  }}
                >
                  {count}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </ModalContainer>
  )
}

export { ModalSetAdd }
