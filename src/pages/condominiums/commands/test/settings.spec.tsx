/* eslint-disable @typescript-eslint/no-explicit-any */

import { act, render } from '@testing-library/react'
import toast from 'react-hot-toast'
import { Settings } from '../functionalities/settings'
import {
  useGetDeviceSettings,
  usePutDeviceSettings
} from '@/services/condominiums'

const captured = {
  submit: undefined as undefined | ((values: Record<string, any>) => void),
  validate: undefined as
    | undefined
    | ((values: Record<string, any>) => Record<string, string>),
  list: [] as any[]
}

jest.mock('@/services/condominiums', () => ({
  useGetDeviceSettings: jest.fn(),
  usePutDeviceSettings: jest.fn()
}))

jest.mock('@/theme', () => ({
  useTheme: () => ({ theme: { text: { secondary: '#999' } } })
}))

jest.mock('../components', () => ({
  CommandPanel: ({ children }: any) => <div>{children}</div>
}))

jest.mock('@/components/common', () => ({
  DraftSettingsFormSkeleton: () => <div data-testid="settings-skeleton" />,
  DraftSettingsForm: ({ list, formSubmit, validate }: any) => {
    captured.submit = formSubmit
    captured.validate = validate
    captured.list = list
    return <div data-testid="settings-form" />
  }
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { success: jest.fn(), error: jest.fn() }
}))

const mockPut = jest.fn()
const mockRefetch = jest.fn()

const settings = [
  {
    id: 's-volume',
    key: 'MEDIA_VOLUME',
    value: 95,
    type: 'Number',
    code: 'P020',
    description: 'Volume',
    frontendEditable: true
  },
  {
    id: 's-argus',
    key: 'ARGUS_ENABLED',
    value: true,
    type: 'Boolean',
    code: 'P010',
    description: 'Argus',
    frontendEditable: true
  },
  {
    id: 's-aes',
    key: 'AES_KEY',
    value: 'ab****************wxyz',
    type: 'Text',
    code: 'P040',
    description: 'Chave AES',
    frontendEditable: false
  }
]

const values = { MEDIA_VOLUME: 95, ARGUS_ENABLED: true, AES_KEY: 'x' }

const submit = async (formValues: Record<string, any>) => {
  await act(async () => {
    captured.submit?.(formValues)
  })
}

beforeEach(() => {
  jest.clearAllMocks()
  mockPut.mockResolvedValue(undefined)
  ;(useGetDeviceSettings as jest.Mock).mockReturnValue({
    data: { settings },
    isLoading: false,
    isValidating: false,
    mutate: mockRefetch
  })
  ;(usePutDeviceSettings as jest.Mock).mockReturnValue({
    mutate: mockPut,
    isLoading: false
  })
})

describe('Settings da central de comandos', () => {
  it('marca as configurações não editáveis como somente leitura', () => {
    render(<Settings serialNumber="SN001" />)

    expect(captured.list.map((item) => [item.key, item.readOnly])).toEqual([
      ['ARGUS_ENABLED', false],
      ['MEDIA_VOLUME', false],
      ['AES_KEY', true]
    ])
  })

  it('não reenvia número nem booleano que não mudaram', async () => {
    render(<Settings serialNumber="SN001" />)
    await submit({ ...values, MEDIA_VOLUME: '95' })

    expect(mockPut).not.toHaveBeenCalled()
    expect(toast.error).toHaveBeenCalledWith('Nenhuma alteração para salvar.')
  })

  it('envia só o que mudou e recarrega', async () => {
    render(<Settings serialNumber="SN001" />)
    await submit({ ...values, ARGUS_ENABLED: false })

    expect(mockPut).toHaveBeenCalledWith({
      serialNumber: 'SN001',
      settings: [{ id: 's-argus', value: false }]
    })
    expect(mockRefetch).toHaveBeenCalled()
  })

  it('repassa a validação dos números ao formulário', () => {
    render(<Settings serialNumber="SN001" />)

    expect(captured.validate?.({ MEDIA_VOLUME: 'abc' })).toEqual({
      MEDIA_VOLUME: 'Informe um número.'
    })
  })

  it('trata a falha do envio sem deixar a promessa rejeitada', async () => {
    mockPut.mockRejectedValue(new Error('falhou'))
    render(<Settings serialNumber="SN001" />)
    await submit({ ...values, MEDIA_VOLUME: '50' })

    expect(toast.success).not.toHaveBeenCalled()
    expect(mockRefetch).not.toHaveBeenCalled()
  })
})
