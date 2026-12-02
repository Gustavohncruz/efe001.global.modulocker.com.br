/* eslint-disable react-hooks/incompatible-library */
import {
  memo,
  useCallback,
  useDeferredValue,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode
} from 'react'
import { IconArrowsExchange, IconCircleFilled } from '@tabler/icons-react'
import { useVirtualizer } from '@tanstack/react-virtual'
import { useTheme, withAlpha } from '@/theme'
import { InputSearch } from '@/components/form'
import { BottomSheet } from './bottom-sheet'
import { SkeletonBlock } from './skeleton-block'

export interface SelectSheetOption {
  value: string
  title: string
  subtitle?: string
  meta?: string
  online?: boolean
  /** Grupo a que a opção pertence, quando `groups` é usado. */
  group?: string
}

export interface SelectSheetGroup {
  value: string
  label: string
}

interface SelectSheetProps {
  value?: string
  options: SelectSheetOption[]
  onChange: (value: string) => void
  /** Pílulas que restringem a lista por `option.group`. Sem elas, nada muda. */
  groups?: SelectSheetGroup[]
  activeGroup?: string
  onGroupChange?: (group?: string) => void
  allGroupsLabel?: string
  /** Ícone exibido no gatilho e no cabeçalho do bottom sheet. */
  icon?: ReactNode
  /** Título do bottom sheet (ex.: "Selecionar Modulocker"). */
  sheetTitle?: string
  /** Texto do gatilho quando nada está selecionado. */
  placeholder?: string
  changeLabel?: string
  searchPlaceholder?: string
  /** Rótulo da contagem no cabeçalho (recebe o total de itens). */
  countLabel?: (total: number) => string
  emptyText?: string
  /** Usa fonte monoespaçada no título (útil para seriais/códigos). */
  mono?: boolean
  loading?: boolean
  /** Gatilho próprio no lugar do botão padrão — o clique abre o bottom sheet. */
  trigger?: ReactNode
  size?: SelectSheetSize
}

type SelectSheetSize = 'md' | 'xs'

const TRIGGER_SIZES: Record<SelectSheetSize, string> = {
  md: 'gap-3 rounded-xl p-3',
  xs: 'gap-2 rounded-md px-3 py-2'
}

const COLUMN_QUERIES: [string, number][] = [
  ['(min-width: 80rem)', 4],
  ['(min-width: 64rem)', 3],
  ['(min-width: 40rem)', 2]
]

const DESKTOP_VISIBLE_ROWS = 2
const MOBILE_SKELETON_ROWS = 4
const ROW_GAP = 12
const ROW_ESTIMATE = 88

const getColumnCount = () =>
  COLUMN_QUERIES.find(([query]) => window.matchMedia(query).matches)?.[1] ?? 1

/**
 * @returns quantas colunas o grid tem no viewport atual, nos breakpoints `sm`/`lg`/`xl`
 */
const useColumnCount = () => {
  const [columns, setColumns] = useState(getColumnCount)

  useEffect(() => {
    const lists = COLUMN_QUERIES.map(([query]) => window.matchMedia(query))
    const update = () => setColumns(getColumnCount())
    lists.forEach((list) => list.addEventListener('change', update))
    return () =>
      lists.forEach((list) => list.removeEventListener('change', update))
  }, [])

  return columns
}

/**
 * @returns o ancestral com rolagem vertical, ou `null` quando não há
 */
const findScrollParent = (element: HTMLElement): HTMLElement | null => {
  let current = element.parentElement

  while (current) {
    const { overflowY } = getComputedStyle(current)
    if (overflowY === 'auto' || overflowY === 'scroll') return current
    current = current.parentElement
  }

  return null
}

interface SelectSheetCardProps {
  option: SelectSheetOption
  selected: boolean
  mono: boolean
  onSelect: (value: string) => void
}

const SelectSheetCard = memo(
  ({ option, selected, mono, onSelect }: SelectSheetCardProps) => {
    const { theme } = useTheme()
    const monoClass = mono ? 'font-mono' : ''

    return (
      <button
        type="button"
        onClick={() => onSelect(option.value)}
        className="flex min-w-0 cursor-pointer flex-col gap-1 rounded-xl border p-3 text-left transition-colors"
        style={{
          borderColor: selected
            ? theme.decoration.main
            : theme.border.secondary,
          backgroundColor: selected ? theme.decoration.opacity : 'transparent'
        }}
      >
        <div className="flex min-w-0 items-center gap-1.5">
          {option.online !== undefined && (
            <IconCircleFilled
              size={8}
              className="shrink-0"
              style={{
                color: option.online
                  ? (theme.text.success ?? theme.decoration.main)
                  : theme.text.opacity
              }}
            />
          )}
          <span
            title={option.title}
            className={`truncate text-sm font-semibold ${monoClass}`}
            style={{ color: theme.text.primary }}
          >
            {option.title}
          </span>
        </div>
        {option.subtitle && (
          <span
            title={option.subtitle}
            className="truncate text-xs font-medium uppercase"
            style={{ color: theme.text.primary }}
          >
            {option.subtitle}
          </span>
        )}
        {option.meta && (
          <span
            title={option.meta}
            className="truncate text-xs"
            style={{ color: theme.text.opacity }}
          >
            {option.meta}
          </span>
        )}
      </button>
    )
  }
)

const SelectSheetSkeleton = ({ rowCount }: { rowCount: number }) => {
  const { theme } = useTheme()
  const columns = useColumnCount()

  return (
    <div
      className="grid w-full animate-pulse gap-3"
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {Array.from({ length: rowCount * columns }, (_, index) => (
        <div
          key={index}
          className="flex min-w-0 flex-col gap-2 rounded-xl border p-3"
          style={{ borderColor: theme.border.secondary }}
        >
          <div className="flex items-center gap-1.5">
            <SkeletonBlock className="size-2 shrink-0 rounded-full" />
            <SkeletonBlock className="h-4 w-1/2" />
          </div>
          <SkeletonBlock className="h-3 w-4/5" />
          <SkeletonBlock className="h-3 w-3/5" />
        </div>
      ))}
    </div>
  )
}

interface SelectSheetGridProps {
  items: SelectSheetOption[]
  value?: string
  mono: boolean
  resetKey: string
  maxRows?: number
  onSelect: (value: string) => void
}

/**
 * @param maxRows linhas visíveis de uma vez; com ele a grade rola sozinha, sem ele rola junto com o sheet
 */
const SelectSheetGrid = ({
  items,
  value,
  mono,
  resetKey,
  maxRows,
  onSelect
}: SelectSheetGridProps) => {
  const columns = useColumnCount()
  const viewportRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLElement | null>(null)
  const [scrollMargin, setScrollMargin] = useState(0)

  const rows = useMemo(() => {
    const result: SelectSheetOption[][] = []
    for (let index = 0; index < items.length; index += columns) {
      result.push(items.slice(index, index + columns))
    }
    return result
  }, [items, columns])

  const getScroller = useCallback(() => {
    if (!scrollRef.current && containerRef.current) {
      scrollRef.current = maxRows
        ? viewportRef.current
        : findScrollParent(containerRef.current)
    }
    return scrollRef.current
  }, [maxRows])

  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: getScroller,
    estimateSize: () => ROW_ESTIMATE,
    gap: ROW_GAP,
    overscan: 4,
    scrollMargin
  })

  useLayoutEffect(() => {
    const container = containerRef.current
    const scroller = getScroller()
    if (!container || !scroller) return

    const measure = () =>
      setScrollMargin(
        container.getBoundingClientRect().top -
          scroller.getBoundingClientRect().top +
          scroller.scrollTop
      )

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(scroller)
    observer.observe(container)
    return () => observer.disconnect()
  }, [getScroller])

  const scrolledToSelected = useRef(false)
  useEffect(() => {
    if (scrolledToSelected.current) return
    scrolledToSelected.current = true

    const index = items.findIndex((option) => option.value === value)
    if (index >= columns) {
      virtualizer.scrollToIndex(Math.floor(index / columns), {
        align: 'center'
      })
    }
  }, [items, value, columns, virtualizer])

  const firstResetKey = useRef(resetKey)
  useEffect(() => {
    if (resetKey === firstResetKey.current) return
    firstResetKey.current = resetKey
    if (scrollRef.current) scrollRef.current.scrollTop = 0
  }, [resetKey])

  const lastVisibleRow = maxRows
    ? virtualizer.measurementsCache[Math.min(maxRows, rows.length) - 1]
    : undefined

  return (
    <div
      ref={viewportRef}
      className={maxRows ? 'overflow-y-auto' : undefined}
      style={
        lastVisibleRow
          ? { maxHeight: lastVisibleRow.end - scrollMargin }
          : undefined
      }
    >
      <div
        ref={containerRef}
        className="relative w-full"
        style={{ height: virtualizer.getTotalSize() }}
      >
        {virtualizer.getVirtualItems().map((row) => (
          <div
            key={row.key}
            data-index={row.index}
            ref={virtualizer.measureElement}
            className="absolute top-0 left-0 grid w-full gap-3"
            style={{
              gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
              transform: `translateY(${row.start - scrollMargin}px)`
            }}
          >
            {rows[row.index].map((option) => (
              <SelectSheetCard
                key={option.value}
                option={option}
                selected={option.value === value}
                mono={mono}
                onSelect={onSelect}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

const SelectSheet = ({
  value,
  options,
  onChange,
  groups,
  activeGroup,
  onGroupChange,
  allGroupsLabel = 'Todos',
  icon,
  sheetTitle = 'Selecionar',
  placeholder = 'Selecione',
  changeLabel = 'Trocar',
  searchPlaceholder = 'Buscar...',
  countLabel = (total) => `${total} item(ns) disponível(is)`,
  emptyText = 'Nenhum item encontrado',
  mono = false,
  loading = false,
  trigger,
  size = 'md'
}: SelectSheetProps) => {
  const { theme, isMobile, isTablet } = useTheme()
  const isDesktop = !isMobile && !isTablet
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const deferredSearch = useDeferredValue(search)
  const closeTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)
  const onChangeRef = useRef(onChange)

  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  const clearCloseTimeout = useCallback(() => {
    if (closeTimeout.current) {
      clearTimeout(closeTimeout.current)
      closeTimeout.current = null
    }
  }, [])

  useEffect(() => clearCloseTimeout, [clearCloseTimeout])

  const selected = useMemo(
    () => options.find((option) => option.value === value),
    [options, value]
  )

  useEffect(() => {
    if (open) setSearch('')
  }, [open])

  const filtered = useMemo(() => {
    const byGroup = activeGroup
      ? options.filter((option) => option.group === activeGroup)
      : options

    if (!deferredSearch) return byGroup

    const term = deferredSearch.toLowerCase()
    return byGroup.filter((option) =>
      [option.title, option.subtitle, option.meta]
        .filter(Boolean)
        .some((field) => field!.toLowerCase().includes(term))
    )
  }, [options, deferredSearch, activeGroup])

  const monoClass = mono ? 'font-mono' : ''

  const compact = size === 'xs'

  const handleClose = () => {
    clearCloseTimeout()
    setOpen(false)
  }

  const handleSelect = useCallback(
    (optionValue: string) => {
      onChangeRef.current(optionValue)
      clearCloseTimeout()
      closeTimeout.current = setTimeout(() => setOpen(false), 1000)
    },
    [clearCloseTimeout]
  )

  return (
    <>
      {trigger ? (
        <span
          role="button"
          tabIndex={0}
          className="cursor-pointer"
          onClick={() => setOpen(true)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') setOpen(true)
          }}
        >
          {trigger}
        </span>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={`flex w-full cursor-pointer items-center border border-slate-300 text-left transition-all outline-none focus:border-[#FF6500] focus:ring-1 focus:ring-[#FF6500] ${TRIGGER_SIZES[size]} ${
            open ? 'border-[#FF6500] ring-1 ring-[#FF6500]' : ''
          }`}
          style={{ backgroundColor: theme.background.secondary }}
        >
          {icon && (
            <span
              className={`flex items-center justify-center ${
                compact ? '' : 'rounded-lg p-2'
              }`}
              style={{
                backgroundColor: compact ? undefined : theme.background.success,
                color: theme.text.secondary
              }}
            >
              {icon}
            </span>
          )}
          <div className="flex min-w-0 flex-col">
            <span
              className={`truncate text-sm font-semibold ${monoClass}`}
              style={{ color: theme.text.primary }}
            >
              {selected?.title ?? placeholder}
            </span>
            {selected?.subtitle && !compact && (
              <span
                className="truncate text-xs"
                style={{ color: theme.text.opacity }}
              >
                {selected.subtitle}
              </span>
            )}
          </div>
          <span
            className="ml-auto flex shrink-0 items-center gap-1 text-sm font-medium"
            style={{ color: theme.decoration.main }}
          >
            <IconArrowsExchange size={compact ? 16 : 18} />
            {!compact && changeLabel}
          </span>
        </button>
      )}

      <BottomSheet
        open={open}
        size="full"
        icon={icon}
        title={sheetTitle}
        subtitle={countLabel(options.length)}
        onClose={handleClose}
        footer={
          <span className="text-sm" style={{ color: theme.text.opacity }}>
            {filtered.length === options.length
              ? `${options.length} item(ns)`
              : `${filtered.length} de ${options.length} item(ns)`}
          </span>
        }
      >
        <div className="flex flex-col gap-4 pb-2">
          <InputSearch
            placeholder={searchPlaceholder}
            onChange={(event) => setSearch(event.target.value)}
          />

          {groups && groups.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {[{ value: '', label: allGroupsLabel }, ...groups].map(
                (group) => {
                  const isActive = (activeGroup ?? '') === group.value
                  return (
                    <button
                      key={group.value || 'all'}
                      type="button"
                      onClick={() => onGroupChange?.(group.value || undefined)}
                      className="cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors"
                      style={{
                        borderColor: isActive
                          ? theme.decoration.main
                          : theme.border.secondary,
                        backgroundColor: isActive
                          ? withAlpha(theme.decoration.main, 0.14)
                          : 'transparent',
                        color: theme.text.primary
                      }}
                    >
                      {group.label}
                    </button>
                  )
                }
              )}
            </div>
          )}

          {loading ? (
            <SelectSheetSkeleton
              rowCount={isDesktop ? DESKTOP_VISIBLE_ROWS : MOBILE_SKELETON_ROWS}
            />
          ) : filtered.length === 0 ? (
            <span
              className="py-10 text-center text-sm"
              style={{ color: theme.text.opacity }}
            >
              {emptyText}
            </span>
          ) : (
            <SelectSheetGrid
              key={isDesktop ? 'desktop' : 'mobile'}
              items={filtered}
              maxRows={isDesktop ? DESKTOP_VISIBLE_ROWS : undefined}
              value={value}
              mono={mono}
              resetKey={`${deferredSearch}|${activeGroup ?? ''}`}
              onSelect={handleSelect}
            />
          )}
        </div>
      </BottomSheet>
    </>
  )
}

export { SelectSheet }
