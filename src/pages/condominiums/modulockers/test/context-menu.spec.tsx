/* eslint-disable @typescript-eslint/no-explicit-any */

import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { ModulockersContextMenu } from '../components/context-menu'
import type { ICondoModulockerResponse } from '../../types'

const mockNavigate = jest.fn()
const mockPutState = jest.fn(() => Promise.resolve())
const mockToBlob = jest.fn()
const mockClipboardWrite = jest.fn(() => Promise.resolve())
const mockToastSuccess = jest.fn()
const mockToastError = jest.fn()
let mockAccountType: string | undefined

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: {
    promise: (p: Promise<unknown>) => p,
    success: (...args: unknown[]) => mockToastSuccess(...args),
    error: (...args: unknown[]) => mockToastError(...args),
  },
}))

jest.mock('html-to-image', () => ({
  toBlob: (...args: unknown[]) => mockToBlob(...args),
}))

jest.mock('@/store', () => ({
  ...jest.requireActual('@/store'),
  useLoginStore: () => ({ currentAccount: { type: mockAccountType } }),
}))

jest.mock('@/theme', () => ({
  useTheme: () => ({
    theme: {
      text: { primary: '#000' },
      background: { primary: '#fff' },
      border: { secondary: '#ccc' },
    },
  }),
}))

jest.mock('../components/modulocker-row', () => ({
  ModulockerRow: ({ modulocker, snapshot }: any) => (
    <div
      data-testid="row-snapshot"
      data-serial={modulocker.serialNumber}
      data-snapshot={String(snapshot)}
    />
  ),
}))

jest.mock('../services', () => ({
  useModulockerStateService: () => ({
    putModulockerState: mockPutState,
    savingState: false,
  }),
}))

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
  useLocation: () => ({ pathname: '/condominiums/lista', search: '?offset=20' }),
}))

jest.mock('@/components/common', () => ({
  CardSnapshot: jest.requireActual('@/components/common/card-snapshot')
    .CardSnapshot,
  RowOptions: ({ items }: any) => (
    <div data-testid="row-options" data-count={items.length}>
      {items.map((item: any, i: number) => (
        <button key={i} data-testid={`option-${item.label}`} onClick={item.fn}>
          {item.label}
        </button>
      ))}
    </div>
  ),
  Modal: ({ open, title, text, onConfirm }: any) =>
    open ? (
      <div data-testid="state-modal" data-title={title}>
        {text}
        <button data-testid="state-confirm" onClick={onConfirm} />
      </div>
    ) : null,
}))

jest.mock('../components/dialog-modulocker-connection', () => ({
  DialogModulockerConnection: ({ open, data }: any) =>
    open ? (
      <div data-testid="connection-dialog" data-serial={data?.serialNumber} />
    ) : null,
}))

jest.mock('../components/dialog-modulocker-view', () => ({
  DialogModulockerView: ({ open, modules }: any) =>
    open ? (
      <div data-testid="view-dialog" data-modules={modules?.length ?? 0} />
    ) : null,
}))

const modulocker = {
  id: 'ml-1',
  serialNumber: 'SN001',
  description: 'Portaria',
  state: 'active',
  modules: [{ id: 'module-1' }, { id: 'module-2' }],
} as unknown as ICondoModulockerResponse

const renderMenu = (data = modulocker, refetch = jest.fn()) =>
  render(<ModulockersContextMenu data={data} refetch={refetch} />)

beforeEach(() => {
  jest.clearAllMocks()
  mockAccountType = undefined
  ;(globalThis as any).ClipboardItem = class {
    items: Record<string, Blob>
    constructor(items: Record<string, Blob>) {
      this.items = items
    }
  }
  Object.defineProperty(navigator, 'clipboard', {
    value: { write: mockClipboardWrite },
    configurable: true,
  })
})

describe('ModulockersContextMenu', () => {
  it('deve oferecer as oito ações da linha', () => {
    renderMenu()
    expect(screen.getByTestId('row-options')).toHaveAttribute('data-count', '8')
  })

  it('deve pedir confirmação antes de inativar um modulocker ativo', async () => {
    const refetch = jest.fn()
    renderMenu(modulocker, refetch)
    expect(screen.queryByTestId('state-modal')).not.toBeInTheDocument()

    fireEvent.click(screen.getByTestId('option-Inativar'))
    expect(screen.getByTestId('state-modal')).toHaveAttribute(
      'data-title',
      'Inativar Modulocker',
    )
    expect(mockPutState).not.toHaveBeenCalled()

    fireEvent.click(screen.getByTestId('state-confirm'))
    expect(mockPutState).toHaveBeenCalledWith('SN001', 'inactive')
    await waitFor(() => expect(refetch).toHaveBeenCalled())
    expect(screen.queryByTestId('state-modal')).not.toBeInTheDocument()
  })

  it('deve oferecer ativar um modulocker inativo', async () => {
    renderMenu({ ...modulocker, state: 'inactive' })

    fireEvent.click(screen.getByTestId('option-Ativar'))
    fireEvent.click(screen.getByTestId('state-confirm'))
    expect(mockPutState).toHaveBeenCalledWith('SN001', 'active')
    await waitFor(() =>
      expect(screen.queryByTestId('state-modal')).not.toBeInTheDocument(),
    )
  })

  it('deve abrir o cadastro de conexão e chip do modulocker da linha', () => {
    renderMenu()
    expect(screen.queryByTestId('connection-dialog')).not.toBeInTheDocument()

    fireEvent.click(screen.getByTestId('option-Conexão e chip'))
    expect(screen.getByTestId('connection-dialog')).toHaveAttribute(
      'data-serial',
      'SN001',
    )
  })

  it('deve abrir a visualização do modulocker', () => {
    renderMenu()
    expect(screen.queryByTestId('view-dialog')).not.toBeInTheDocument()

    fireEvent.click(screen.getByTestId('option-Ver Modulocker'))
    expect(screen.getByTestId('view-dialog')).toBeInTheDocument()
  })

  it('deve passar os módulos do modulocker para a visualização', () => {
    renderMenu()
    fireEvent.click(screen.getByTestId('option-Ver Modulocker'))
    expect(screen.getByTestId('view-dialog')).toHaveAttribute(
      'data-modules',
      '2',
    )
  })

  it('deve navegar para a configuração dos boxes pelo serial', () => {
    renderMenu()
    fireEvent.click(screen.getByTestId('option-Config. dos Boxes'))
    expect(mockNavigate).toHaveBeenCalledWith('boxes/SN001', { state: { from: '/condominiums/lista?offset=20' } })
  })

  it('deve navegar para a configuração do dispositivo pelo serial', () => {
    renderMenu()
    fireEvent.click(screen.getByTestId('option-Config. do Dispositivo'))
    expect(mockNavigate).toHaveBeenCalledWith('settings/SN001', { state: { from: '/condominiums/lista?offset=20' } })
  })

  it('deve navegar para a inclusão de módulo pelo serial', () => {
    renderMenu()
    fireEvent.click(screen.getByTestId('option-Adicionar Módulo'))
    expect(mockNavigate).toHaveBeenCalledWith('add-module/SN001', { state: { from: '/condominiums/lista?offset=20' } })
  })

  it('deve navegar para a edição pelo serial', () => {
    renderMenu()
    fireEvent.click(screen.getByTestId('option-Editar Modulocker'))
    expect(mockNavigate).toHaveBeenCalledWith('edit/SN001', { state: { from: '/condominiums/lista?offset=20' } })
  })

  it('deve navegar para o painel de controle do modulocker', () => {
    renderMenu()
    fireEvent.click(screen.getByTestId('option-Painel de Controle'))
    expect(mockNavigate).toHaveBeenCalledWith(
      '/condominiums/controlpanel/SN001',
      { state: { from: '/condominiums/lista?offset=20' } },
    )
  })

  describe('Copiar', () => {
    it('não deve oferecer a cópia fora do backoffice', () => {
      mockAccountType = 'condoowner'
      renderMenu()
      expect(screen.queryByTestId('option-Copiar')).not.toBeInTheDocument()
    })

    it('deve oferecer a cópia para o backoffice', () => {
      mockAccountType = 'backoffice'
      renderMenu()
      expect(screen.getByTestId('row-options')).toHaveAttribute('data-count', '9')
      expect(screen.getByTestId('option-Copiar')).toBeInTheDocument()
    })

    it('deve copiar a imagem da linha em modo snapshot', async () => {
      mockAccountType = 'backoffice'
      const blob = new Blob(['png'], { type: 'image/png' })
      mockToBlob.mockResolvedValue(blob)
      renderMenu()

      fireEvent.click(screen.getByTestId('option-Copiar'))

      expect(screen.getByTestId('row-snapshot')).toHaveAttribute('data-snapshot', 'true')
      await waitFor(() => expect(mockToastSuccess).toHaveBeenCalled())
      expect(mockToBlob).toHaveBeenCalledTimes(1)
      expect((mockClipboardWrite.mock.calls[0] as any)[0][0].items).toEqual({
        'image/png': blob,
      })
      expect(screen.queryByTestId('row-snapshot')).not.toBeInTheDocument()
    })

    it('deve avisar quando a imagem não puder ser gerada', async () => {
      mockAccountType = 'backoffice'
      mockToBlob.mockResolvedValue(null)
      renderMenu()

      fireEvent.click(screen.getByTestId('option-Copiar'))

      await waitFor(() => expect(mockToastError).toHaveBeenCalled())
      expect(mockClipboardWrite).not.toHaveBeenCalled()
    })
  })
})
