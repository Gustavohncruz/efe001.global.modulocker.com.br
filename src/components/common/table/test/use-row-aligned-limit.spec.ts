import { act, renderHook } from '@testing-library/react'
import type { PaginationInfo } from '@/types/common'
import { useRowAlignedLimit } from '../use-row-aligned-limit'

const setActiveLimitFilter = jest.fn()
const setActiveOffsetFilter = jest.fn()
let activeFilters: { limit: number } | null = { limit: 20 }

jest.mock('@/contexts/filters-context', () => ({
  useListingFilters: () => {
    if (!activeFilters) throw new Error('fora do provider')
    return { activeFilters, setActiveLimitFilter, setActiveOffsetFilter }
  }
}))

class ResizeObserverStub {
  observe() {}
  disconnect() {}
}

interface Props {
  paginationInfo?: PaginationInfo
  loading?: boolean
}

const page = (limit: number): PaginationInfo =>
  ({ offset: 0, limit, total: 50 }) as PaginationInfo

const renderAligned = (initial: Props) => {
  const hook = renderHook(
    ({ paginationInfo, loading }: Props) =>
      useRowAlignedLimit({
        paginated: true,
        paginationInfo,
        baseSize: 20,
        pageSize: 20,
        loading
      }),
    { initialProps: initial }
  )
  act(() => hook.result.current.gridRef(document.createElement('div')))
  return hook
}

describe('useRowAlignedLimit', () => {
  beforeEach(() => {
    activeFilters = { limit: 20 }
    jest.clearAllMocks()
    global.ResizeObserver = ResizeObserverStub as never
    jest
      .spyOn(window, 'getComputedStyle')
      .mockReturnValue({ gridTemplateColumns: '1px 1px 1px' } as never)
  })

  it('pede o limite que completa a última linha e segura a página incompleta', () => {
    const { result } = renderAligned({ paginationInfo: page(20) })

    expect(setActiveLimitFilter).toHaveBeenCalledWith(21)
    expect(setActiveOffsetFilter).toHaveBeenCalledWith(0)
    expect(result.current.adjustingLimit).toBe(true)
  })

  it('continua segurando entre a troca do filtro e o início da requisição', () => {
    const { result, rerender } = renderAligned({ paginationInfo: page(20) })

    activeFilters = { limit: 21 }
    rerender({ paginationInfo: page(20), loading: false })

    expect(result.current.adjustingLimit).toBe(true)
  })

  it('solta quando a página com o limite novo chega', () => {
    const { result, rerender } = renderAligned({ paginationInfo: page(20) })

    activeFilters = { limit: 21 }
    rerender({ paginationInfo: page(20), loading: true })
    rerender({ paginationInfo: page(21), loading: false })

    expect(result.current.adjustingLimit).toBe(false)
  })

  it('solta quando o backend responde com outro limite', () => {
    const { result, rerender } = renderAligned({ paginationInfo: page(20) })

    activeFilters = { limit: 21 }
    rerender({ paginationInfo: page(20), loading: true })
    rerender({ paginationInfo: page(20), loading: false })

    expect(result.current.adjustingLimit).toBe(false)
  })

  it('não segura fora de um FiltersProvider', () => {
    activeFilters = null
    const { result } = renderAligned({ paginationInfo: page(20) })

    expect(result.current.adjustingLimit).toBe(false)
  })
})
