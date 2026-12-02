/* eslint-disable @typescript-eslint/no-explicit-any */

import { BrowserRouter } from 'react-router-dom'
import { act, fireEvent, render, screen } from '@testing-library/react'
import ModulockerBoxesSettings from '../boxes'
import { useGetModulockerBySerial } from '../services'
import { useBoxesSettings } from '../boxes/services'

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useParams: () => ({ serialNumber: 'SN001' }),
}))

jest.mock('@/components/wrappers-view', () => ({
  ContentWrapper: ({ children, contentHeader }: any) => (
    <div>
      {contentHeader && <div>{contentHeader.title}</div>}
      {children}
    </div>
  ),
  PageContent: ({ children }: any) => <div>{children}</div>,
}))

jest.mock('@/components/common', () => ({
  BuilderLocker: ({
    data,
    startKey,
    selectedBox,
    onBoxClick,
    renderBoxIcons,
  }: any) => (
    <div
      data-testid={`builder-${startKey}`}
      data-selected={selectedBox}
      data-slots={data.length}
    >
      {data.map((slot: any, i: number) => (
        <button
          key={i}
          data-testid={`box-${slot.key}`}
          onClick={() => onBoxClick(slot.key)}
        >
          <span data-testid={`icons-${slot.key}`}>
            {renderBoxIcons(slot.key)}
          </span>
        </button>
      ))}
    </div>
  ),
  RefreshButton: ({ onClick, loading }: any) => (
    <button
      data-testid="refresh-button"
      data-loading={loading}
      onClick={onClick}
    >
      Refresh
    </button>
  ),
}))

jest.mock('../components', () => ({
  ModulockerBoxesSkeleton: ({ actions }: any) => (
    <div data-testid="boxes-skeleton">{actions}</div>
  ),
}))

jest.mock('../boxes/components', () => ({
  BoxSettingsPopover: ({ open, box, loading, onClose, onSave }: any) =>
    open ? (
      <div data-testid="box-popover" data-box={box.id} data-loading={loading}>
        <button
          data-testid="popover-save"
          onClick={() => onSave({ isHandicap: true })}
        >
          Salvar
        </button>
        <button data-testid="popover-close" onClick={onClose}>
          Fechar
        </button>
      </div>
    ) : null,
}))

jest.mock('@/theme', () => ({
  useTheme: () => ({ theme: { text: { opacity: '#666' } } }),
}))

jest.mock('../services', () => ({
  useGetModulockerBySerial: jest.fn(),
}))

jest.mock('../boxes/services', () => ({
  useBoxesSettings: jest.fn(),
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { promise: jest.fn((promise: Promise<any>) => promise) },
}))

const mockGetModulocker = jest.fn()
const mockPutDeviceBoxes = jest.fn(() => Promise.resolve())

const modulocker = {
  id: 'ml-1',
  serialNumber: 'SN001',
  modules: [
    {
      id: 'module-2',
      slot: 2,
      boxes: [{ id: 'box-3', slot: 1, size: 'P', tag: 3 }],
    },
    {
      id: 'module-1',
      slot: 1,
      boxes: [
        {
          id: 'box-2',
          slot: 2,
          size: 'P',
          tag: 2,
          isExclusiveForHandicap: true,
        },
        { id: 'box-1', slot: 1, size: 'P', tag: 1, isHandicap: true },
      ],
    },
  ],
}

const setModulocker = (
  data: unknown = modulocker,
  overrides: Record<string, unknown> = {},
) => {
  ;(useGetModulockerBySerial as jest.Mock).mockReturnValue({
    modulocker: data,
    getModulocker: mockGetModulocker,
    loadingModulocker: false,
    refreshingModulocker: false,
    ...overrides,
  })
}

const renderComponent = () =>
  render(
    <BrowserRouter>
      <ModulockerBoxesSettings />
    </BrowserRouter>,
  )

beforeEach(() => {
  jest.clearAllMocks()
  setModulocker()
  ;(useBoxesSettings as jest.Mock).mockReturnValue({
    putDeviceBoxes: mockPutDeviceBoxes,
    loadingBoxes: false,
  })
})

describe('ModulockerBoxesSettings', () => {
  it('deve renderizar o título da tela', () => {
    renderComponent()
    expect(screen.getByText('Configurações dos Boxes')).toBeInTheDocument()
  })

  it('deve buscar o modulocker pelo serial da rota', () => {
    renderComponent()
    expect(useGetModulockerBySerial).toHaveBeenCalledWith('SN001')
  })

  it('deve exibir o skeleton enquanto o modulocker carrega', () => {
    setModulocker(undefined, { loadingModulocker: true })
    renderComponent()
    expect(screen.getByTestId('boxes-skeleton')).toBeInTheDocument()
  })

  it('deve avisar quando o modulocker não tem módulos', () => {
    setModulocker({ id: 'ml-1', modules: [] })
    renderComponent()
    expect(
      screen.getByText('Nenhum módulo encontrado para este modulocker.'),
    ).toBeInTheDocument()
  })

  it('deve renderizar os módulos ordenados por slot', () => {
    renderComponent()
    expect(screen.getByTestId('builder-1')).toBeInTheDocument()
    expect(screen.getByTestId('builder-3')).toBeInTheDocument()
  })

  it('deve orientar o clique no box', () => {
    renderComponent()
    expect(
      screen.getByText('Clique em um box para configurar'),
    ).toBeInTheDocument()
  })

  it('deve numerar os boxes seguindo a ordem dos slots', () => {
    renderComponent()
    expect(screen.getByTestId('box-1')).toBeInTheDocument()
    expect(screen.getByTestId('box-2')).toBeInTheDocument()
    expect(screen.getByTestId('box-3')).toBeInTheDocument()
  })

  it('deve marcar os ícones de acessibilidade do box', () => {
    renderComponent()
    expect(screen.getByTestId('icons-1').firstChild).not.toBeNull()
    expect(screen.getByTestId('icons-3').firstChild).toBeNull()
  })

  it('não deve abrir a configuração antes do clique', () => {
    renderComponent()
    expect(screen.queryByTestId('box-popover')).not.toBeInTheDocument()
  })

  it('deve abrir a configuração do box clicado', () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('box-1'))
    expect(screen.getByTestId('box-popover')).toHaveAttribute(
      'data-box',
      'box-1',
    )
  })

  it('deve marcar o box selecionado no módulo', () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('box-2'))
    expect(screen.getByTestId('builder-1')).toHaveAttribute(
      'data-selected',
      '2',
    )
  })

  it('deve salvar a configuração no box e módulo corretos', async () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('box-3'))
    fireEvent.click(screen.getByTestId('popover-save'))
    await act(async () => {})

    expect(mockPutDeviceBoxes).toHaveBeenCalledWith({
      serialNumber: 'SN001',
      modules: [
        {
          id: 'module-2',
          boxes: [{ id: 'box-3', isHandicap: true }],
        },
      ],
    })
  })

  it('deve fechar a configuração e rebuscar após salvar', async () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('box-1'))
    fireEvent.click(screen.getByTestId('popover-save'))
    await act(async () => {})

    expect(mockGetModulocker).toHaveBeenCalledTimes(1)
    expect(screen.queryByTestId('box-popover')).not.toBeInTheDocument()
  })

  it('deve fechar a configuração sem salvar', () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('box-1'))
    fireEvent.click(screen.getByTestId('popover-close'))

    expect(mockPutDeviceBoxes).not.toHaveBeenCalled()
    expect(screen.queryByTestId('box-popover')).not.toBeInTheDocument()
  })

  it('deve travar a configuração durante o envio', () => {
    ;(useBoxesSettings as jest.Mock).mockReturnValue({
      putDeviceBoxes: mockPutDeviceBoxes,
      loadingBoxes: true,
    })
    renderComponent()
    fireEvent.click(screen.getByTestId('box-1'))
    expect(screen.getByTestId('box-popover')).toHaveAttribute(
      'data-loading',
      'true',
    )
  })

  it('deve rebuscar ao clicar em atualizar', () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('refresh-button'))
    expect(mockGetModulocker).toHaveBeenCalledTimes(1)
  })

  it('deve marcar o botão de atualizar durante a revalidação', () => {
    setModulocker(modulocker, { refreshingModulocker: true })
    renderComponent()
    expect(screen.getByTestId('refresh-button')).toHaveAttribute(
      'data-loading',
      'true',
    )
  })
})
