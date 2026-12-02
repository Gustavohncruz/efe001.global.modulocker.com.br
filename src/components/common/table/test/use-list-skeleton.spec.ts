import { renderHook } from '@testing-library/react'
import type { PaginationInfo } from '@/types/common'
import { useListSkeleton } from '../use-list-skeleton'

const info = { offset: 0, limit: 20, total: 50 } as PaginationInfo

describe('useListSkeleton', () => {
  it('mostra o skeleton e esconde o rodapé durante a requisição', () => {
    const { result } = renderHook(() =>
      useListSkeleton({ loading: true, rowCount: 20, paginationInfo: info })
    )

    expect(result.current.showSkeleton).toBe(true)
    expect(result.current.fetching).toBe(true)
  })

  it('soma a espera própria do componente ao loading', () => {
    const { result } = renderHook(() =>
      useListSkeleton({
        loading: false,
        rowCount: 20,
        paginationInfo: info,
        holding: true
      })
    )

    expect(result.current.showSkeleton).toBe(true)
    expect(result.current.fetching).toBe(true)
  })

  it('mostra o conteúdo quando nada está pendente', () => {
    const { result } = renderHook(() =>
      useListSkeleton({ loading: false, rowCount: 20, paginationInfo: info })
    )

    expect(result.current.showSkeleton).toBe(false)
    expect(result.current.fetching).toBe(false)
  })

  it('espera a primeira resposta sem esconder o rodapé por isso', () => {
    const { result } = renderHook(() =>
      useListSkeleton({ loading: false, rowCount: 0 })
    )

    expect(result.current.showSkeleton).toBe(true)
    expect(result.current.fetching).toBe(false)
  })

  it('não mostra o vazio entre o fim de uma busca e o início da seguinte', () => {
    const { result, rerender } = renderHook(
      ({ loading }) => useListSkeleton({ loading, rowCount: 0 }),
      { initialProps: { loading: true } }
    )

    rerender({ loading: false })

    expect(result.current.showSkeleton).toBe(true)
    expect(result.current.fetching).toBe(false)
  })
})
