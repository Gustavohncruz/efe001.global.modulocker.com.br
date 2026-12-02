import { useMemo } from 'react'
import dayjs from 'dayjs'
import { IconHistory } from '@tabler/icons-react'
import { useTheme } from '@/theme'

interface HistoryProps {
  history: {
    serialNumber: string
    size: number
    intervals: string[]
  }
  cachedDate: string | null
  setFrom: (value: string | null) => void
}

const History = ({ history, cachedDate, setFrom }: HistoryProps) => {
  const { theme } = useTheme()

  const list = useMemo(() => {
    const intervals = history?.intervals || []
    return intervals?.map((interval) => ({
      label: [dayjs(interval).format('DD/MM'), dayjs(interval).format('HH:mm')],
      value: interval,
    }))
  }, [history])

  const handleSelectItem = (value: string) => {
    if (cachedDate === value) {
      setFrom(null)
    } else {
      setFrom(value)
    }
  }
  return (
    <div>
      <div className="text-md font-medium my-2">Histórico</div>
      <div className="mt-2.5 mb-3">
        <hr style={{ color: theme.border.secondary, opacity: 0.5 }} />
      </div>
      <div className="flex max-h-42 overflow-y-auto">
        <div className="flex flex-wrap gap-2">
          {list.map(({ label, value }, idx) => {
            const selected = cachedDate === value
            return (
              <div
                key={idx}
                style={{ flex: '1 0 90px', minWidth: 90, maxWidth: '100%' }}
                onClick={() => handleSelectItem(value)}
              >
                <HistoryButton label={label} selected={selected} />
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

const HistoryButton = ({
  label,
  selected = false,
}: {
  label: string[]
  selected?: boolean
}) => {
  const [date, time] = label
  return (
    <Button selected={selected}>
      <IconHistory size={18} />
      <div className="flex flex-col">
        <div>{date}</div>
        <div className="font-medium">{time}</div>
      </div>
    </Button>
  )
}

const Button = ({
  children,
  selected,
}: {
  children: React.ReactNode
  selected: boolean
}) => {
  const { theme } = useTheme()
  return (
    <div
      className="flex flex-row justify-between items-center rounded-lg border gap-1 px-2.5 py-1.75 text-xs cursor-pointer min-w-22 min-h-12.5"
      style={{
        color: selected ? theme.decoration.main : theme.text.primary,
        borderColor: selected ? theme.decoration.main : theme.border.secondary,
      }}
    >
      {children}
    </div>
  )
}

export { History }
