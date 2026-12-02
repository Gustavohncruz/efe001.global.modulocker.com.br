import {
  boxesSize,
  BuilderLocker,
  HorizontalScrollHint,
  ModalContainer
} from '@/components/common'
import type { ISetsResponse } from '../../types'
import { useTheme } from '@/theme/theme-wrapper'

interface ModalSetViewProps {
  open: boolean
  onClose: () => void
  data: ISetsResponse
}

const countRealBoxes = (boxes: ReturnType<typeof boxesSize>) =>
  boxes.filter(({ value }) => value !== 'merged' && value !== 'Control').length

const ModalSetView = ({ open, onClose, data }: ModalSetViewProps) => {
  const { theme } = useTheme()

  const handleClose = () => {
    onClose()
  }

  const modulesWithStart = (data?.modules ?? []).reduce(
    (acc, { boxes }, idx) => {
      const parsed = boxesSize(boxes)
      const startKey =
        idx === 0 ? 1 : acc[idx - 1].startKey + acc[idx - 1].count
      acc.push({ parsed, startKey, count: countRealBoxes(parsed) })
      return acc
    },
    [] as {
      parsed: ReturnType<typeof boxesSize>
      startKey: number
      count: number
    }[]
  )

  return (
    <ModalContainer
      title={`Set [${data.code}]`}
      open={open}
      onClose={handleClose}
      size="noSize"
    >
      <HorizontalScrollHint color={theme.white}>
        <div className="flex w-max min-w-full justify-center">
          {modulesWithStart.map(({ parsed, startKey }, idx) => (
            <BuilderLocker
              data={parsed}
              key={idx}
              size="md"
              startKey={startKey}
            />
          ))}
        </div>
      </HorizontalScrollHint>
    </ModalContainer>
  )
}

export { ModalSetView }
