/* eslint-disable @typescript-eslint/no-explicit-any */

import { act, fireEvent, render, screen } from '@testing-library/react'
import { CondominiumsContextMenu } from '../components/context-menu'
import { useCondominiumsActions } from '../services'
import { useLoginStore } from '@/store'
import type { ICondoCardData } from '../../types'

const mockNavigate = jest.fn()
const LIST_LOCATION = {
  pathname: '/condominiums/condominiums',
  search: '?state=active&offset=0'
}

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
  useLocation: () => LIST_LOCATION
}))

const originState = {
  state: { from: '/condominiums/condominiums?state=active&offset=0' }
}

jest.mock('@/components/common', () => ({
  Modal: ({
    open,
    title,
    text,
    confirmText,
    onConfirm,
    onClose,
    loading
  }: any) =>
    open ? (
      <div data-testid={`modal-${title}`} data-loading={loading}>
        <span>{text}</span>
        <button data-testid={`confirm-${title}`} onClick={onConfirm}>
          {confirmText}
        </button>
        <button data-testid={`close-${title}`} onClick={onClose}>
          Cancelar
        </button>
      </div>
    ) : null,
  RowOptions: ({ items }: any) => (
    <div data-testid="row-options" data-count={items.length}>
      {items.map((item: any, i: number) => (
        <button key={i} data-testid={`option-${item.label}`} onClick={item.fn}>
          {item.label}
        </button>
      ))}
    </div>
  )
}))

jest.mock('../components/activation-journey-modal', () => ({
  ActivationJourneyModal: ({ open, condoId }: any) =>
    open ? <div data-testid="journey-modal" data-condo={condoId} /> : null
}))

jest.mock('../components/scan-modulockers-modal', () => ({
  ScanModulockersModal: ({ open, condoId }: any) =>
    open ? <div data-testid="scan-modal" data-condo={condoId} /> : null
}))

jest.mock('../components/modal-condo-location', () => ({
  ModalCondoLocation: ({ open, condoId }: any) =>
    open ? <div data-testid="location-modal" data-condo={condoId} /> : null
}))

jest.mock('../components/modal-resident-enroll-mode', () => ({
  ModalResidentEnrollMode: ({ open, condoId }: any) =>
    open ? <div data-testid="enroll-mode-modal" data-condo={condoId} /> : null
}))

jest.mock('@/store/login.store', () => ({
  useLoginStore: jest.fn()
}))

jest.mock('../services', () => ({
  useCondominiumsActions: jest.fn()
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { promise: jest.fn((promise: Promise<any>) => promise) }
}))

const mockPostCondoActivate = jest.fn(() => Promise.resolve())
const mockDeleteCondoInactivate = jest.fn(() => Promise.resolve())
const mockPostCondoActivateInstallation = jest.fn(() => Promise.resolve())
const mockPostCondoVersion = jest.fn(() => Promise.resolve())
const mockRefetch = jest.fn()

const baseCondo: ICondoCardData = {
  id: 'condo-1',
  name: 'Condomínio Alfa',
  state: 'active',
  activated: false,
  agentsCount: 1,
  modulockersCount: 1
}

const setAccountType = (type: string) => {
  ;(useLoginStore as unknown as jest.Mock).mockReturnValue({
    currentAccount: { type }
  })
}

const setActions = (overrides: Record<string, unknown> = {}) => {
  ;(useCondominiumsActions as jest.Mock).mockReturnValue({
    postCondoActivate: mockPostCondoActivate,
    loadingActivate: false,
    deleteCondoInactivate: mockDeleteCondoInactivate,
    loadingInactivate: false,
    postCondoActivateInstallation: mockPostCondoActivateInstallation,
    loadingActivateInstallation: false,
    postCondoVersion: mockPostCondoVersion,
    loadingVersion: false,
    ...overrides
  })
}

const renderMenu = (
  data: Partial<ICondoCardData> = {},
  transactionsOnly?: boolean
) =>
  render(
    <CondominiumsContextMenu
      data={{ ...baseCondo, ...data }}
      refetch={mockRefetch}
      transactionsOnly={transactionsOnly}
    />
  )

beforeEach(() => {
  jest.clearAllMocks()
  setAccountType('backoffice')
  setActions()
})

describe('CondominiumsContextMenu — itens do menu', () => {
  it('deve navegar para a edição do condomínio', () => {
    renderMenu()
    fireEvent.click(screen.getByTestId('option-Editar'))
    expect(mockNavigate).toHaveBeenCalledWith(
      '/condominiums/condominiums/edit/condo-1/0',
      originState
    )
  })

  it('deve levar o índice do estado inativo na edição', () => {
    renderMenu({ state: 'inactive' })
    fireEvent.click(screen.getByTestId('option-Editar'))
    expect(mockNavigate).toHaveBeenCalledWith(
      '/condominiums/condominiums/edit/condo-1/1',
      originState
    )
  })

  it('deve navegar para os agentes do condomínio', () => {
    renderMenu()
    fireEvent.click(screen.getByTestId('option-Agentes'))
    expect(mockNavigate).toHaveBeenCalledWith(
      '/condominiums/condominiums/agents/condo-1',
      originState
    )
  })

  it('deve navegar para os complementos do condomínio', () => {
    renderMenu()
    fireEvent.click(screen.getByTestId('option-Complementos'))
    expect(mockNavigate).toHaveBeenCalledWith(
      '/condominiums/condominiums/complements/condo-1',
      originState
    )
  })

  it('deve navegar para a distribuição de unidades do condomínio da plataforma nova', () => {
    renderMenu({ version: 'new' })
    fireEvent.click(screen.getByTestId('option-Distribuição Unidades'))
    expect(mockNavigate).toHaveBeenCalledWith(
      '/condominiums/condominiums/unit-distribution/condo-1',
      originState
    )
  })

  it('deve esconder a distribuição de unidades e as categorias do síndico', () => {
    setAccountType('condomanager')
    renderMenu({ version: 'new' })
    expect(
      screen.queryByTestId('option-Distribuição Unidades')
    ).not.toBeInTheDocument()
    expect(
      screen.queryByTestId('option-Categorias Condomínio')
    ).not.toBeInTheDocument()
  })

  /** O legado recebe todas as unidades; a distribuição não vale para ele. */
  it('deve esconder a distribuição de unidades no condomínio legado', () => {
    renderMenu({ version: 'legacy' })
    expect(
      screen.queryByTestId('option-Distribuição Unidades')
    ).not.toBeInTheDocument()
  })

  it('deve navegar para as categorias do condomínio da plataforma nova', () => {
    renderMenu({ version: 'new' })
    fireEvent.click(screen.getByTestId('option-Categorias Condomínio'))
    expect(mockNavigate).toHaveBeenCalledWith(
      '/condominiums/condominiums/delivery-categories/condo-1',
      originState
    )
  })

  it('deve esconder as categorias no condomínio legado', () => {
    renderMenu({ version: 'legacy' })
    expect(
      screen.queryByTestId('option-Categorias Condomínio')
    ).not.toBeInTheDocument()
  })

  it('deve navegar para os destinatários do condomínio', () => {
    renderMenu()
    fireEvent.click(screen.getByTestId('option-Destinatários'))
    expect(mockNavigate).toHaveBeenCalledWith(
      '/condominiums/condominiums/residents/condo-1',
      originState
    )
  })

  it('deve navegar para as encomendas do condomínio', () => {
    renderMenu({ version: 'new' })
    fireEvent.click(screen.getByTestId('option-Encomendas'))
    expect(mockNavigate).toHaveBeenCalledWith(
      '/condominiums/condominiums/transactions/condo-1',
      originState
    )
  })

  it('deve navegar para o dashboard novo quando o condomínio é da plataforma nova', () => {
    renderMenu({ version: 'new' })
    fireEvent.click(screen.getByTestId('option-Dashboard'))
    expect(mockNavigate).toHaveBeenCalledWith(
      '/condominiums/dashboard/n/condo-1',
      originState
    )
  })

  it('deve navegar para o dashboard legado quando o condomínio é legado', () => {
    renderMenu({ version: 'legacy' })
    fireEvent.click(screen.getByTestId('option-Dashboard'))
    expect(mockNavigate).toHaveBeenCalledWith(
      '/condominiums/dashboard/l/condo-1',
      originState
    )
  })

  it('deve abrir o modo de cadastro de moradores do condomínio da plataforma nova', () => {
    renderMenu({ version: 'new' })
    fireEvent.click(screen.getByTestId('option-Cadastro: Direto'))
    expect(screen.getByTestId('enroll-mode-modal')).toHaveAttribute(
      'data-condo',
      'condo-1'
    )
  })

  it('deve mostrar no item o modo de cadastro atual do condomínio', () => {
    renderMenu({ version: 'new', directResidentEnroll: false })
    expect(screen.getByTestId('option-Cadastro: Convite')).toBeInTheDocument()
  })

  it('deve esconder o modo de cadastro de moradores no condomínio legado', () => {
    renderMenu({ version: 'legacy' })
    expect(screen.queryByText(/^Cadastro:/)).not.toBeInTheDocument()
  })

  it('deve esconder o modo de cadastro de moradores do síndico', () => {
    setAccountType('condomanager')
    renderMenu({ version: 'new' })
    expect(screen.queryByText(/^Cadastro:/)).not.toBeInTheDocument()
  })

  it('deve abrir a edição de local do condomínio', () => {
    renderMenu()
    fireEvent.click(screen.getByTestId('option-Editar local'))
    expect(screen.getByTestId('location-modal')).toHaveAttribute(
      'data-condo',
      'condo-1'
    )
  })

  it('deve limitar as contas comuns aos itens de navegação', () => {
    setAccountType('condo')
    renderMenu()
    expect(screen.getByTestId('row-options')).toHaveAttribute('data-count', '5')
    expect(screen.getByTestId('option-Editar')).toBeInTheDocument()
    expect(screen.getByTestId('option-Dashboard')).toBeInTheDocument()
    expect(screen.getByTestId('option-Agentes')).toBeInTheDocument()
    expect(screen.getByTestId('option-Destinatários')).toBeInTheDocument()
    expect(screen.getByTestId('option-Encomendas')).toBeInTheDocument()
    expect(screen.queryByTestId('option-Editar local')).not.toBeInTheDocument()
    expect(screen.queryByTestId('option-Complementos')).not.toBeInTheDocument()
    expect(
      screen.queryByTestId('option-Aprovar Destinatários')
    ).not.toBeInTheDocument()
    expect(
      screen.queryByTestId('option-Adicionar Destinatários')
    ).not.toBeInTheDocument()
    expect(
      screen.queryByTestId('option-Importar Destinatários')
    ).not.toBeInTheDocument()
    expect(
      screen.queryByTestId('option-Inativar Condomínio')
    ).not.toBeInTheDocument()
    expect(
      screen.queryByTestId('option-Ativação Modulocker')
    ).not.toBeInTheDocument()
    expect(
      screen.queryByTestId('option-Varredura Modulocker')
    ).not.toBeInTheDocument()
    expect(
      screen.queryByTestId('option-Plataforma: Legada')
    ).not.toBeInTheDocument()
  })

  it('deve exibir só as encomendas e o dashboard quando restrito a elas', () => {
    setAccountType('condomanager')
    renderMenu({ version: 'new' }, true)
    expect(screen.getByTestId('row-options')).toHaveAttribute('data-count', '2')
    expect(screen.getByTestId('option-Dashboard')).toBeInTheDocument()
    fireEvent.click(screen.getByTestId('option-Encomendas'))
    expect(mockNavigate).toHaveBeenCalledWith(
      '/condominiums/condominiums/transactions/condo-1',
      originState
    )
  })

  it('deve liberar as ações de operação para o backoffice', () => {
    renderMenu()
    expect(screen.getByTestId('option-Ativação Modulocker')).toBeInTheDocument()
    expect(
      screen.getByTestId('option-Varredura Modulocker')
    ).toBeInTheDocument()
  })

  it('deve oferecer "Ativar Instalação" enquanto o condomínio não foi ativado', () => {
    renderMenu()
    expect(screen.getByTestId('option-Ativar Instalação')).toBeInTheDocument()
  })

  it('deve esconder "Ativar Instalação" depois da ativação', () => {
    renderMenu({ activated: true })
    expect(
      screen.queryByTestId('option-Ativar Instalação')
    ).not.toBeInTheDocument()
  })

  it('deve oferecer só "Inativar Condomínio" para o condomínio ativo', () => {
    renderMenu()
    expect(screen.getByTestId('option-Inativar Condomínio')).toBeInTheDocument()
    expect(
      screen.queryByTestId('option-Ativar Condomínio')
    ).not.toBeInTheDocument()
  })

  it('deve oferecer só "Ativar Condomínio" para o condomínio inativo', () => {
    renderMenu({ state: 'inactive' })
    expect(screen.getByTestId('option-Ativar Condomínio')).toBeInTheDocument()
    expect(
      screen.queryByTestId('option-Inativar Condomínio')
    ).not.toBeInTheDocument()
  })
})

describe('CondominiumsContextMenu — plataforma do condomínio', () => {
  /**
   * O rótulo diz onde o condomínio está, e não para onde vai: é a informação
   * que falta na tela, e o operador precisa dela antes de decidir.
   */
  it('deve mostrar a plataforma atual no rótulo', () => {
    renderMenu()
    expect(screen.getByTestId('option-Plataforma: Legada')).toBeInTheDocument()
  })

  it('deve reconhecer o condomínio já na plataforma nova', () => {
    renderMenu({ version: 'new' })
    expect(screen.getByTestId('option-Plataforma: Nova')).toBeInTheDocument()
  })

  /** Condomínio importado nasce sem `version`, e o padrão da coluna é legado. */
  it('deve tratar a ausência de version como legado', () => {
    renderMenu({ version: undefined })
    expect(screen.getByTestId('option-Plataforma: Legada')).toBeInTheDocument()
  })

  it('deve abrir as encomendas do legado quando não há version', () => {
    renderMenu({ version: undefined })
    fireEvent.click(screen.getByTestId('option-Encomendas'))
    expect(mockNavigate).toHaveBeenCalledWith(
      '/condominiums/condominiums/transactions/condo-1/lg',
      originState
    )
  })

  it('deve pedir confirmação antes de virar a plataforma', () => {
    renderMenu()
    expect(
      screen.queryByTestId('modal-Alterar a plataforma do condomínio')
    ).not.toBeInTheDocument()

    fireEvent.click(screen.getByTestId('option-Plataforma: Legada'))
    expect(
      screen.getByTestId('modal-Alterar a plataforma do condomínio')
    ).toBeInTheDocument()
  })

  /**
   * O texto precisa dizer o que muda: a virada troca a origem do QRCode, quem
   * ativa o morador e o espelhamento no legado — nada disso aparece nesta tela.
   */
  it('deve avisar o que muda antes de confirmar', () => {
    renderMenu()
    fireEvent.click(screen.getByTestId('option-Plataforma: Legada'))

    const modal = screen.getByTestId('modal-Alterar a plataforma do condomínio')

    expect(modal).toHaveTextContent(/QRCode de cadastro/)
    expect(modal).toHaveTextContent(/sistema legado/)
  })

  it('deve promover o condomínio legado para a plataforma nova', async () => {
    renderMenu()
    fireEvent.click(screen.getByTestId('option-Plataforma: Legada'))
    fireEvent.click(
      screen.getByTestId('confirm-Alterar a plataforma do condomínio')
    )
    await act(async () => {})

    expect(mockPostCondoVersion).toHaveBeenCalledWith('condo-1', 'new')
  })

  /** Migração que dá errado precisa de retorno. */
  it('deve devolver o condomínio da plataforma nova para o legado', async () => {
    renderMenu({ version: 'new' })
    fireEvent.click(screen.getByTestId('option-Plataforma: Nova'))
    fireEvent.click(
      screen.getByTestId('confirm-Alterar a plataforma do condomínio')
    )
    await act(async () => {})

    expect(mockPostCondoVersion).toHaveBeenCalledWith('condo-1', 'legacy')
  })

  it('deve fechar o modal e rebuscar a listagem após virar', async () => {
    renderMenu()
    fireEvent.click(screen.getByTestId('option-Plataforma: Legada'))
    fireEvent.click(
      screen.getByTestId('confirm-Alterar a plataforma do condomínio')
    )
    await act(async () => {})

    expect(mockRefetch).toHaveBeenCalledTimes(1)
    expect(
      screen.queryByTestId('modal-Alterar a plataforma do condomínio')
    ).not.toBeInTheDocument()
  })

  it('deve fechar sem chamar o serviço ao cancelar', () => {
    renderMenu()
    fireEvent.click(screen.getByTestId('option-Plataforma: Legada'))
    fireEvent.click(
      screen.getByTestId('close-Alterar a plataforma do condomínio')
    )

    expect(mockPostCondoVersion).not.toHaveBeenCalled()
    expect(
      screen.queryByTestId('modal-Alterar a plataforma do condomínio')
    ).not.toBeInTheDocument()
  })
})

describe('CondominiumsContextMenu — mudança de estado', () => {
  it('deve pedir confirmação antes de inativar', () => {
    renderMenu()
    expect(
      screen.queryByTestId('modal-Inativar Condomínio')
    ).not.toBeInTheDocument()

    fireEvent.click(screen.getByTestId('option-Inativar Condomínio'))
    expect(screen.getByTestId('modal-Inativar Condomínio')).toBeInTheDocument()
  })

  it('deve inativar o condomínio ao confirmar', async () => {
    renderMenu()
    fireEvent.click(screen.getByTestId('option-Inativar Condomínio'))
    fireEvent.click(screen.getByTestId('confirm-Inativar Condomínio'))
    await act(async () => {})

    expect(mockDeleteCondoInactivate).toHaveBeenCalledWith('condo-1')
    expect(mockPostCondoActivate).not.toHaveBeenCalled()
  })

  it('deve ativar o condomínio desabilitado ao confirmar', async () => {
    renderMenu({ state: 'inactive' })
    fireEvent.click(screen.getByTestId('option-Ativar Condomínio'))
    fireEvent.click(screen.getByTestId('confirm-Ativar Condomínio'))
    await act(async () => {})

    expect(mockPostCondoActivate).toHaveBeenCalledWith('condo-1')
    expect(mockDeleteCondoInactivate).not.toHaveBeenCalled()
  })

  it('deve fechar o modal e rebuscar a listagem após a mudança de estado', async () => {
    renderMenu()
    fireEvent.click(screen.getByTestId('option-Inativar Condomínio'))
    fireEvent.click(screen.getByTestId('confirm-Inativar Condomínio'))

    await act(async () => {})

    expect(mockRefetch).toHaveBeenCalledTimes(1)
    expect(
      screen.queryByTestId('modal-Inativar Condomínio')
    ).not.toBeInTheDocument()
  })

  it('deve fechar o modal sem chamar o serviço ao cancelar', () => {
    renderMenu()
    fireEvent.click(screen.getByTestId('option-Inativar Condomínio'))
    fireEvent.click(screen.getByTestId('close-Inativar Condomínio'))

    expect(mockDeleteCondoInactivate).not.toHaveBeenCalled()
    expect(
      screen.queryByTestId('modal-Inativar Condomínio')
    ).not.toBeInTheDocument()
  })

  it('deve travar o modal enquanto a mudança de estado está em curso', () => {
    setActions({ loadingInactivate: true })
    renderMenu()
    fireEvent.click(screen.getByTestId('option-Inativar Condomínio'))
    expect(screen.getByTestId('modal-Inativar Condomínio')).toHaveAttribute(
      'data-loading',
      'true'
    )
  })
})

describe('CondominiumsContextMenu — ativação da instalação', () => {
  it('deve pedir confirmação antes de enviar a ativação', () => {
    renderMenu()
    fireEvent.click(screen.getByTestId('option-Ativar Instalação'))
    expect(screen.getByTestId('modal-Ativar Instalação')).toBeInTheDocument()
  })

  it('deve enviar a ativação da instalação ao confirmar', async () => {
    renderMenu()
    fireEvent.click(screen.getByTestId('option-Ativar Instalação'))
    fireEvent.click(screen.getByTestId('confirm-Ativar Instalação'))
    await act(async () => {})
    expect(mockPostCondoActivateInstallation).toHaveBeenCalledWith('condo-1')
  })

  it('deve fechar o modal e rebuscar após enviar a ativação', async () => {
    renderMenu()
    fireEvent.click(screen.getByTestId('option-Ativar Instalação'))
    fireEvent.click(screen.getByTestId('confirm-Ativar Instalação'))

    await act(async () => {})

    expect(mockRefetch).toHaveBeenCalledTimes(1)
    expect(
      screen.queryByTestId('modal-Ativar Instalação')
    ).not.toBeInTheDocument()
  })
})

describe('CondominiumsContextMenu — modais de modulocker', () => {
  it('deve abrir a jornada de ativação com o condomínio da linha', () => {
    renderMenu()
    fireEvent.click(screen.getByTestId('option-Ativação Modulocker'))
    expect(screen.getByTestId('journey-modal')).toHaveAttribute(
      'data-condo',
      'condo-1'
    )
  })

  it('deve abrir a varredura com o condomínio da linha', () => {
    renderMenu()
    fireEvent.click(screen.getByTestId('option-Varredura Modulocker'))
    expect(screen.getByTestId('scan-modal')).toHaveAttribute(
      'data-condo',
      'condo-1'
    )
  })

  it('deve manter os modais de modulocker fechados por padrão', () => {
    renderMenu()
    expect(screen.queryByTestId('journey-modal')).not.toBeInTheDocument()
    expect(screen.queryByTestId('scan-modal')).not.toBeInTheDocument()
  })
})
