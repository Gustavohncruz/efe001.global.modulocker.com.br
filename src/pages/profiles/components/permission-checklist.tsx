import { memo, useMemo, useRef, useState } from 'react'
import { InfiniteScroll, StatusBadge } from '@/components/common'
import { Checkbox, InputSearch } from '@/components/form'
import { useTheme } from '@/theme'
import {
  filterChecklistOptions,
  type ChecklistOption
} from './filter-checklist-options'
import { PermissionChecklistSkeleton } from './permission-checklist-skeleton'

interface PermissionChecklistProps {
  title: string
  options: ChecklistOption[]
  selected: string[]
  onToggle: (value: string) => void
  loading?: boolean
  emptyText?: string
  hasMore?: boolean
  loadingMore?: boolean
  onLoadMore?: () => void
  describedItems?: boolean
}

const PermissionChecklist = memo(
  ({
    title,
    options,
    selected,
    onToggle,
    loading,
    emptyText = 'Nenhum item encontrado',
    hasMore = false,
    loadingMore = false,
    onLoadMore = () => undefined,
    describedItems = true
  }: PermissionChecklistProps) => {
    const { theme } = useTheme()
    const [query, setQuery] = useState('')
    const scrollRef = useRef<HTMLDivElement>(null)

    const selectedSet = useMemo(() => new Set(selected), [selected])

    const visible = useMemo(
      () => filterChecklistOptions(options, query),
      [options, query]
    )

    if (loading)
      return <PermissionChecklistSkeleton describedItems={describedItems} />

    return (
      <div
        className="flex h-full flex-col gap-3 rounded-xl border p-4 shadow-sm"
        style={{
          backgroundColor: theme.background.primary,
          borderColor: theme.border.secondary
        }}
      >
        <h3
          className="text-sm font-semibold"
          style={{ color: theme.text.primary }}
        >
          {title}
        </h3>
        <InputSearch
          placeholder="Pesquisar"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') event.preventDefault()
          }}
        />
        <div ref={scrollRef} className="max-h-96 overflow-y-auto pr-1">
          <InfiniteScroll
            rootRef={scrollRef}
            onLoadMore={onLoadMore}
            hasMore={hasMore}
            loading={loadingMore}
          >
            {visible.length ? (
              visible.map((option) => (
                <div
                  key={option.value}
                  className="flex flex-col"
                  title={option.label}
                >
                  <span className="flex items-center gap-2">
                    <Checkbox
                      label={option.label}
                      checked={
                        !!option.inheritedFrom || selectedSet.has(option.value)
                      }
                      disabled={!!option.inheritedFrom}
                      onCheck={() => onToggle(option.value)}
                    />
                    {option.removed && (
                      <StatusBadge tone="error">removida</StatusBadge>
                    )}
                  </span>
                  {(option.inheritedFrom || option.description) && (
                    <span
                      className="pl-7 text-xs"
                      style={{ color: theme.text.secondary }}
                    >
                      {option.inheritedFrom
                        ? `herdado de ${option.inheritedFrom}`
                        : option.description}
                    </span>
                  )}
                </div>
              ))
            ) : hasMore ? null : (
              <span
                className="text-sm italic"
                style={{ color: theme.text.opacity }}
              >
                {emptyText}
              </span>
            )}
          </InfiniteScroll>
        </div>
      </div>
    )
  }
)

export { PermissionChecklist }
