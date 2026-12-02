import type { FC, ReactNode } from 'react'
import classNames from 'classnames'
import { useTheme } from '@/theme'

const PageContent: FC<{ children?: ReactNode }> = ({ children }) => {
  const { theme, isMobile } = useTheme()
  return (
    <div
      className={classNames(
        // `isolate`: todo z-index usado dentro da página fica contido aqui, de
        // modo que nenhum conteúdo rolado passe por cima do cabeçalho fixo.
        'relative isolate flex flex-col px-2.5 pb-12 pt-2 rounded-bl-lg rounded-br-lg flex-1 gap-3',
        { 'px-4': !isMobile },
      )}
      style={{
        backgroundColor: theme.background.secondary,
        color: theme.text.primary,
      }}
    >
      {children}
    </div>
  )
}

export { PageContent }
