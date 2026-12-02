import { useEffect } from 'react'

let scrollLocks = 0

const lockBodyScroll = () => {
  const { body, documentElement } = document
  const scrollbarWidth = window.innerWidth - documentElement.clientWidth

  documentElement.style.overflow = 'hidden'
  documentElement.style.overscrollBehavior = 'none'
  if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`
}

const unlockBodyScroll = () => {
  const { body, documentElement } = document

  documentElement.style.overflow = ''
  documentElement.style.overscrollBehavior = ''
  body.style.paddingRight = ''
}

/**
 * @param active enquanto `true`, trava o scroll da página; travas empilhadas só liberam quando a última desativa
 */
const useScrollLock = (active: boolean) => {
  useEffect(() => {
    if (!active) return

    scrollLocks += 1
    if (scrollLocks === 1) lockBodyScroll()

    return () => {
      scrollLocks -= 1
      if (scrollLocks === 0) unlockBodyScroll()
    }
  }, [active])
}

export { useScrollLock }
