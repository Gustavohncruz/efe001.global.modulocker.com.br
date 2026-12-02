import { useMemo, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useTheme } from '@/theme'

const TdTitleTime = ({
  title,
  subtitle
}: {
  title: string
  subtitle: string
}) => {
  const { theme } = useTheme()
  return (
    <div className="col-span-12">
      <div className="font-bold uppercase">{title}</div>
      <div className="text-xs" style={{ color: theme.text.opacity }}>
        {subtitle}
      </div>
      <div className="mt-2.5 mb-0.5">
        <hr style={{ color: theme.border.secondary, opacity: 0.5 }} />
      </div>
    </div>
  )
}

/**
 * @param text valor cru; trechos entre `*` viram negrito
 * @returns o texto com os trechos marcados em `<strong>`
 */
const renderEmphasis = (text: string) =>
  text
    .split(/(\*[^*]+\*)/g)
    .map((part, index) =>
      part.length > 2 && part.startsWith('*') && part.endsWith('*') ? (
        <strong key={index}>{part.slice(1, -1)}</strong>
      ) : (
        part
      )
    )

/**
 * @param text texto exibido; volta inteiro no `title` para o hover
 * @param className classes somadas ao `truncate`
 * @returns props que cortam o texto com "..." ao passar da largura do container
 */
const ellipsis = (text: string | number, className = '') => ({
  className: `truncate ${className}`.trim(),
  title: String(text).replace(/\*/g, '')
})

interface TdItemButton {
  path: string
  icon: ReactNode
  position: 'start' | 'end'
}

const TdItem = ({
  attribute,
  value,
  colProps,
  itemButton
}: {
  attribute?: string
  value: string | number | ReactNode
  colProps: string
  itemButton?: TdItemButton
}) => {
  const { theme } = useTheme()
  const valueStyle = colProps.includes('code')

  const valueView = useMemo(() => {
    if (typeof value === 'string' || typeof value === 'number') {
      return (
        <div
          {...ellipsis(
            value,
            `text-md uppercase ${valueStyle ? 'font-mono' : ''}`
          )}
        >
          {typeof value === 'string' ? renderEmphasis(value) : value}
        </div>
      )
    }
    return value
  }, [value, valueStyle])

  const button = itemButton && (
    <Link
      to={itemButton.path}
      onClick={(event) => event.stopPropagation()}
      className="inline-flex shrink-0 items-center hover:opacity-70"
      style={{ color: theme.text.opacity }}
    >
      {itemButton.icon}
    </Link>
  )

  return (
    <div className={`min-w-0 ${colProps.replace('code', '')}`}>
      {attribute && (
        <div
          {...ellipsis(attribute, 'text-sm uppercase')}
          style={{ color: theme.text.opacity }}
        >
          {attribute}
        </div>
      )}

      {button ? (
        <div className="flex min-w-0 items-center gap-1.5">
          {itemButton?.position === 'start' && button}
          <div className="min-w-0">{valueView}</div>
          {itemButton?.position === 'end' && button}
        </div>
      ) : (
        valueView
      )}
    </div>
  )
}

const TdNoAttr = ({
  valueTop,
  valueBottom,
  colProps
}: {
  valueTop: string | number
  valueBottom: string | number | ReactNode
  colProps: string
}) => {
  const { theme } = useTheme()

  return (
    <div className={colProps}>
      <div className="text-sm uppercase" style={{ color: theme.text.primary }}>
        {valueTop}
      </div>

      {valueBottom}
    </div>
  )
}

const Divider = () => {
  const { theme } = useTheme()
  return (
    <div className="col-span-12 mt-2.5 mb-0.5">
      <hr style={{ color: theme.border.secondary, opacity: 0.5 }} />
    </div>
  )
}

export { TdTitleTime, TdItem, TdNoAttr, Divider }
export type { TdItemButton }
