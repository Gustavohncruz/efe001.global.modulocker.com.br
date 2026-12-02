/* eslint-disable @typescript-eslint/no-explicit-any */

import { BrowserRouter } from 'react-router-dom'
import { act, fireEvent, render, screen } from '@testing-library/react'
import CondoModulockerSettings from '../settings'
import {
  useDeviceSettingsActions,
  useGetDeviceSettingsService,
} from '../settings/services'

const mockNavigate = jest.fn()

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
  useLocation: () => ({
    pathname: '/condominiums/lista',
    search: '?offset=20',
    state: { from: '/condominiums/lista?offset=20' },
  }),
  useParams: () => ({ serialNumber: 'SN001' }),
}))

jest.mock('@/components/wrappers-view', () => ({
  ContentWrapper: ({ children, contentHeader }: any) => (
    <div>
      {contentHeader && <div>{contentHeader.title}</div>}
      {contentHeader?.actions}
      {contentHeader?.toolbar}
      {children}
    </div>
  ),
  PageContent: ({ children }: any) => <div>{children}</div>,
}))

const capturedSubmit = {
  fn: undefined as undefined | ((values: Record<string, unknown>) => void),
  onValuesChange: undefined as
    | undefined
    | ((values: Record<string, unknown>) => void),
}

jest.mock('@/components/common', () => ({
  DraftSettingsFormSkeleton: () => <div data-testid="settings-skeleton" />,
  filterSettings: (list: any[]) => list,
  FullScreenModal: ({ open, title, children }: any) =>
    open ? (
      <div role="dialog" aria-label={title}>
        {children}
      </div>
    ) : null,
  DraftSettingsForm: ({
    initialValues,
    list,
    formSubmit,
    loading,
    onValuesChange,
  }: any) => {
    capturedSubmit.fn = formSubmit
    capturedSubmit.onValuesChange = onValuesChange
    return (
      <div data-testid="settings-form" data-loading={loading}>
        <pre data-testid="initial-values">{JSON.stringify(initialValues)}</pre>
        <pre data-testid="list">{JSON.stringify(list)}</pre>
      </div>
    )
  },
}))

jest.mock('@/components/form', () => ({
  Button: ({ label, disabled, onClick, form, type }: any) => (
    <button disabled={disabled} onClick={onClick} form={form} type={type}>
      {label}
    </button>
  ),
  InputSearch: ({ value, onChange, placeholder }: any) => (
    <input placeholder={placeholder} value={value} onChange={onChange} />
  ),
}))

jest.mock('@/store', () => ({
  useLoginStore: () => ({ currentAccount: { type: 'backoffice' } }),
}))

jest.mock('../settings/components/reconcile', () => ({
  ReconcileButton: () => <button>Reconciliar</button>,
  ReconcileStatus: () => null,
}))

jest.mock('../../commands/functionalities/shell', () => ({
  Shell: ({ serialNumber }: any) => <div>shell de {serialNumber}</div>,
}))

jest.mock('../settings/services', () => ({
  useDeviceSettingsActions: jest.fn(),
  useGetDeviceSettingsService: jest.fn(),
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { promise: jest.fn((promise: Promise<any>) => promise) },
}))

const mockPutDeviceSettings = jest.fn(() => Promise.resolve())

const mockSettings = [
  {
    id: 'setting-2',
    key: 'volume',
    code: 'B002',
    description: 'Volume do alarme',
    value: '5',
    type: 'NUMBER',
    frontendEditable: true,
  },
  {
    id: 'setting-1',
    key: 'timezone',
    code: 'A001',
    description: 'Fuso horário',
    value: 'America/Sao_Paulo',
    type: 'ENUM',
    frontendEditable: true,
    options: [{ value: 'America/Sao_Paulo' }, { value: 'UTC' }],
  },
  {
    id: 'setting-3',
    key: 'firmware',
    code: 'C003',
    description: 'Versão do firmware',
    value: '1.0.0',
    type: 'STRING',
    frontendEditable: false,
  },
]

const setSettings = (settings: unknown, loadingSettings = false) => {
  ;(useGetDeviceSettingsService as jest.Mock).mockReturnValue({
    settings,
    loadingSettings,
  })
}

const renderComponent = () =>
  render(
    <BrowserRouter>
      <CondoModulockerSettings />
    </BrowserRouter>,
  )

const getList = () =>
  JSON.parse(screen.getByTestId('list').textContent || '[]') as any[]

const submitWith = async (values: Record<string, unknown>) => {
  await act(async () => {
    capturedSubmit.fn?.(values)
  })
}

beforeEach(() => {
  jest.clearAllMocks()
  capturedSubmit.fn = undefined
  setSettings(mockSettings)
  ;(useDeviceSettingsActions as jest.Mock).mockReturnValue({
    putDeviceSettings: mockPutDeviceSettings,
    loadingPut: false,
  })
})

describe('CondoModulockerSettings', () => {
  it('deve renderizar o título da tela com o serial do dispositivo', () => {
    renderComponent()
    expect(
      screen.getByText('Configurações do Dispositivo SN001')
    ).toBeInTheDocument()
  })

  it('deve buscar as configurações pelo serial da rota', () => {
    renderComponent()
    expect(useGetDeviceSettingsService).toHaveBeenCalledWith('SN001')
  })

  it('deve exibir o skeleton enquanto as configurações carregam', () => {
    setSettings(undefined, true)
    renderComponent()
    expect(screen.getByTestId('settings-skeleton')).toBeInTheDocument()
    expect(screen.queryByTestId('settings-form')).not.toBeInTheDocument()
  })

  it('deve renderizar o formulário vazio sem configurações', () => {
    setSettings(undefined)
    renderComponent()
    expect(getList()).toEqual([])
  })

  it('deve ordenar as configurações pelo código', () => {
    renderComponent()
    expect(getList().map((item) => item.key)).toEqual([
      'timezone',
      'volume',
      'firmware',
    ])
  })

  it('deve compor a descrição com o código', () => {
    renderComponent()
    expect(getList()[0].description).toBe('A001 — Fuso horário')
  })

  it('deve normalizar o tipo para minúsculas', () => {
    renderComponent()
    expect(getList()[0].type).toBe('enum')
    expect(getList()[1].type).toBe('number')
  })

  it('deve levar as opções do enum para o formulário', () => {
    renderComponent()
    expect(getList()[0].enumValues).toEqual(['America/Sao_Paulo', 'UTC'])
  })

  it('deve montar os valores iniciais por chave', () => {
    renderComponent()
    const values = JSON.parse(
      screen.getByTestId('initial-values').textContent || '{}',
    )
    expect(values).toEqual({
      timezone: 'America/Sao_Paulo',
      volume: '5',
      firmware: '1.0.0',
    })
  })

  it('deve enviar apenas as configurações alteradas', async () => {
    renderComponent()
    await submitWith({
      timezone: 'UTC',
      volume: '5',
      firmware: '1.0.0',
    })

    expect(mockPutDeviceSettings).toHaveBeenCalledWith({
      serialNumber: 'SN001',
      settings: [{ id: 'setting-1', value: 'UTC' }],
    })
  })

  it('não deve enviar configuração bloqueada para edição', async () => {
    renderComponent()
    await submitWith({
      timezone: 'America/Sao_Paulo',
      volume: '5',
      firmware: '2.0.0',
    })

    expect(mockPutDeviceSettings).not.toHaveBeenCalled()
  })

  it('não deve enviar nada quando nada muda', async () => {
    renderComponent()
    await submitWith({
      timezone: 'America/Sao_Paulo',
      volume: '5',
      firmware: '1.0.0',
    })

    expect(mockPutDeviceSettings).not.toHaveBeenCalled()
    expect(mockNavigate).not.toHaveBeenCalled()
  })

  it('deve voltar para a tela anterior após enviar', async () => {
    renderComponent()
    await submitWith({
      timezone: 'UTC',
      volume: '9',
      firmware: '1.0.0',
    })

    expect(mockNavigate).toHaveBeenCalledWith('/condominiums/lista?offset=20')
  })

  it('deve contar as alterações no Enviar, sem contar booleano igual ao texto da API', async () => {
    setSettings([
      ...mockSettings,
      {
        id: 'setting-4',
        key: 'debug',
        code: 'D004',
        description: 'Depuração',
        value: 'true',
        type: 'BOOL',
        frontendEditable: true,
      },
    ])
    renderComponent()
    expect(screen.getByText('Enviar')).toBeDisabled()

    await act(async () => {
      capturedSubmit.onValuesChange?.({
        timezone: 'UTC',
        volume: '5',
        firmware: '1.0.0',
        debug: true,
      })
    })

    expect(screen.getByText('Enviar (1)')).toBeEnabled()
  })

  it('não deve reenviar booleano que não mudou', async () => {
    setSettings([
      {
        id: 'setting-4',
        key: 'debug',
        code: 'D004',
        description: 'Depuração',
        value: 'true',
        type: 'BOOL',
        frontendEditable: true,
      },
    ])
    renderComponent()
    await submitWith({ debug: true })

    expect(mockPutDeviceSettings).not.toHaveBeenCalled()
  })

  it('deve abrir o terminal do dispositivo', () => {
    renderComponent()
    fireEvent.click(screen.getByText('Terminal'))

    expect(screen.getByRole('dialog', { name: 'Terminal' })).toHaveTextContent(
      'shell de SN001',
    )
  })

  it('deve repassar o carregamento do envio ao formulário', () => {
    ;(useDeviceSettingsActions as jest.Mock).mockReturnValue({
      putDeviceSettings: mockPutDeviceSettings,
      loadingPut: true,
    })
    renderComponent()
    expect(screen.getByTestId('settings-form')).toHaveAttribute(
      'data-loading',
      'true',
    )
  })
})
