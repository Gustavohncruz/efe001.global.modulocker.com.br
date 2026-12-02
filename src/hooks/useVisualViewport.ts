import { useEffect, useState } from 'react'

interface VisualViewportState {
  height: number
  keyboardInset: number
}

const readViewport = (): VisualViewportState => {
  const viewport = window.visualViewport
  if (!viewport) return { height: window.innerHeight, keyboardInset: 0 }

  const inset = window.innerHeight - (viewport.height + viewport.offsetTop)
  return { height: viewport.height, keyboardInset: Math.max(0, Math.round(inset)) }
}

/**
 * @param active só observa o viewport enquanto `true`; inativo devolve o estado inicial sem listeners
 * @returns altura do viewport visível e o quanto o teclado virtual cobre da parte inferior da tela (0 quando fechado)
 */
const useVisualViewport = (active = true): VisualViewportState => {
  const [state, setState] = useState<VisualViewportState>(readViewport)

  useEffect(() => {
    const viewport = window.visualViewport
    if (!active || !viewport) return

    const update = () => setState(readViewport())
    update()

    viewport.addEventListener('resize', update)
    viewport.addEventListener('scroll', update)

    return () => {
      viewport.removeEventListener('resize', update)
      viewport.removeEventListener('scroll', update)
      setState(readViewport())
    }
  }, [active])

  return state
}

export { useVisualViewport }
export type { VisualViewportState }
