import { useMemo } from 'react'
import { BuilderLocker, ModalContainer } from '@/components/common'
import { modulesToBuilderSets } from '@/components/common/module-builder/transformers'
import { useTheme } from '@/theme'
import { BOX_SIZES, countSetBoxes } from '../transformers'
import type { IGetSet } from '../../types'

interface DialogSetViewProps {
  open: boolean
  onClose: () => void
  set?: IGetSet
}

const BoxSizeCount = ({ size, count }: { size: string; count: number }) => {
  const { theme } = useTheme()
  return (
    <div
      className="flex w-14 flex-col items-center justify-center rounded-md border border-solid px-3 py-2"
      style={{ borderColor: theme.border.secondary }}
    >
      <span className="text-xs uppercase" style={{ color: theme.text.opacity }}>
        {size}
      </span>
      <span className="text-lg font-semibold">{count}</span>
    </div>
  )
}

const DialogSetView = ({ open, onClose, set }: DialogSetViewProps) => {
  const builderSets = useMemo(
    () => modulesToBuilderSets(set?.modules),
    [set?.modules]
  )
  const counts = useMemo(
    () => (set ? countSetBoxes(set) : undefined),
    [set]
  )

  return (
    <ModalContainer
      title={set?.code ?? ''}
      open={open}
      onClose={onClose}
      size="noSize"
    >
      <div className="flex flex-col items-center gap-6">
        <div className="w-full max-w-[80vw] overflow-x-auto pb-2">
          <div className="mx-auto flex w-max">
            {builderSets.map(({ data, startKey }, index) => (
              <div key={index} className="shrink-0">
                <BuilderLocker data={data} size="md" startKey={startKey} />
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
          {BOX_SIZES.map((size) => (
            <BoxSizeCount
              key={size}
              size={size}
              count={counts?.bySize[size] ?? 0}
            />
          ))}
        </div>
      </div>
    </ModalContainer>
  )
}

export { DialogSetView }
