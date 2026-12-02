/* eslint-disable @typescript-eslint/no-explicit-any */

import { MemoryRouter } from 'react-router-dom'
import { fireEvent, render, screen } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import LegacyMaintenance from '../index'
import { toMaintenanceListParams } from '@/services/legacy/maintenance'
import { listItem } from './fixtures'

const mockNavigate = jest.fn()
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate
}))

jest.mock('@/components/wrappers-view', () => ({
  ContentWrapper: ({ children }: any) => <div>{children}</div>,
  PageContent: ({ children }: any) => <div>{children}</div>
}))

const mockList = jest.fn()
jest.mock('@/services/legacy', () => ({
  useGetLegacyMaintenanceModulockersService: (params: any) => mockList(params)
}))

const renderList = () =>
  render(
    <MemoryRouter initialEntries={['/legacy/maintenance']}>
      {appThemeWrapper(<LegacyMaintenance />)}
    </MemoryRouter>
  )

beforeEach(() => {
  jest.clearAllMocks()
  mockList.mockReturnValue({
    data: { data: [listItem], info: { total: 1, offset: 0, limit: 20 } },
    mutate: jest.fn(),
    isLoading: false,
    isValidating: false
  })
})

describe('Manutenção Cadastral — listagem', () => {
  it('mostra o MCM como "instalação : modulocker", o Protobuffer e nenhum rótulo Node', () => {
    renderList()

    expect(
      screen.getAllByText('CONDOMINIO ISLA : ISLA LAGO DOS PATOS').length
    ).toBeGreaterThan(0)
    expect(screen.getAllByText('PROTOBUFFER').length).toBeGreaterThan(0)
    expect(screen.queryByText('Node')).not.toBeInTheDocument()
  })

  it('o endereço termina com a cidade e não há coluna Cidade', () => {
    renderList()

    expect(
      screen.getAllByText(
        'RUA DAS FLORES, 10 - CENTRO · 01310-100 - SAO PAULO/SP'
      ).length
    ).toBeGreaterThan(0)
    expect(screen.queryByText('Cidade')).not.toBeInTheDocument()
  })

  it('o skeleton da carga traz os rótulos das colunas da listagem', () => {
    mockList.mockReturnValue({
      data: undefined,
      mutate: jest.fn(),
      isLoading: true,
      isValidating: false
    })
    renderList()

    expect(
      screen.queryByTestId('data-table-skeleton') ??
        screen.queryAllByTestId('custom-table-skeleton')[0]
    ).toBeInTheDocument()
    expect(screen.getAllByText('Protobuffer').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Endereço').length).toBeGreaterThan(0)
  })

  it('pagina pelo servidor com offset e limit', () => {
    renderList()

    expect(mockList).toHaveBeenCalledWith(
      expect.objectContaining({ offset: 0, limit: 20 })
    )
  })

  it('o clique na linha abre a ficha, guardando a origem', () => {
    renderList()

    fireEvent.click(
      screen.getAllByText('CONDOMINIO ISLA : ISLA LAGO DOS PATOS')[0]
    )

    expect(mockNavigate).toHaveBeenCalledWith(
      `/legacy/maintenance/${listItem.id}`,
      { state: { from: '/legacy/maintenance' } }
    )
  })

  it('a busca vai para a API como `search`', () => {
    expect(
      toMaintenanceListParams({
        offset: 0,
        limit: 20,
        'search[like]': ' isla '
      })
    ).toEqual({ offset: 0, limit: 20, search: 'isla' })
    expect(toMaintenanceListParams({ offset: 20, limit: 20 })).toEqual({
      offset: 20,
      limit: 20
    })
  })
})
