import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState
} from 'react'
import { createPortal } from 'react-dom'
import { OVERLAY_LAYERS } from '../overlay'
import {
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight
} from '@tabler/icons-react'
import { useTheme } from '@/theme'
import { IconButton } from '../icon-button'

const PAGE_SIZE_OPTIONS = [20, 50, 100, 200]

const isScrollable = (el: HTMLElement) =>
  el.scrollHeight > el.clientHeight &&
  /auto|scroll|overlay/.test(getComputedStyle(el).overflowY)

// Ao trocar de página, a listagem precisa ser vista desde o começo. O rodapé é
// irmão do contêiner rolável da lista (tabela/cards) e fica dentro da página,
// que rola na janela — então zera-se o scroll dos irmãos roláveis, dos
// contêineres roláveis acima e, por fim, da própria janela.
const scrollListToTop = (footer: HTMLElement | null) => {
  const wrapper = footer?.parentElement
  if (wrapper) {
    for (const child of Array.from(wrapper.children)) {
      if (
        child !== footer &&
        child instanceof HTMLElement &&
        isScrollable(child)
      ) {
        child.scrollTop = 0
      }
    }
    let parent = wrapper as HTMLElement | null
    while (parent && parent !== document.body) {
      if (isScrollable(parent)) parent.scrollTop = 0
      parent = parent.parentElement
    }
  }
  window.scrollTo({ top: 0 })
}

// Dropdown próprio (renderizado via portal e ancorado ao gatilho, abrindo para
// cima) no lugar de um <select> nativo: o popup do select nativo é posicionado
// de forma inconsistente em alguns navegadores/modos mobile e fica recortado
// pelos contêineres com overflow.
const PageSizeSelect = ({
  value,
  onChange
}: {
  value: number
  onChange: (size: number) => void
}) => {
  const { theme } = useTheme()
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState({ left: 0, bottom: 0, width: 0 })
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  const updatePosition = useCallback(() => {
    const el = triggerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    setPos({
      left: rect.left,
      bottom: window.innerHeight - rect.top + 6,
      width: rect.width
    })
  }, [])

  useLayoutEffect(() => {
    if (!open) return
    updatePosition()
    window.addEventListener('scroll', updatePosition, true)
    window.addEventListener('resize', updatePosition)
    return () => {
      window.removeEventListener('scroll', updatePosition, true)
      window.removeEventListener('resize', updatePosition)
    }
  }, [open, updatePosition])

  useEffect(() => {
    if (!open) return
    const handleClickOutside = (event: MouseEvent) => {
      if (
        !triggerRef.current?.contains(event.target as Node) &&
        !menuRef.current?.contains(event.target as Node)
      ) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open])

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-1 rounded-md border px-2 py-1 text-xs outline-none"
        style={{
          backgroundColor: theme.background.primary,
          color: theme.text.primary,
          borderColor: theme.border.primary
        }}
      >
        {value}
        <IconChevronDown size={14} />
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            className="fixed overflow-hidden rounded-md border py-1 shadow-lg"
            style={{
              zIndex: OVERLAY_LAYERS.popover,
              left: pos.left,
              bottom: pos.bottom,
              minWidth: pos.width,
              backgroundColor: theme.background.secondary,
              borderColor: theme.border.secondary
            }}
          >
            {PAGE_SIZE_OPTIONS.map((size) => (
              <div
                key={size}
                className="cursor-pointer px-3 py-1 text-xs transition-colors hover:bg-amber-600/10"
                style={{ color: theme.text.primary }}
                onClick={() => {
                  onChange(size)
                  setOpen(false)
                }}
              >
                {size}
              </div>
            ))}
          </div>,
          document.body
        )}
    </>
  )
}

interface PaginationFooterProps {
  currentLimit: number
  currentPageIndex: number
  totalPages: number
  canPreviousPage: boolean
  canNextPage: boolean
  /** Total de registros (do `info.total` da resposta). Omitido, oculta o contador. */
  total?: number
  onFirstPage: () => void
  onPreviousPage: () => void
  onNextPage: () => void
  onLastPage: () => void
  onPageSizeChange: (size: number) => void
  /** Disparado no clique, antes da ação, para a listagem ligar o skeleton. */
  onPageChangeStart?: () => void
}

const PaginationFooter = ({
  currentLimit,
  currentPageIndex,
  totalPages,
  canPreviousPage,
  canNextPage,
  total,
  onFirstPage,
  onPreviousPage,
  onNextPage,
  onLastPage,
  onPageSizeChange,
  onPageChangeStart
}: PaginationFooterProps) => {
  const { theme, isMobile } = useTheme()
  const footerRef = useRef<HTMLDivElement>(null)

  // Envolve os callbacks de paginação para levar a lista de volta ao topo logo
  // após a troca de página/limite.
  const withScrollToTop = useCallback(
    (action: () => void) => () => {
      onPageChangeStart?.()
      action()
      scrollListToTop(footerRef.current)
    },
    [onPageChangeStart]
  )

  return (
    <div
      ref={footerRef}
      className="sticky bottom-0 flex items-center justify-between px-4 py-3"
      style={{
        backgroundColor: theme.background.secondary
      }}
    >
      <div className="flex items-center gap-2">
        {!isMobile && (
          <span className="text-xs" style={{ color: theme.text.secondary }}>
            Linhas por página
          </span>
        )}
        <PageSizeSelect
          value={currentLimit}
          onChange={(size) => withScrollToTop(() => onPageSizeChange(size))()}
        />
      </div>

      {!isMobile && total != null && (
        <div
          className="flex items-center gap-2 text-xs"
          style={{ color: theme.text.secondary }}
        >
          Total de registros: {total.toLocaleString('pt-BR')}
        </div>
      )}

      <div className="flex items-center gap-2">
        <span className="text-xs" style={{ color: theme.text.secondary }}>
          Página {(currentPageIndex + 1).toLocaleString('pt-BR')} de{' '}
          {totalPages.toLocaleString('pt-BR')}
        </span>

        <div className="flex items-center">
          <IconButton
            onClick={withScrollToTop(onFirstPage)}
            aria-disabled={!canPreviousPage}
            style={{
              opacity: canPreviousPage ? 1 : 0.3,
              pointerEvents: canPreviousPage ? 'auto' : 'none'
            }}
          >
            <IconChevronsLeft size={18} color={theme.text.primary} />
          </IconButton>
          <IconButton
            onClick={withScrollToTop(onPreviousPage)}
            aria-disabled={!canPreviousPage}
            style={{
              opacity: canPreviousPage ? 1 : 0.3,
              pointerEvents: canPreviousPage ? 'auto' : 'none'
            }}
          >
            <IconChevronLeft size={18} color={theme.text.primary} />
          </IconButton>
          <IconButton
            onClick={withScrollToTop(onNextPage)}
            aria-disabled={!canNextPage}
            style={{
              opacity: canNextPage ? 1 : 0.3,
              pointerEvents: canNextPage ? 'auto' : 'none'
            }}
          >
            <IconChevronRight size={18} color={theme.text.primary} />
          </IconButton>
          <IconButton
            onClick={withScrollToTop(onLastPage)}
            aria-disabled={!canNextPage}
            style={{
              opacity: canNextPage ? 1 : 0.3,
              pointerEvents: canNextPage ? 'auto' : 'none'
            }}
          >
            <IconChevronsRight size={18} color={theme.text.primary} />
          </IconButton>
        </div>
      </div>
    </div>
  )
}

export { PaginationFooter }
export type { PaginationFooterProps }
