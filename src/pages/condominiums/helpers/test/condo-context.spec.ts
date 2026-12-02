import { renderHook } from '@testing-library/react'
import { useGetAdminByCondo, useGetCondoById } from '@/services/condominiums'
import {
  useServicesCondoAdmin,
  useServicesCondoContext
} from '../condo-context'

jest.mock('@/services/condominiums', () => ({
  useGetAdminByCondo: jest.fn(),
  useGetCondoById: jest.fn()
}))

const setResponse = (condo?: object, isLoading = false) => {
  ;(useGetCondoById as jest.Mock).mockReturnValue({
    data: condo ? { data: [condo] } : undefined,
    isLoading,
    isValidating: false
  })
}

beforeEach(() => {
  jest.clearAllMocks()
  setResponse()
})

describe('useServicesCondoContext', () => {
  it('não deve buscar sem condomínio', () => {
    const { result } = renderHook(() => useServicesCondoContext(undefined))

    expect(useGetCondoById).toHaveBeenCalledWith(undefined, undefined, {
      enabled: false
    })
    expect(result.current).toMatchObject({
      condo: undefined,
      condoName: '',
      condoPlatform: undefined,
      loadingCondo: false
    })
  })

  it('deve devolver o nome formatado e a plataforma do condomínio', () => {
    setResponse({ id: 'condo-1', name: 'RESIDENCIAL ALFA', version: 'new' })

    const { result } = renderHook(() => useServicesCondoContext('condo-1'))

    expect(result.current.condoName).toBe('Residencial Alfa')
    expect(result.current.condoPlatform).toBe('new')
  })

  it('deve tratar o condomínio sem version como legado', () => {
    setResponse({ id: 'condo-1', name: 'ALFA' })

    const { result } = renderHook(() => useServicesCondoContext('condo-1'))

    expect(result.current.condoPlatform).toBe('legacy')
  })

  it('deve repassar o estado e respeitar o enabled da tela', () => {
    renderHook(() =>
      useServicesCondoContext('condo-1', '1', {
        enabled: false,
        revalidateOnFocus: false
      })
    )

    expect(useGetCondoById).toHaveBeenCalledWith('condo-1', '1', {
      enabled: false,
      revalidateOnFocus: false
    })
  })

  it('deve indicar a primeira carga só quando há condomínio', () => {
    setResponse(undefined, true)

    const { result } = renderHook(() => useServicesCondoContext('condo-1'))

    expect(result.current.loadingCondo).toBe(true)
  })
})

describe('useServicesCondoAdmin', () => {
  beforeEach(() => {
    ;(useGetAdminByCondo as jest.Mock).mockReturnValue({
      data: { userId: 'user-1' },
      isLoading: false
    })
  })

  it('deve devolver o administrador do condomínio', () => {
    const { result } = renderHook(() => useServicesCondoAdmin('condo-1'))

    expect(useGetAdminByCondo).toHaveBeenCalledWith('condo-1', {
      enabled: true
    })
    expect(result.current.adminData).toEqual({ userId: 'user-1' })
  })

  it('não deve buscar sem condomínio nem quando a tela desliga', () => {
    renderHook(() => useServicesCondoAdmin(undefined))
    renderHook(() => useServicesCondoAdmin('condo-1', { enabled: false }))

    expect(useGetAdminByCondo).toHaveBeenNthCalledWith(1, '', {
      enabled: false
    })
    expect(useGetAdminByCondo).toHaveBeenNthCalledWith(2, 'condo-1', {
      enabled: false
    })
  })
})
