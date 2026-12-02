import type { FC } from 'react'
import {
  FilterButton,
  FilterDateRangeField,
  FilterPanel,
  FilterTextField
} from '@/components/common'
import { Label, Select } from '@/components/form'
import { useDateRangeFilter } from '@/hooks/useDateRangeFilter'
import { useFilterKeys } from '@/hooks/useFilterKeys'
import { optionLabel, type ActiveChip } from '@/helpers/filters'
import { notificationSeverityLabel } from '@/helpers/platform-notifications'
import type { PlatformNotificationSeverity } from '@/pages/notifications/types'

const SEVERITY_KEY = 'severity[eq]'
const RECIPIENT_KEY = 'userId[eq]'
const SOURCE_ATTRIBUTE = 'source'
const SOURCE_OPERATOR = 'eq'
const SOURCE_KEY = `${SOURCE_ATTRIBUTE}[${SOURCE_OPERATOR}]`

const SEVERITIES = Object.keys(
  notificationSeverityLabel
) as PlatformNotificationSeverity[]

const CLEARABLE_KEYS = [SEVERITY_KEY, RECIPIENT_KEY, SOURCE_KEY]

interface AdminNotificationsFiltersProps {
  open: boolean
  resultsCount?: number
  usersOptions: { value: string; label: string }[]
  loadingUsers: boolean
}

const AdminNotificationsFilters: FC<AdminNotificationsFiltersProps> = ({
  open,
  resultsCount,
  usersOptions,
  loadingUsers
}) => {
  const { activeFilters, setKeys } = useFilterKeys()
  const {
    keys: dateKeys,
    startDate,
    endDate,
    apply: applyPeriod,
    chips: dateChips
  } = useDateRangeFilter('createdAt')

  const severity = activeFilters?.[SEVERITY_KEY] as
    | PlatformNotificationSeverity
    | undefined
  const recipient = activeFilters?.[RECIPIENT_KEY] as string | undefined
  const source = activeFilters?.[SOURCE_KEY] as string | undefined

  const applySeverity = (value?: PlatformNotificationSeverity) =>
    setKeys([SEVERITY_KEY], value ? { [SEVERITY_KEY]: value } : undefined)

  const applyRecipient = (value?: string) =>
    setKeys([RECIPIENT_KEY], value ? { [RECIPIENT_KEY]: value } : undefined)

  const chips: ActiveChip[] = [
    ...(severity
      ? [
          {
            id: SEVERITY_KEY,
            label: notificationSeverityLabel[severity],
            onRemove: () => applySeverity(undefined)
          }
        ]
      : []),
    ...(source
      ? [
          {
            id: SOURCE_KEY,
            label: `Origem: ${source}`,
            onRemove: () => setKeys([SOURCE_KEY])
          }
        ]
      : []),
    ...(recipient
      ? [
          {
            id: RECIPIENT_KEY,
            label: `Destinatário: ${optionLabel(usersOptions, recipient)}`,
            onRemove: () => applyRecipient(undefined)
          }
        ]
      : []),
    ...dateChips
  ]

  return (
    <FilterPanel
      open={open}
      chips={chips}
      onClearAll={() => setKeys([...CLEARABLE_KEYS, ...dateKeys.all])}
      resultsCount={resultsCount}
      header={
        <div className="flex flex-wrap items-center gap-2">
          <FilterButton active={!severity} onClick={() => applySeverity()}>
            Todas
          </FilterButton>
          {SEVERITIES.map((value) => (
            <FilterButton
              key={value}
              active={severity === value}
              onClick={() =>
                applySeverity(severity === value ? undefined : value)
              }
            >
              {notificationSeverityLabel[value]}
            </FilterButton>
          ))}
        </div>
      }
    >
      <div className="flex flex-wrap items-end gap-3 p-4">
        <div className="flex w-full flex-col sm:w-56">
          <Label label="Origem" />
          <FilterTextField
            attribute={SOURCE_ATTRIBUTE}
            operator={SOURCE_OPERATOR}
            placeholder="Ex.: ews003-manual"
            className="w-full"
          />
        </div>

        <div className="w-full sm:w-64">
          <Select
            label="Destinatário"
            placeholder="Todos"
            value={recipient ?? ''}
            onChange={(value) => applyRecipient(value || undefined)}
            options={[{ value: '', label: 'Todos' }, ...usersOptions]}
            loading={loadingUsers}
            searchable
          />
        </div>

        <FilterDateRangeField
          startDate={startDate}
          endDate={endDate}
          onChange={applyPeriod}
        />
      </div>
    </FilterPanel>
  )
}

export { AdminNotificationsFilters }
