import { useMemo } from 'react'
import { BuilderLocker, ModalContainer } from '@/components/common'
import { useTheme } from '@/theme'
import { countBoxSize, modulesToBuilderSets } from '../transformers'
import type { ICondoModulockerModule } from '../../types'

interface DialogModulockerViewProps {
  open: boolean
  onClose: () => void
  modules?: ICondoModulockerModule[]
}

const BOX_SIZES = ['P', 'M', 'G', 'GG', 'XG', 'C'] as const

const BoxSizeCount = ({ size, count }: { size: string; count: number }) => {
  const { theme } = useTheme()
  return (
    <div
      className="flex flex-col items-center justify-center rounded-md border px-3 py-2 w-14"
      style={{ borderColor: theme.border.secondary }}
    >
      <span className="text-xs uppercase" style={{ color: theme.text.opacity }}>
        {size}
      </span>
      <span className="text-lg font-semibold">{count}</span>
    </div>
  )
}

const DialogModulockerView = ({
  open,
  onClose,
  modules
}: DialogModulockerViewProps) => {
  const builderSets = useMemo(() => modulesToBuilderSets(modules), [modules])

  return (
    <ModalContainer
      title="Visualização do Modulocker"
      open={open}
      onClose={onClose}
      size="noSize"
    >
      <div className="flex flex-col items-center gap-6">
        <div className="w-full max-w-[80vw] overflow-x-auto pb-2">
          <div className="flex w-max mx-auto">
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
              count={countBoxSize(modules, size)}
            />
          ))}
        </div>
      </div>
    </ModalContainer>
  )
}

export { DialogModulockerView }
