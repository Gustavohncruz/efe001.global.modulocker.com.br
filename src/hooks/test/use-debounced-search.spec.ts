import { act, renderHook } from '@testing-library/react'
import { SEARCH_DEBOUNCE, useDebouncedSearch } from '@/hooks/useDebouncedSearch'

type Props = { filters: object; enabled?: boolean; search: () => void }

const render = (initial: Props) =>
  renderHook(
    ({ filters, enabled, search }: Props) =>
      useDebouncedSearch(search, [filters], enabled),
    { initialProps: initial }
  )

beforeEach(() => jest.useFakeTimers())
afterEach(() => jest.useRealTimers())

describe('useDebouncedSearch', () => {
  it('deve buscar só depois do atraso', () => {
    const search = jest.fn()
    render({ filters: {}, search })

    act(() => jest.advanceTimersByTime(SEARCH_DEBOUNCE - 1))
    expect(search).not.toHaveBeenCalled()

    act(() => jest.advanceTimersByTime(1))
    expect(search).toHaveBeenCalledTimes(1)
  })

  it('deve buscar uma vez só quando os filtros mudam em sequência', () => {
    const search = jest.fn()
    const { rerender } = render({ filters: {}, search })

    rerender({ filters: { a: 1 }, search })
    rerender({ filters: { a: 2 }, search })
    act(() => jest.advanceTimersByTime(SEARCH_DEBOUNCE))

    expect(search).toHaveBeenCalledTimes(1)
  })

  it('não deve buscar de novo quando só a função muda', () => {
    const filters = {}
    const search = jest.fn()
    const { rerender } = render({ filters, search })
    act(() => jest.advanceTimersByTime(SEARCH_DEBOUNCE))

    const next = jest.fn()
    rerender({ filters, search: next })
    act(() => jest.advanceTimersByTime(SEARCH_DEBOUNCE))

    expect(search).toHaveBeenCalledTimes(1)
    expect(next).not.toHaveBeenCalled()
  })

  it('deve usar a versão mais recente da busca', () => {
    const search = jest.fn()
    const next = jest.fn()
    const { rerender } = render({ filters: {}, search })

    rerender({ filters: { a: 1 }, search: next })
    act(() => jest.advanceTimersByTime(SEARCH_DEBOUNCE))

    expect(search).not.toHaveBeenCalled()
    expect(next).toHaveBeenCalledTimes(1)
  })

  it('deve esperar o enabled e buscar quando ele liga', () => {
    const filters = {}
    const search = jest.fn()
    const { rerender } = render({ filters, enabled: false, search })
    act(() => jest.advanceTimersByTime(SEARCH_DEBOUNCE))
    expect(search).not.toHaveBeenCalled()

    rerender({ filters, enabled: true, search })
    act(() => jest.advanceTimersByTime(SEARCH_DEBOUNCE))
    expect(search).toHaveBeenCalledTimes(1)
  })
})
