import { useEffect, useState } from 'react'

const TRANSITION_SWAP_MS = 50
const TRANSITION_CLOSE_MS = 150

export const useAnimatedViewer = <T extends string>(mode: T | null) => {
  const [visible, setVisible] = useState(false)
  const [content, setContent] = useState(mode)

  useEffect(() => {
    if (mode !== null) {
      const delay = content !== null ? TRANSITION_SWAP_MS : 0
      const timeout = setTimeout(() => {
        setVisible(false)
        setContent(mode)
        requestAnimationFrame(() => setVisible(true))
      }, delay)
      return () => clearTimeout(timeout)
    }

    const timeout = setTimeout(() => {
      setVisible(false)
      setContent(null)
    }, TRANSITION_CLOSE_MS)
    return () => clearTimeout(timeout)
  }, [mode])

  return { visible, content }
}
