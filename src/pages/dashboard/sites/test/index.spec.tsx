/* eslint-disable @typescript-eslint/no-explicit-any */

import { BrowserRouter } from 'react-router-dom'
import { fireEvent, render, screen } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import Sites from '../index'
import {
  useServicesGetSiteCondominiums,
  useServicesGetSiteCondosModulockers,
  useServicesGetSiteInfo,
  useServicesGetSiteModulockerOptions,
} from '../services'
import type {
  ISiteDetailInfo,
  ISiteGeneralInfo,
  ISiteSetModulocker,
} from '../../types'

jest.mock('@/components/wrappers-view', () => ({
  ContentWrapper: ({ children, contentHeader }: any) => (
    <div>
      {contentHeader && <div>{contentHeader.title}</div>}
      {children}
    </div>
  ),
  PageContent: ({ children }: any) => <div>{children}</div>,
}))

// O SelectSheet real abre um bottom sheet; aqui basta um `select` que dispare
// `onChange` com o mesmo contrato (valor da opção).
jest.mock('@/components/common', () => {
  const actual = jest.requireActual('@/components/common')

  return {
    ...actual,
    Spinner: ({ active }: any) =>
      active ? <span data-testid="spinner" /> : null,
    RefreshButton: ({ onClick, loading }: any) => (
      <button
        data-testid="refresh-button"
        data-loading={loading}
        onClick={onClick}
      >
        Atualizar
      </button>
    ),
    SelectSheet: ({ value, options, onChange, sheetTitle }: any) => (
      <select
        data-testid={`select-${sheetTitle}`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option: any) => (
          <option key={option.value} value={option.value}>
            {option.title}
          </option>
        ))}
      </select>
    ),
  }
})

jest.mock('../services', () => ({
  useServicesGetSiteCondominiums: jest.fn(),
  useServicesGetSiteModulockerOptions: jest.fn(),
  useServicesGetSiteInfo: jest.fn(),
  useServicesGetSiteCondosModulockers: jest.fn(),
}))

const mockGetSiteInfo = jest.fn()

const mockCondominiums = [
  { id: 'condo-1', name: 'Condomínio Alpha', cnpj: '111', state: 'active' },
  { id: 'condo-2', name: 'Condomínio Beta', cnpj: '222', state: 'inactive' },
] as any[]

const mockSetModulockers: ISiteSetModulocker[] = [
  {
    id: 'ml-1',
    code: 'C1',
    description: 'Portaria',
    serialNumber: 'SN-001',
    condoId: 'condo-1',
    online: true,
    state: 'active',
  },
]

const mockGeneralInfo: ISiteGeneralInfo = {
  modulocker: { quantity: 42, info: { p: 1, m: 2, g: 3, gg: 4, foodBox: 5 } },
  online: 40,
  offline: 2,
  tampered: { quantity: 3, info: { p: 0, m: 0, g: 0, gg: 0 } },
  residents: 1500,
}

const mockDetailInfo: ISiteDetailInfo = {
  condoAddress: 'Rua A, 100 - São Paulo SP',
  modulocker: {
    modules: 4,
    boxes: 32,
    info: { p: 8, m: 8, g: 8, gg: 8, foodBox: 0 },
    online: true,
  },
  available: { quantity: 20, info: { p: 5, m: 5, g: 5, gg: 5 } },
  waitingPickup: { quantity: 10, info: { p: 3, m: 3, g: 2, gg: 2 } },
  expired: { quantity: 2, info: { p: 1, m: 1, g: 0, gg: 0 } },
  tampered: { quantity: 1, info: { p: 1, m: 0, g: 0, gg: 0 } },
  residents: 300,
}

const renderSites = () =>
  render(<BrowserRouter>{appThemeWrapper(<Sites />)}</BrowserRouter>)

const mockSiteInfo = (info: any, loading = false) =>
  (useServicesGetSiteInfo as jest.Mock).mockReturnValue({
    siteInfo: info,
    getSiteInfo: mockGetSiteInfo,
    loadingSiteInfo: loading,
  })

beforeEach(() => {
  jest.clearAllMocks()
  ;(useServicesGetSiteCondominiums as jest.Mock).mockReturnValue({
    condominiums: mockCondominiums,
    loadingCondominiums: false,
  })
  ;(useServicesGetSiteModulockerOptions as jest.Mock).mockReturnValue({
    setModulockers: mockSetModulockers,
    loadingSetModulockers: false,
  })
  ;(useServicesGetSiteCondosModulockers as jest.Mock).mockReturnValue({
    condosInfo: [],
    loadingCondosInfo: false,
  })
  mockSiteInfo(mockGeneralInfo)
})

describe('Sites', () => {
  describe('Renderização', () => {
    it('deve renderizar o título da página', () => {
      renderSites()
      expect(screen.getByText('Instalações')).toBeInTheDocument()
    })

    it('deve exibir os cards do parque quando nenhum condomínio está selecionado', () => {
      renderSites()
      expect(screen.getByText('Total de Modulocker')).toBeInTheDocument()
      expect(screen.getByText('42')).toBeInTheDocument()
      expect(screen.getByText('Online')).toBeInTheDocument()
      expect(screen.getByText('40')).toBeInTheDocument()
    })

    it('não deve exibir o seletor de modulocker sem condomínio selecionado', () => {
      renderSites()
      expect(
        screen.queryByTestId('select-Selecionar Modulocker'),
      ).not.toBeInTheDocument()
    })

    it('deve exibir o spinner enquanto carrega', () => {
      mockSiteInfo(undefined, true)
      renderSites()
      expect(screen.getByTestId('spinner')).toBeInTheDocument()
    })
  })

  describe('Condomínios inativos', () => {
    it('deve ocultar condomínios inativos por padrão', () => {
      renderSites()
      const select = screen.getByTestId('select-Selecionar Condomínio')
      expect(select).toHaveTextContent('Condomínio Alpha')
      expect(select).not.toHaveTextContent('Condomínio Beta')
    })

    it('deve exibir os inativos ao ligar o switch', () => {
      renderSites()
      fireEvent.click(screen.getByRole('switch'))
      expect(
        screen.getByTestId('select-Selecionar Condomínio'),
      ).toHaveTextContent('Condomínio Beta')
    })
  })

  describe('Seleção de escopo', () => {
    it('deve consultar o dashboard do condomínio selecionado', () => {
      renderSites()
      fireEvent.change(screen.getByTestId('select-Selecionar Condomínio'), {
        target: { value: 'condo-1' },
      })

      expect(useServicesGetSiteInfo).toHaveBeenLastCalledWith(
        'condo-1',
        undefined,
      )
    })

    it('deve consultar o dashboard do modulocker selecionado', () => {
      renderSites()
      fireEvent.change(screen.getByTestId('select-Selecionar Condomínio'), {
        target: { value: 'condo-1' },
      })
      fireEvent.change(screen.getByTestId('select-Selecionar Modulocker'), {
        target: { value: 'ml-1' },
      })

      expect(useServicesGetSiteInfo).toHaveBeenLastCalledWith(
        'condo-1',
        'ml-1',
      )
    })

    it('deve voltar para todos os modulockers ao trocar de condomínio', () => {
      renderSites()
      const condoSelect = screen.getByTestId('select-Selecionar Condomínio')

      fireEvent.change(condoSelect, { target: { value: 'condo-1' } })
      fireEvent.change(screen.getByTestId('select-Selecionar Modulocker'), {
        target: { value: 'ml-1' },
      })
      fireEvent.change(condoSelect, { target: { value: '' } })

      expect(useServicesGetSiteInfo).toHaveBeenLastCalledWith(
        undefined,
        undefined,
      )
    })
  })

  describe('Detalhe do condomínio', () => {
    beforeEach(() => mockSiteInfo(mockDetailInfo))

    it('deve exibir os cards de boxes e o endereço', () => {
      renderSites()
      expect(screen.getByText('Total de Armários/Boxes')).toBeInTheDocument()
      expect(screen.getByText('4/32')).toBeInTheDocument()
      expect(screen.getByText('Aguardando retirada')).toBeInTheDocument()
      expect(
        screen.getByText('Rua A, 100 - São Paulo SP'),
      ).toBeInTheDocument()
    })

    it('deve abrir o detalhamento por tamanho de box', () => {
      renderSites()
      fireEvent.click(screen.getAllByText('Detalhes')[0])

      // O título do modal repete o rótulo do card de onde ele foi aberto.
      expect(screen.getAllByText('Total de Armários/Boxes')).toHaveLength(2)
      expect(screen.getByText('GG')).toBeInTheDocument()
      expect(screen.getByText('Alimentos')).toBeInTheDocument()
    })
  })

  describe('Listagem de offline/violados', () => {
    it('deve abrir a lista de condomínios offline', () => {
      renderSites()
      fireEvent.click(screen.getAllByText('Listar')[0])

      expect(screen.getByText('Condomínios Offline')).toBeInTheDocument()
      expect(useServicesGetSiteCondosModulockers).toHaveBeenCalledWith(
        'offline',
        true,
      )
    })

    it('deve abrir a lista de condomínios violados', () => {
      renderSites()
      fireEvent.click(screen.getAllByText('Listar')[1])

      expect(screen.getByText('Condomínios Violados')).toBeInTheDocument()
      expect(useServicesGetSiteCondosModulockers).toHaveBeenCalledWith(
        'tampered',
        true,
      )
    })
  })

  describe('Atualização', () => {
    it('deve recarregar os dados ao clicar em atualizar', () => {
      renderSites()
      fireEvent.click(screen.getByTestId('refresh-button'))

      expect(mockGetSiteInfo).toHaveBeenCalledTimes(1)
    })
  })
})
