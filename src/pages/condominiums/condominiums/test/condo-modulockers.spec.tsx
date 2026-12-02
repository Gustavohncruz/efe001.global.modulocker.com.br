/* eslint-disable @typescript-eslint/no-explicit-any */

import { fireEvent, render, renderHook, screen } from '@testing-library/react'
import { useServicesCondoModulockers } from '../services'
import * as condoServices from '@/services/condominiums'
import { appThemeWrapper } from '@/theme'

const mockNavigate = jest.fn()

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate
}))

jest.mock('@/hooks/useOriginPath', () => ({
  useOriginPath: (path: string) => path,
  useCurrentPathWithFilters: () => '/condominiums/condominiums/edit/condo-1'
}))

jest.mock('@/services/condominiums', () => ({
  useGetModulockersByCondoService: jest.fn(),
  useGetCondoModulockerInfoBySerialService: jest.fn(),
  useGetDeviceBySerialService: jest.fn(),
  usePostCondoModulockerAddService: jest.fn(),
  usePostCondoModulockerRemoveService: jest.fn(),
  usePutCondoModulockerInfoService: jest.fn(),
  usePutModulocker: jest.fn()
}))

const mutation = (fn: jest.Mock) => ({ mutate: fn, isLoading: false })

const getInfo = jest.fn()
const getDevice = jest.fn()
const postAdd = jest.fn(async () => ({}))
const postRemove = jest.fn(async () => ({}))
const putInfo = jest.fn(async () => ({}))
const putDevice = jest.fn(async () => ({}))

const linked = {
  id: 'ml-1',
  serialNumber: '0BEAA641040592',
  description: 'TORRE A',
  state: 'active',
  connState: 'activeOnScan'
}

beforeEach(() => {
  jest.clearAllMocks()
  const services = condoServices as any
  services.useGetModulockersByCondoService.mockReturnValue({
    data: [linked],
    isLoading: false,
    isValidating: false,
    mutate: jest.fn()
  })
  services.useGetCondoModulockerInfoBySerialService.mockReturnValue(mutation(getInfo))
  services.useGetDeviceBySerialService.mockReturnValue(mutation(getDevice))
  services.usePostCondoModulockerAddService.mockReturnValue(mutation(postAdd))
  services.usePostCondoModulockerRemoveService.mockReturnValue(mutation(postRemove))
  services.usePutCondoModulockerInfoService.mockReturnValue(mutation(putInfo))
  services.usePutModulocker.mockReturnValue(mutation(putDevice))
})

describe('useServicesCondoModulockers — plataforma nova', () => {
  const device = {
    id: 'dev-1',
    description: 'TORRE A',
    mlGroup: { ownerId: 'outro-condo' }
  }

  it('vincula gravando o condomínio como owner do device', async () => {
    getDevice.mockResolvedValue({ data: [device] })
    const { result } = renderHook(() =>
      useServicesCondoModulockers('condo-1', 'new')
    )

    await result.current.linkModulocker('0BEAA641040592')

    expect(getDevice).toHaveBeenCalledWith('0BEAA641040592')
    expect(putDevice).toHaveBeenCalledWith({
      id: 'dev-1',
      description: 'TORRE A',
      ownerId: 'condo-1'
    })
    expect(postAdd).not.toHaveBeenCalled()
  })

  it('remove mandando ownerId nulo', async () => {
    getDevice.mockResolvedValue({ data: [device] })
    const { result } = renderHook(() =>
      useServicesCondoModulockers('condo-1', 'new')
    )

    await result.current.unlinkModulocker(linked as any)

    expect(putDevice).toHaveBeenCalledWith({
      id: 'dev-1',
      description: 'TORRE A',
      ownerId: null
    })
    expect(postRemove).not.toHaveBeenCalled()
  })

  it('recusa o serial que já é deste condomínio', async () => {
    getDevice.mockResolvedValue({
      data: [{ ...device, mlGroup: { ownerId: 'condo-1' } }]
    })
    const { result } = renderHook(() =>
      useServicesCondoModulockers('condo-1', 'new')
    )

    await expect(result.current.linkModulocker('0BEAA641040592')).rejects.toThrow(
      'já está vinculado'
    )
    expect(putDevice).not.toHaveBeenCalled()
  })
})

describe('useServicesCondoModulockers — legado', () => {
  it('vincula pela tabela do ews034', async () => {
    getInfo.mockResolvedValue({ data: [{ ...linked, id: 'ml-9', condo: null }] })
    const { result } = renderHook(() =>
      useServicesCondoModulockers('condo-1', 'legacy')
    )

    await result.current.linkModulocker('0BEAA641040592')

    expect(postAdd).toHaveBeenCalledWith({ id: 'ml-9', condo: 'condo-1' })
    expect(putDevice).not.toHaveBeenCalled()
  })

  it('edita a descrição e remove pelo ews034', async () => {
    const { result } = renderHook(() =>
      useServicesCondoModulockers('condo-1', 'legacy')
    )

    await result.current.updateModulocker(linked as any, 'hall')
    await result.current.unlinkModulocker(linked as any)

    expect(putInfo).toHaveBeenCalledWith({ id: 'ml-1', description: 'HALL' })
    expect(postRemove).toHaveBeenCalledWith({ id: 'ml-1', condo: 'condo-1' })
    expect(getDevice).not.toHaveBeenCalled()
  })
})

describe('CondoModulockers', () => {
  const renderSection = async (platform: 'new' | 'legacy') => {
    const { CondoModulockers } = await import('../components/condo-modulockers')
    render(
      appThemeWrapper(<CondoModulockers condoId="condo-1" platform={platform} />)
    )
  }

  it.each([
    ['new', '/condominiums/controlpanel/0BEAA641040592'],
    ['legacy', '/legacy/modulocker/controlpanel/0BEAA641040592']
  ] as const)(
    'clicar na linha abre o painel da versão %s',
    async (platform, path) => {
      await renderSection(platform)

      fireEvent.click(screen.getByText('0BEAA641040592'))

      expect(mockNavigate).toHaveBeenCalledWith(path, {
        state: { from: '/condominiums/condominiums/edit/condo-1' }
      })
    }
  )
})
