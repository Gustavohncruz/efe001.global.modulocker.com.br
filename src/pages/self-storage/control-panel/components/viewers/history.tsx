import dayjs from 'dayjs'
import { EmptyState, FilterButton, SectionTitle } from '@/components/common'

interface HistoryProps {
  intervals: string[]
  historyDate: string | null
  onSelect: (value: string | null) => void
}

const History = ({ intervals, historyDate, onSelect }: HistoryProps) => (
  <div className="flex flex-col gap-3">
    <SectionTitle title="Histórico" />
    {intervals.length ? (
      <div className="flex max-h-42 flex-wrap gap-2 overflow-y-auto">
        {intervals.map((interval) => (
          <FilterButton
            key={interval}
            active={historyDate === interval}
            onClick={() => onSelect(historyDate === interval ? null : interval)}
          >
            {dayjs(interval).format('DD/MM HH:mm')}
          </FilterButton>
        ))}
      </div>
    ) : (
      <EmptyState message="Nenhum registro de histórico deste equipamento." />
    )}
  </div>
)

export { History }
