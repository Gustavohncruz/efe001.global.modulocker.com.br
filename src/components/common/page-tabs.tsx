import type { ReactNode } from 'react'
import { useTheme, withAlpha } from '@/theme'

export type PageTabTone = 'critico' | 'atencao' | 'neutro'

export interface PageTab<T extends string> {
  value: T
  label: string
  icon?: ReactNode
  count?: number
  tone?: PageTabTone
}

interface PageTabsProps<T extends string> {
  value: T
  tabs: PageTab<T>[]
  onChange: (value: T) => void
  trailing?: PageTab<T>[]
  sticky?: boolean
}

function PageTabs<T extends string>({
  value,
  tabs,
  onChange,
  trailing = [],
  sticky = true
}: PageTabsProps<T>) {
  const { theme } = useTheme()

  const corDoSelo = (tone: PageTabTone = 'neutro') =>
    tone === 'critico'
      ? theme.text.error
      : tone === 'atencao'
        ? theme.text.warning
        : theme.text.opacity

  const aba = (tab: PageTab<T>) => {
    const ativa = tab.value === value

    return (
      <button
        key={tab.value}
        type="button"
        role="tab"
        aria-selected={ativa}
        onClick={() => onChange(tab.value)}
        className="flex shrink-0 cursor-pointer items-center gap-2 border-b-2 px-4 py-3 text-[13.5px] whitespace-nowrap transition-colors"
        style={{
          borderBottomColor: ativa ? theme.decoration.main : 'transparent',
          color: ativa ? theme.text.primary : theme.text.opacity,
          fontWeight: ativa ? 600 : 500
        }}
      >
        {tab.icon}
        {tab.label}
        {!!tab.count && (
          <span
            className="rounded-full px-1.5 text-[10.5px] font-bold tabular-nums"
            style={{
              color: corDoSelo(tab.tone),
              backgroundColor: withAlpha(corDoSelo(tab.tone), 0.14)
            }}
          >
            {tab.count.toLocaleString('pt-BR')}
          </span>
        )}
      </button>
    )
  }

  return (
    <div
      role="tablist"
      className={`flex items-stretch overflow-x-auto rounded-[13px] border ${sticky ? 'sticky top-0 z-[5]' : ''}`}
      style={{
        backgroundColor: theme.background.secondary,
        borderColor: theme.border.secondary
      }}
    >
      {tabs.map(aba)}
      {trailing.length > 0 && <span className="flex-1" />}
      {trailing.map(aba)}
    </div>
  )
}

export { PageTabs }
