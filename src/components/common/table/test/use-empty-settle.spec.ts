import { act, renderHook } from '@testing-library/react'
import { EMPTY_SETTLE_MS, useEmptySettle } from '../use-empty-settle'

type Props = { loading?: boolean; fetching: boolean; empty: boolean }

describe('useEmptySettle', () => {
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => jest.useRealTimers())

  it('segura o vazio por um instante depois que a requisição termina', () => {
    const { result, rerender } = renderHook(
      (props: Props) => useEmptySettle(props),
      { initialProps: { loading: true, fetching: true, empty: true } }
    )

    rerender({ loading: false, fetching: false, empty: true })
    expect(result.current).toBe(true)

    act(() => jest.advanceTimersByTime(EMPTY_SETTLE_MS))
    expect(result.current).toBe(false)
  })

  it('não mostra o vazio no intervalo entre duas buscas', () => {
    const { result, rerender } = renderHook(
      (props: Props) => useEmptySettle(props),
      { initialProps: { loading: true, fetching: true, empty: true } }
    )

    rerender({ loading: false, fetching: false, empty: true })
    act(() => jest.advanceTimersByTime(EMPTY_SETTLE_MS - 100))
    rerender({ loading: true, fetching: true, empty: true })
    rerender({ loading: false, fetching: false, empty: true })
    act(() => jest.advanceTimersByTime(EMPTY_SETTLE_MS - 100))

    expect(result.current).toBe(true)
  })

  it('volta a segurar o vazio após uma nova busca', () => {
    const { result, rerender } = renderHook(
      (props: Props) => useEmptySettle(props),
      { initialProps: { loading: false, fetching: false, empty: true } }
    )

    act(() => jest.advanceTimersByTime(EMPTY_SETTLE_MS))
    expect(result.current).toBe(false)

    rerender({ loading: true, fetching: true, empty: true })
    rerender({ loading: false, fetching: false, empty: true })
    expect(result.current).toBe(true)
  })

  it('não segura lista com registros nem lista estática', () => {
    const withRows = renderHook(() =>
      useEmptySettle({ loading: false, fetching: false, empty: false })
    )
    const staticList = renderHook(() =>
      useEmptySettle({ fetching: false, empty: true })
    )

    expect(withRows.result.current).toBe(false)
    expect(staticList.result.current).toBe(false)
  })
})
