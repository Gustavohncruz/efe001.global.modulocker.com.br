import type { FC } from 'react'
import { Tooltip } from '@/components/common'
import { useTheme, withAlpha } from '@/theme'
import { BOX_SIZES } from '../../modulockers/components'
import type { IBoxCell } from '../../types'
import { BOX_STATE, boxStateOf } from './box-state'

interface BoxGridProps {
  boxes: IBoxCell[]
}

const BoxGrid: FC<BoxGridProps> = ({ boxes }) => {
  const { theme } = useTheme()

  if (!boxes.length)
    return (
      <span className="text-sm" style={{ color: theme.text.opacity }}>
        Nenhum box conhecido. O equipamento ainda não reportou o inventário.
      </span>
    )

  return (
    <div className="flex flex-wrap gap-2">
      {boxes.map((box) => {
        const state = BOX_STATE[boxStateOf(box)]

        return (
          <Tooltip
            key={box.tag}
            text={`Box ${box.tag} · ${state.label}${
              box.userDoc ? ` · doc ${box.userDoc}` : ''
            }`}
          >
            <div
              className="flex h-16 w-16 flex-col items-center justify-center rounded-lg border-2"
              style={{
                borderColor: state.color,
                backgroundColor: withAlpha(state.color, 0.15)
              }}
            >
              <span className="text-sm font-semibold">{box.tag}</span>
              <span className="text-xs" style={{ color: theme.text.opacity }}>
                {box.size !== null ? (BOX_SIZES[box.size] ?? '-') : '-'}
              </span>
            </div>
          </Tooltip>
        )
      })}
    </div>
  )
}

export { BoxGrid }
