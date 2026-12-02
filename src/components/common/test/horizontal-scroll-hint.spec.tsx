import { fireEvent, render, screen } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import { HorizontalScrollHint } from '../horizontal-scroll-hint'

beforeAll(() => {
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver
})

const renderStrip = (wheel: boolean) => {
  render(
    appThemeWrapper(
      <HorizontalScrollHint wheel={wheel}>
        <div data-testid="content" />
      </HorizontalScrollHint>
    )
  )
  const el = screen.getByTestId('content').parentElement as HTMLElement
  Object.defineProperty(el, 'scrollWidth', { value: 1000 })
  Object.defineProperty(el, 'clientWidth', { value: 300 })
  return el
}

describe('HorizontalScrollHint', () => {
  it('com wheel, a roda do mouse rola na horizontal sem rolar a página', () => {
    const el = renderStrip(true)

    const notCanceled = fireEvent.wheel(el, { deltaY: 120 })

    expect(el.scrollLeft).toBe(120)
    expect(notCanceled).toBe(false)
  })

  it('sem wheel, a roda do mouse segue rolando a página', () => {
    const el = renderStrip(false)

    const notCanceled = fireEvent.wheel(el, { deltaY: 120 })

    expect(el.scrollLeft).toBe(0)
    expect(notCanceled).toBe(true)
  })
})
