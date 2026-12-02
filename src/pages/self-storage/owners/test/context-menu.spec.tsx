/* eslint-disable @typescript-eslint/no-explicit-any */

import { render, screen, fireEvent, act } from '@testing-library/react'
import { OwnersContextMenu } from '../components/context-menu'
import { useServiceOwners } from '../services'
import { useLoginStore } from '@/store'

const mockNavigate = jest.fn()
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
  useLocation: () => ({ pathname: '/guarda-volumes/list', search: '?offset=20' })
}))

jest.mock('@/components/common', () => ({
  RowOptions: ({ items }: any) => (
    <div data-testid="row-options">
      {items.map((item: any, i: number) => (
        <button key={i} data-testid={`option-${item.label}`} onClick={item.fn}>
          {item.label}
        </button>
      ))}
    </div>
  )
}))

jest.mock('../components/modal-add-owner', () => ({
  ModalAddOwner: ({ open }: any) =>
    open ? <div data-testid="modal-add-owner" /> : null
}))
jest.mock('../components/modal-add-admin', () => ({
  ModalAddAdmin: ({ open }: any) =>
    open ? <div data-testid="modal-add-admin" /> : null
}))
jest.mock('../components/modal-efipay-data', () => ({
  ModalEfiPayData: ({ open }: any) =>
    open ? <div data-testid="modal-efipay" /> : null
}))
jest.mock('../components/modal-sumup-data', () => ({
  ModalSumupData: ({ open }: any) =>
    open ? <div data-testid="modal-sumup" /> : null
}))

jest.mock('../services', () => ({
  useServiceOwners: jest.fn()
}))

jest.mock('@/store/login.store', () => ({
  useLoginStore: jest.fn()
}))

const mockGetProfile = jest.fn(() => Promise.resolve())
const mockGetOwnerPayment = jest.fn(() => Promise.resolve())
const mockGetSumupSettings = jest.fn(() => Promise.resolve())

const owner = { id: 'owner-1', name: 'Empresa A', state: 'active' } as any

const setAccountType = (type: string) => {
  ;(useLoginStore as jest.Mock).mockReturnValue({ currentAccount: { type } })
}

const renderMenu = () =>
  render(<OwnersContextMenu data={owner} refetch={jest.fn()} />)

beforeEach(() => {
  jest.clearAllMocks()
  setAccountType('backoffice')
  ;(useServiceOwners as jest.Mock).mockReturnValue({
    ownersLoading: false,
    sumupSettings: {},
    getSumupSettings: mockGetSumupSettings,
    profileData: [{ id: 'profile-1' }],
    getProfile: mockGetProfile,
    ownerPayment: {},
    getOwnerPayment: mockGetOwnerPayment
  })
})

describe('OwnersContextMenu', () => {
  describe('Opções por tipo de conta', () => {
    it('deve exibir todas as opções para backoffice', () => {
      setAccountType('backoffice')
      renderMenu()
      expect(screen.getByTestId('option-Editar')).toBeInTheDocument()
      expect(screen.getByTestId('option-Incluir Admin.')).toBeInTheDocument()
      expect(screen.getByTestId('option-Incluir Gestor')).toBeInTheDocument()
      expect(screen.getByTestId('option-Dados EfiPay')).toBeInTheDocument()
      expect(screen.getByTestId('option-Dados Sumup')).toBeInTheDocument()
    })

    it('deve exibir apenas Editar e Incluir Admin. para gvowner', () => {
      setAccountType('gvowner')
      renderMenu()
      expect(screen.getByTestId('option-Editar')).toBeInTheDocument()
      expect(screen.getByTestId('option-Incluir Admin.')).toBeInTheDocument()
      expect(screen.queryByTestId('option-Incluir Gestor')).not.toBeInTheDocument()
      expect(screen.queryByTestId('option-Dados EfiPay')).not.toBeInTheDocument()
      expect(screen.queryByTestId('option-Dados Sumup')).not.toBeInTheDocument()
    })

    it('não deve exibir Incluir Gestor para contas não-backoffice (ex: gvmanager)', () => {
      setAccountType('gvmanager')
      renderMenu()
      expect(screen.getByTestId('option-Editar')).toBeInTheDocument()
      expect(screen.getByTestId('option-Dados EfiPay')).toBeInTheDocument()
      expect(screen.getByTestId('option-Dados Sumup')).toBeInTheDocument()
      expect(screen.queryByTestId('option-Incluir Gestor')).not.toBeInTheDocument()
    })
  })

  describe('Ações', () => {
    it('deve navegar para edição ao clicar em Editar', () => {
      renderMenu()
      fireEvent.click(screen.getByTestId('option-Editar'))
      expect(mockNavigate).toHaveBeenCalledWith('owner-1', {
        state: { from: '/guarda-volumes/list?offset=20' }
      })
    })

    it('deve abrir o modal de admin ao clicar em Incluir Admin.', () => {
      renderMenu()
      fireEvent.click(screen.getByTestId('option-Incluir Admin.'))
      expect(screen.getByTestId('modal-add-admin')).toBeInTheDocument()
    })

    it('deve buscar perfil e abrir o modal de gestor ao clicar em Incluir Gestor', async () => {
      renderMenu()
      await act(async () => {
        fireEvent.click(screen.getByTestId('option-Incluir Gestor'))
      })
      expect(mockGetProfile).toHaveBeenCalledWith('gvowner')
      expect(screen.getByTestId('modal-add-owner')).toBeInTheDocument()
    })

    it('deve buscar pagamento e abrir o modal EfiPay ao clicar em Dados EfiPay', async () => {
      renderMenu()
      await act(async () => {
        fireEvent.click(screen.getByTestId('option-Dados EfiPay'))
      })
      expect(mockGetOwnerPayment).toHaveBeenCalledWith('owner-1')
      expect(screen.getByTestId('modal-efipay')).toBeInTheDocument()
    })

    it('deve buscar configurações e abrir o modal Sumup ao clicar em Dados Sumup', async () => {
      renderMenu()
      await act(async () => {
        fireEvent.click(screen.getByTestId('option-Dados Sumup'))
      })
      expect(mockGetSumupSettings).toHaveBeenCalledWith('owner-1')
      expect(screen.getByTestId('modal-sumup')).toBeInTheDocument()
    })
  })
})
