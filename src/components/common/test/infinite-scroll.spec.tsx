import { act, render } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import { InfiniteScroll } from '../infinite-scroll'

type Callback = (entries: { isIntersecting: boolean }[]) => void

interface ObserverEntry {
  callback: Callback
  disconnected: boolean
  root?: Element | Document | null
}

const observers: ObserverEntry[] = []

beforeEach(() => {
  observers.length = 0
  window.IntersectionObserver = class {
    private readonly entry: ObserverEntry

    constructor(callback: Callback, options?: IntersectionObserverInit) {
      this.entry = { callback, disconnected: false, root: options?.root }
      observers.push(this.entry)
    }

    observe() {}

    disconnect() {
      this.entry.disconnected = true
    }
  } as unknown as typeof IntersectionObserver
})

const intersect = () =>
  act(() => observers.at(-1)?.callback([{ isIntersecting: true }]))

describe('InfiniteScroll', () => {
  it('observa dentro do container informado, para a margem valer nele', () => {
    const root = document.createElement('div')

    render(
      appThemeWrapper(
        <InfiniteScroll
          hasMore
          onLoadMore={jest.fn()}
          rootRef={{ current: root }}
        >
          <span>a</span>
        </InfiniteScroll>
      )
    )

    expect(observers[0].root).toBe(root)
  })

  it('volta a observar quando a lista muda sem a sentinela sair da tela', () => {
    const onLoadMore = jest.fn()
    const { rerender } = render(
      appThemeWrapper(
        <InfiniteScroll hasMore onLoadMore={onLoadMore}>
          <span>a</span>
        </InfiniteScroll>
      )
    )

    intersect()
    expect(onLoadMore).toHaveBeenCalledTimes(1)

    rerender(
      appThemeWrapper(
        <InfiniteScroll hasMore onLoadMore={onLoadMore}>
          <span>a</span>
        </InfiniteScroll>
      )
    )

    expect(observers).toHaveLength(2)
    expect(observers[0].disconnected).toBe(true)

    intersect()
    expect(onLoadMore).toHaveBeenCalledTimes(2)
  })

  it('não pede mais enquanto carrega nem depois do fim', () => {
    const onLoadMore = jest.fn()
    const { rerender } = render(
      appThemeWrapper(
        <InfiniteScroll hasMore loading onLoadMore={onLoadMore}>
          <span>a</span>
        </InfiniteScroll>
      )
    )

    intersect()
    expect(onLoadMore).not.toHaveBeenCalled()

    const created = observers.length
    rerender(
      appThemeWrapper(
        <InfiniteScroll hasMore={false} onLoadMore={onLoadMore}>
          <span>a</span>
        </InfiniteScroll>
      )
    )

    expect(observers).toHaveLength(created)
    expect(onLoadMore).not.toHaveBeenCalled()
  })
})
