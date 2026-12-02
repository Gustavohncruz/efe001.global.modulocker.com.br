import { type FC, useEffect, useRef, useState } from 'react'
import { IconArrowsSort } from '@tabler/icons-react'
import { useTheme } from '@/theme'
import { IconButton } from '../icon-button'
import { Tooltip } from '../tooltip'
import { ContextMenu } from '../context-menu'
import { useGetFiltersAndOrders, type PageTitles } from '@/services/filters'
import { useListingFilters } from '@/contexts/filters-context'

interface ISortByOption {
  attribute: string
  label: string
  ordenation: string
}

interface SortByProps {
  pageTitles: keyof typeof PageTitles
  mode?: 'button' | 'text'
  options?: ISortByOption[]
}

const SortBy: FC<SortByProps> = ({ pageTitles, mode = 'button', options }) => {
  const { theme } = useTheme()
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const { data: { orders: fetchedOrders } = {} } =
    useGetFiltersAndOrders(pageTitles)

  const orders: ISortByOption[] | undefined = options ?? fetchedOrders

  const {
    setActiveSortByFilter,
    activeSortByOrdernation,
    activeSortByAttribute
  } = useListingFilters()

  const initializedRef = useRef(false)

  // Aplica o primeiro `order` do response como ordenação inicial no primeiro
  // request, a menos que já exista uma ordenação ativa (vinda da URL).
  useEffect(() => {
    if (initializedRef.current || !orders?.length) return
    initializedRef.current = true

    if (activeSortByAttribute) return

    const [firstOrder] = orders
    setActiveSortByFilter(firstOrder.ordenation, firstOrder.attribute)
  }, [orders, activeSortByAttribute, setActiveSortByFilter])

  const handleSelect = (order: ISortByOption) => {
    setActiveSortByFilter(order.ordenation, order.attribute)
    setIsOpen(false)
  }

  const sortContent = (
    <div ref={containerRef} className="relative">
      {mode === 'text' ? (
        <div className="flex items-center gap-1 text-sm">
          Ordenar:
          <IconButton onClick={() => setIsOpen((prev) => !prev)}>
            <IconArrowsSort size={18} color={theme.text.secondary} />
          </IconButton>
        </div>
      ) : (
        <Tooltip text="Ordenar por">
          <IconButton onClick={() => setIsOpen((prev) => !prev)}>
            <IconArrowsSort size={22} color={theme.text.secondary} />
          </IconButton>
        </Tooltip>
      )}
      <ContextMenu
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        containerRef={containerRef}
      >
        {orders?.map((order, index) => (
          <div
            key={index}
            className="flex w-full cursor-pointer items-center px-4 py-1.5 text-sm transition-colors hover:bg-amber-600/10"
            style={{
              color:
                activeSortByAttribute === order.attribute &&
                activeSortByOrdernation === order.ordenation
                  ? '#FF6500'
                  : theme.text.primary
            }}
            onClick={() => handleSelect(order)}
          >
            {order.label
              .replace('Crescente', 'Cresc.')
              .replace('Decrescente', 'Decr.')}
          </div>
        ))}
      </ContextMenu>
    </div>
  )

  return sortContent
}

export { SortBy }
export type { ISortByOption }
