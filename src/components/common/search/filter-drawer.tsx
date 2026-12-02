import type { FC, ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { IconX } from '@tabler/icons-react'
import { useTheme } from '@/theme'
import { Button } from '@/components/form/button'
import { IconButton } from '../icon-button'
import { useScrollLock } from '@/hooks/useScrollLock'
import { OVERLAY_LAYERS } from '../overlay'

interface FilterDrawerProps {
  isOpen: boolean
  children?: ReactNode
  toggle: () => void
  onReset: () => void
  onSubmit: () => void
}

const FilterDrawer: FC<FilterDrawerProps> = ({
  isOpen,
  children,
  toggle,
  onReset,
  onSubmit,
}) => {
  const { theme } = useTheme()

  useScrollLock(isOpen)

  // Renderizado em portal no body: o container da página usa `isolate`, o que
  // prenderia o overlay e o drawer naquele stacking context e deixaria o
  // cabeçalho sticky por cima da camada escurecida.
  return createPortal(
    <>
      <div
        className={`fixed inset-0 touch-none overscroll-none bg-black/40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
        style={{ zIndex: OVERLAY_LAYERS.drawer }}
        onClick={toggle}
      />

      <div
        className={`fixed right-0 top-0 flex h-full w-3/4 flex-col sm:w-auto sm:min-w-[25%] sm:max-w-[80%] shadow-xl transition-transform duration-300 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
        style={{
          backgroundColor: theme.background.secondary,
          zIndex: OVERLAY_LAYERS.drawer,
        }}
      >
        <div
          className="flex items-center justify-between px-5 py-4"
          style={{ borderBottom: `1px solid ${theme.border.secondary}` }}
        >
          <h2
            className="text-lg font-semibold"
            style={{ color: theme.text.primary }}
          >
            Filtros
          </h2>
          <IconButton onClick={toggle}>
            <IconX size={20} color={theme.text.primary} />
          </IconButton>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>

        <div
          className="flex justify-end gap-3 px-5 py-4"
          style={{ borderTop: `1px solid ${theme.border.secondary}` }}
        >
          <Button label="Limpar" variant="outline" onClick={onReset} />
          <Button label="Filtrar" variant="primary" onClick={onSubmit} />
        </div>
      </div>
    </>,
    document.body
  )
}

export { FilterDrawer }
