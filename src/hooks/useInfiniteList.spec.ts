import { act, renderHook, waitFor } from '@testing-library/react'
import { useInfiniteList } from './useInfiniteList'

const makeSource = (size: number) => {
  const all = Array.from({ length: size }, (_, i) => i)
  return jest.fn(async ({ offset, limit }: { offset: number; limit: number }) => ({
    data: all.slice(offset, offset + limit),
    info: { total: size }
  }))
}

describe('useInfiniteList', () => {
  it('carrega o primeiro trecho com offset 0 e o limit informado', async () => {
    const fetchPage = makeSource(250)
    const { result } = renderHook(() =>
      useInfiniteList(fetchPage, { chunkSize: 100 })
    )

    await waitFor(() => expect(result.current.items).toHaveLength(100))
    expect(fetchPage).toHaveBeenCalledTimes(1)
    expect(fetchPage).toHaveBeenCalledWith({ offset: 0, limit: 100 })
    expect(result.current.hasMore).toBe(true)
  })

  it('segue o offset a cada loadMore e para no fim', async () => {
    const fetchPage = makeSource(250)
    const { result } = renderHook(() =>
      useInfiniteList(fetchPage, { chunkSize: 100 })
    )
    await waitFor(() => expect(result.current.items).toHaveLength(100))

    act(() => result.current.loadMore())
    await waitFor(() => expect(result.current.items).toHaveLength(200))
    act(() => result.current.loadMore())
    await waitFor(() => expect(result.current.items).toHaveLength(250))

    expect(fetchPage).toHaveBeenLastCalledWith({ offset: 200, limit: 100 })
    expect(result.current.hasMore).toBe(false)

    act(() => result.current.loadMore())
    expect(fetchPage).toHaveBeenCalledTimes(3)
  })

  it('não dispara requests concorrentes para o mesmo trecho', async () => {
    const fetchPage = makeSource(250)
    const { result } = renderHook(() =>
      useInfiniteList(fetchPage, { chunkSize: 100 })
    )
    await waitFor(() => expect(result.current.items).toHaveLength(100))

    act(() => {
      result.current.loadMore()
      result.current.loadMore()
    })
    await waitFor(() => expect(result.current.items).toHaveLength(200))
    expect(fetchPage).toHaveBeenCalledTimes(2)
  })

  it('loadAll busca o restante e resolve com a lista inteira', async () => {
    const fetchPage = makeSource(250)
    const { result } = renderHook(() =>
      useInfiniteList(fetchPage, { chunkSize: 100 })
    )
    await waitFor(() => expect(result.current.items).toHaveLength(100))

    let all: number[] = []
    await act(async () => {
      all = await result.current.loadAll()
    })

    expect(all).toHaveLength(250)
    expect(result.current.hasMore).toBe(false)
    expect(fetchPage).toHaveBeenCalledTimes(3)
  })

  it('para a carga automática quando o request falha', async () => {
    const fetchPage = jest.fn().mockRejectedValue(new Error('falhou'))
    const { result } = renderHook(() =>
      useInfiniteList<number>(fetchPage, { chunkSize: 100 })
    )

    await waitFor(() => expect(result.current.hasMore).toBe(false))
    expect(result.current.loading).toBe(false)
    expect(result.current.items).toHaveLength(0)
  })
})
