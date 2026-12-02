import {
  useEffect,
  useState,
  type CSSProperties,
  type FC,
  type ReactNode
} from 'react'
import { IconX } from '@tabler/icons-react'
import { useTheme, withAlpha } from '@/theme'
import type { ActiveChip } from '@/helpers/filters'

const PILL_SIZES = {
  sm: 'gap-1 px-3 py-1',
  md: 'gap-2 px-3.5 py-2 whitespace-nowrap'
} as const

interface FilterButtonProps {
  active?: boolean
  variant?: 'pill' | 'text'
  /** `solid` pinta o ativo de cheio; `tinted` só o tinge. */
  tone?: 'solid' | 'tinted'
  size?: keyof typeof PILL_SIZES
  startIcon?: ReactNode
  /** Bolinha de cor antes do rótulo (ex.: status), oculta quando ativo. */
  dotColor?: string
  onClick: () => void
  children: ReactNode
}

/**
 * Botão-pílula de filtro, usado nos painéis, nas fileiras de pílulas e em
 * qualquer alternância controlada.
 *
 * @param tone `solid` (padrão) pinta o ativo com a cor de destaque; `tinted`
 *   apenas o tinge e reage ao hover, como nas fileiras de pílulas
 * @param size `sm` (padrão) para painéis; `md` para pílulas soltas na tela
 */
const FilterButton: FC<FilterButtonProps> = ({
  active = false,
  variant = 'pill',
  tone = 'solid',
  size = 'sm',
  startIcon,
  dotColor,
  onClick,
  children
}) => {
  const { theme } = useTheme()

  if (variant === 'text') {
    return (
      <button
        type="button"
        onClick={onClick}
        className="inline-flex cursor-pointer items-center gap-1 text-sm font-medium transition hover:opacity-80 active:scale-95"
        style={{ color: theme.decoration.main }}
      >
        {startIcon}
        {children}
      </button>
    )
  }

  const tinted = tone === 'tinted'

  const toneClasses = tinted
    ? 'outline-none transition-colors hover:bg-[var(--pill-hover-bg)] hover:border-[var(--pill-hover-border)]'
    : 'transition hover:opacity-80 active:scale-95'

  const toneStyle: CSSProperties = tinted
    ? ({
        color: theme.text.primary,
        borderColor: active ? theme.decoration.main : theme.border.secondary,
        backgroundColor: active
          ? withAlpha(theme.decoration.main, 0.14)
          : theme.background.secondary,
        '--pill-hover-bg': withAlpha(theme.decoration.main, active ? 0.14 : 0.08),
        '--pill-hover-border': theme.decoration.main
      } as CSSProperties)
    : {
        color: active ? theme.white : theme.text.primary,
        borderColor: active ? theme.decoration.main : theme.border.secondary,
        backgroundColor: active ? theme.decoration.main : 'transparent'
      }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex cursor-pointer items-center rounded-full border text-sm font-medium ${PILL_SIZES[size]} ${toneClasses}`}
      style={toneStyle}
    >
      {dotColor && !active && (
        <span
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: dotColor }}
        />
      )}
      {startIcon}
      {children}
    </button>
  )
}

/** Chip de filtro aplicado, com botão de remover. */
const FilterChip: FC<{ label: string; onRemove: () => void }> = ({
  label,
  onRemove
}) => {
  const { theme } = useTheme()
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium"
      style={{
        color: theme.decoration.main,
        backgroundColor: withAlpha(theme.decoration.main, 0.08)
      }}
    >
      {label}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remover ${label}`}
        className="inline-flex cursor-pointer items-center rounded-full transition hover:opacity-60 active:scale-90"
      >
        <IconX size={12} />
      </button>
    </span>
  )
}

/**
 * Colapsa/expande a altura do conteúdo com transição suave (abrir/fechar).
 * Após a transição de abertura libera o overflow para não cortar dropdowns.
 */
const Collapse: FC<{
  open: boolean
  className?: string
  children: ReactNode
}> = ({ open, className, children }) => {
  const [show, setShow] = useState(false)
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    const id = requestAnimationFrame(() => setShow(open))
    return () => cancelAnimationFrame(id)
  }, [open])

  return (
    <div
      className={`grid transition-all duration-300 ease-in-out ${
        show ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
      }`}
      onTransitionEnd={(e) => {
        if (e.target === e.currentTarget) setExpanded(show)
      }}
    >
      <div
        className={`${show && expanded ? 'overflow-visible' : 'overflow-hidden'}${
          className ? ` ${className}` : ''
        }`}
      >
        {children}
      </div>
    </div>
  )
}

/** Tempo da transição do `Collapse`, aguardado antes de desmontar o painel. */
const CLOSE_ANIMATION_MS = 320

interface FilterPanelProps {
  /** Controlado pela página (botão de filtros da busca). */
  open: boolean
  /** Filtros aplicados, exibidos como chips no rodapé. */
  chips: ActiveChip[]
  onClearAll: () => void
  /** Total do resultado atual, exibido como "N resultados". */
  resultsCount?: number
  /**
   * Faixa exibida acima do painel (pílulas de estado/status). Acompanha o
   * `open`: some junto com os campos.
   */
  header?: ReactNode
  /** Campos do painel; some quando fechado, o rodapé de chips permanece. */
  children: ReactNode
}

/**
 * Moldura dos painéis de filtro das listagens, exibida inline abaixo da busca:
 * cuida da animação de abrir/fechar, do card e do rodapé de filtros ativos
 * (chips, contagem de resultados e "Limpar tudo"). Cada listagem fornece
 * apenas seus campos e a lista de chips — assim todos os painéis se comportam
 * e se parecem igual.
 *
 * Com filtros aplicados o rodapé continua visível mesmo com o painel fechado,
 * para o usuário nunca perder de vista o que está filtrando.
 */
const FilterPanel: FC<FilterPanelProps> = ({
  open,
  chips,
  onClearAll,
  resultsCount,
  header,
  children
}) => {
  const { theme } = useTheme()

  const hasChips = chips.length > 0
  const visible = open || hasChips

  // Mantém o componente montado durante a animação de fechamento.
  const [render, setRender] = useState(visible)
  useEffect(() => {
    if (visible) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setRender(true)
      return
    }
    const timeout = setTimeout(() => setRender(false), CLOSE_ANIMATION_MS)
    return () => clearTimeout(timeout)
  }, [visible])

  if (!render) return null

  return (
    <div className="flex flex-col">
      {header && (
        <Collapse open={open} className="pb-3">
          {header}
        </Collapse>
      )}

      <Collapse open={visible}>
        <div
          className="rounded-xl border"
          style={{
            borderColor: theme.border.secondary,
            backgroundColor: theme.background.secondary
          }}
        >
          <Collapse open={open}>{children}</Collapse>

          {/* Filtros ativos (visíveis enquanto houver filtros aplicados) */}
          <div
            className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3 ${
              open ? 'rounded-b-xl' : 'rounded-xl'
            }`}
            style={{
              backgroundColor: theme.background.primary,
              ...(open && { borderTop: `1px solid ${theme.border.secondary}` })
            }}
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm" style={{ color: theme.text.opacity }}>
                Filtros ativos:
              </span>
              {!hasChips && (
                <span className="text-sm" style={{ color: theme.text.opacity }}>
                  nenhum
                </span>
              )}
              {chips.map(({ id, label, onRemove }) => (
                <FilterChip key={id} label={label} onRemove={onRemove} />
              ))}
            </div>

            <div className="flex items-center gap-4">
              {resultsCount != null && (
                <span className="text-sm" style={{ color: theme.text.opacity }}>
                  <span
                    className="font-semibold"
                    style={{ color: theme.text.primary }}
                  >
                    {resultsCount.toLocaleString('pt-BR')}
                  </span>{' '}
                  resultados
                </span>
              )}
              <FilterButton
                variant="text"
                startIcon={<IconX size={16} />}
                onClick={onClearAll}
              >
                Limpar tudo
              </FilterButton>
            </div>
          </div>
        </div>
      </Collapse>
    </div>
  )
}

export { Collapse, FilterButton, FilterChip, FilterPanel }
export type { FilterButtonProps, FilterPanelProps }
