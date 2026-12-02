import { useTheme } from '@/theme'
import { SkeletonBlock } from '../../skeleton-block'
import { TdItem, TdTitleTime } from '../col-compoments'
import type { DataViewerColSpan, DataViewerField } from './types'

const COL_SPAN_CLASS: Record<DataViewerColSpan, string> = {
  1: 'col-span-1',
  2: 'col-span-2',
  3: 'col-span-3',
  4: 'col-span-4',
  5: 'col-span-5',
  6: 'col-span-6',
  7: 'col-span-7',
  8: 'col-span-8',
  9: 'col-span-9',
  10: 'col-span-10',
  11: 'col-span-11',
  12: 'col-span-12'
}

interface DataViewerRowProps<T> {
  row: T
  fields: DataViewerField<T>[]
  header?: { title: string; subtitle?: string }
  /**
   * @param value valor cru devolvido pelo campo
   * @returns o valor com o placeholder de vazio já aplicado
   */
  resolveValue: (value: unknown) => unknown
}

const DataViewerRow = <T,>({
  row,
  fields,
  header,
  resolveValue
}: DataViewerRowProps<T>) => (
  <div className="grid grid-cols-12 gap-2">
    {header && (
      <TdTitleTime title={header.title} subtitle={header.subtitle ?? ''} />
    )}
    {fields.map((field) => (
      <TdItem
        key={field.id}
        attribute={field.label}
        value={resolveValue(field.value(row, 'cards')) as string}
        colProps={`${COL_SPAN_CLASS[field.colSpan ?? 12]}${
          field.code ? ' code' : ''
        }`}
      />
    ))}
  </div>
)

const DataViewerRowSkeleton = <T,>({
  fields,
  header
}: {
  fields: DataViewerField<T>[]
  header?: boolean
}) => {
  const { theme } = useTheme()

  return (
    <div className="grid grid-cols-12 gap-2">
      {header && (
        <div className="col-span-12">
          <SkeletonBlock className="my-1 h-4 w-3/5" />
          <SkeletonBlock className="my-0.5 h-3 w-1/3" />
          <div className="mt-2.5 mb-0.5">
            <hr style={{ color: theme.border.secondary, opacity: 0.5 }} />
          </div>
        </div>
      )}
      {fields.map((field, index) => (
        <div
          key={field.id}
          className={`min-w-0 ${COL_SPAN_CLASS[field.colSpan ?? 12]}`}
        >
          <div
            className="truncate text-sm uppercase"
            style={{ color: theme.text.opacity }}
          >
            {field.label}
          </div>
          <SkeletonBlock
            className="my-1 h-4"
            style={{ width: `${50 + ((index * 17) % 40)}%` }}
          />
        </div>
      ))}
    </div>
  )
}

export { DataViewerRow, DataViewerRowSkeleton }
export type { DataViewerRowProps }
