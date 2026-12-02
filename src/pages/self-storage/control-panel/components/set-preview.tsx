import type { FC } from 'react'
import { BuilderLocker, boxesSize } from '@/components/common'
import { useTheme } from '@/theme'
import type { Box } from '@/pages/template/types'
import type { IGetSet } from '../../types'

interface SetPreviewProps {
  set?: IGetSet
}

const getModuleBoxes = (set: IGetSet): Box[][] =>
  [...(set.modules ?? [])]
    .sort((a, b) => a.address - b.address)
    .map(({ boxes }) =>
      boxesSize(
        [...(boxes ?? [])].sort(
          (a, b) => a.graphSlot - b.graphSlot
        ) as unknown as Parameters<typeof boxesSize>[0]
      )
    )

const SetPreview: FC<SetPreviewProps> = ({ set }) => {
  const { theme } = useTheme()

  if (!set?.modules?.length) return null

  const modules = getModuleBoxes(set)

  return (
    <div className="flex flex-col gap-2">
      <span
        className="text-xs font-medium uppercase md:justify-end md:flex"
        style={{ color: theme.text.opacity }}
      >
        {set.description || set.code}
      </span>
      <div className="overflow-x-auto md:justify-end md:flex">
        <div
          className="inline-flex gap-1 rounded-md border border-solid p-1"
          style={{ borderColor: theme.border.secondary }}
        >
          {modules.map((boxes, index) => (
            <BuilderLocker key={index} data={boxes} size="sm" />
          ))}
        </div>
      </div>
    </div>
  )
}

export { SetPreview }
