import { useEffect, useRef, useState, type ReactNode } from 'react'
import { IconX } from '@tabler/icons-react'
import { useTheme } from '@/theme'
import { IconButton } from './icon-button'
import { Overlay } from './overlay'

const ANIMATION_MS = 250

interface FullScreenModalProps {
  open: boolean
  title: string
  children: ReactNode
  onClose: () => void
}

/**
 * @param open controla montagem e a transição de entrada/saída
 * @param title texto do cabeçalho, único conteúdo ao lado do botão de fechar
 * @param children ocupa a altura restante da tela sem rolagem; quem precisa
 * rolar (lista, log, tabela) rola dentro de si com `min-h-0 flex-1`
 */
const FullScreenModal = ({
  open,
  title,
  children,
  onClose
}: FullScreenModalProps) => {
  const { theme } = useTheme()
  const [mounted, setMounted] = useState(open)
  const [visible, setVisible] = useState(false)
  const frameRef = useRef<number>(null)

  useEffect(() => {
    if (open) {
      const timeout = setTimeout(() => setMounted(true), 0)
      return () => clearTimeout(timeout)
    }

    const hideTimer = setTimeout(() => setVisible(false), 0)
    const unmountTimer = setTimeout(() => setMounted(false), ANIMATION_MS)

    return () => {
      clearTimeout(hideTimer)
      clearTimeout(unmountTimer)
    }
  }, [open])

  useEffect(() => {
    if (!mounted || !open) return

    const outer = requestAnimationFrame(() => {
      const inner = requestAnimationFrame(() => setVisible(true))
      frameRef.current = inner
    })
    frameRef.current = outer

    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current)
    }
  }, [mounted, open])

  useEffect(() => {
    if (!open) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  return (
    <Overlay
      open={mounted}
      layer="modal"
      className="items-stretch justify-stretch"
      backdropClassName="bg-black/50 transition-opacity duration-300"
      backdropStyle={{ opacity: visible ? 1 : 0 }}
    >
      <div
        className="relative flex h-full w-full flex-col overflow-hidden"
        style={{
          backgroundColor: theme.background.secondary,
          opacity: visible ? 1 : 0,
          transform: visible ? 'scale(1)' : 'scale(0.98)',
          transition: `opacity ${ANIMATION_MS}ms ease, transform ${ANIMATION_MS}ms ease`
        }}
      >
        <div className="flex items-center justify-between gap-4 px-5 pt-5">
          <h2
            className="truncate text-lg font-semibold"
            style={{ color: theme.text.primary }}
          >
            {title}
          </h2>
          <IconButton onClick={onClose}>
            <IconX size={20} color={theme.text.primary} />
          </IconButton>
        </div>

        <hr
          className="mx-5 my-4"
          style={{ borderColor: theme.border.secondary }}
        />

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-5 pb-5">
          {children}
        </div>
      </div>
    </Overlay>
  )
}

export { FullScreenModal }
