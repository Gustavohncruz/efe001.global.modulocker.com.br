import { useEffect, useState, type FC } from 'react'
import { IconArrowUp } from '@tabler/icons-react'
import classNames from 'classnames'
import { useTheme } from '@/theme'
import { Overlay } from './overlay'

interface ScrollToTopButtonProps {
  offset?: number
}

/**
 * @param offset rolagem vertical, em pixels, a partir da qual o botão aparece
 */
const ScrollToTopButton: FC<ScrollToTopButtonProps> = ({ offset = 240 }) => {
  const [visible, setVisible] = useState(false)

  const { theme, isMobile } = useTheme()

  useEffect(() => {
    const handleScroll = () => setVisible(window.scrollY > offset)

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => window.removeEventListener('scroll', handleScroll)
  }, [offset])

  return (
    <Overlay
      open={visible}
      layer="drawer"
      lockScroll={false}
      backdropClassName={null}
      className={classNames(
        'items-end justify-end pointer-events-none',
        isMobile ? 'p-4' : 'p-6'
      )}
    >
      <button
        type="button"
        aria-label="Voltar ao topo"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="pointer-events-auto cursor-pointer rounded-full border-none p-3 shadow-lg outline-none transition-transform duration-200 hover:scale-110 active:scale-95"
        style={{ backgroundColor: theme.decoration.main, color: '#ffffff' }}
      >
        <IconArrowUp size={isMobile ? 20 : 24} />
      </button>
    </Overlay>
  )
}

export { ScrollToTopButton }
