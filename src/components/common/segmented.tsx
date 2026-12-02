import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { useTheme, withAlpha } from '@/theme'
import { FilterButton } from './filter-panel'

export interface SegOption<T extends string> {
  value: T
  label: string
  icon?: ReactNode
}

interface SegmentedProps<T extends string> {
  value: T
  options: SegOption<T>[]
  onChange: (value: T) => void
  variant?: 'track' | 'pills'
}

/**
 * Controle segmentado (pílula), no padrão da tela de eventos.
 *
 * @param variant `pills` quando as opções são muitas para uma fileira: pílulas na largura do texto, com quebra de linha
 */
function Segmented<T extends string>({
  value,
  options,
  onChange,
  variant = 'track'
}: SegmentedProps<T>) {
  const { theme } = useTheme()

  // `value` pode não corresponder a nenhuma opção (seleção vazia): nesse caso
  // nenhum botão fica destacado e o indicador não é renderizado.
  const matchedIndex = options.findIndex((opt) => opt.value === value)
  const activeIndex = Math.max(0, matchedIndex)

  // Um único indicador desliza entre os botões; medimos a posição/largura do
  // botão ativo e animamos via transform + width, em vez de o fundo saltar.
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([])
  const [pill, setPill] = useState<{ left: number; width: number }>()

  useLayoutEffect(() => {
    const el = buttonRefs.current[activeIndex]
    if (!el) return

    const compute = () =>
      setPill({ left: el.offsetLeft, width: el.offsetWidth })

    compute()
    const observer = new ResizeObserver(compute)
    observer.observe(el)
    return () => observer.disconnect()
  }, [activeIndex, options])

  if (variant === 'pills') {
    return (
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <FilterButton
            key={opt.value}
            tone="tinted"
            active={opt.value === value}
            startIcon={opt.icon}
            onClick={() => onChange(opt.value)}
          >
            {opt.label}
          </FilterButton>
        ))}
      </div>
    )
  }

  return (
    // `isolate` mantém o z-10 dos botões dentro deste stacking context; sem ele
    // os botões empatavam com o cabeçalho fixo (também z-10) e, por virem depois
    // no DOM, apareciam por cima dele ao rolar.
    <div
      className="relative isolate inline-flex gap-0.5 rounded-[10px] p-1"
      style={{ backgroundColor: withAlpha(theme.text.primary, 0.06) }}
    >
      {pill && matchedIndex >= 0 && (
        <span
          aria-hidden
          className="absolute top-1 bottom-1 left-0 rounded-lg transition-all duration-200 ease-out"
          style={{
            transform: `translateX(${pill.left}px)`,
            width: pill.width,
            backgroundColor: theme.background.secondary,
            boxShadow: '0 1px 3px rgba(0,0,0,0.12)'
          }}
        />
      )}

      {options.map((opt, index) => {
        const active = opt.value === value

        return (
          <button
            key={opt.value}
            ref={(node) => {
              buttonRefs.current[index] = node
            }}
            onClick={() => onChange(opt.value)}
            className="relative z-10 inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border-0 bg-transparent px-3 py-1.5 text-xs font-medium transition-colors duration-200"
            style={{
              color: active ? theme.text.primary : theme.text.opacity
            }}
          >
            {opt.icon}
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}

export { Segmented }
