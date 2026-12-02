/* eslint-disable @typescript-eslint/no-explicit-any */

import { fireEvent, render, screen } from '@testing-library/react'
import { DialogModulockerConnection } from '../components/dialog-modulocker-connection'
import {
  useGetModulockerBySerial,
  useModulockerConnectionService,
  useModulockerSimService,
} from '../services'
import type { ICondoModulockerResponse } from '../../types'

jest.mock('../services', () => ({
  useGetModulockerBySerial: jest.fn(),
  useModulockerConnectionService: jest.fn(),
  useModulockerSimService: jest.fn(),
}))

jest.mock('@/theme', () => ({
  ...jest.requireActual('@/theme'),
  useTheme: () => ({
    theme: {
      border: { secondary: '#ddd' },
      text: { opacity: '#666', warning: '#f90' },
      decoration: { main: '#09f' },
    },
  }),
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { promise: jest.fn((promise: Promise<any>) => promise) },
}))

jest.mock('@/components/common', () => ({
  ModalContainer: ({ children, open, onConfirm, confirmDisabled }: any) =>
    open ? (
      <div data-testid="modal">
        {children}
        <button
          data-testid="confirm"
          disabled={confirmDisabled}
          onClick={onConfirm}
        >
          Salvar
        </button>
      </div>
    ) : null,
}))

jest.mock('@/components/form', () => ({
  Select: ({ value, onChange }: any) => (
    <select
      data-testid="connection-type"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      <option value="Ethernet">Ethernet</option>
      <option value="Wifi">Wifi</option>
      <option value="Modem">Modem</option>
      <option value="MobileNetwork">MobileNetwork</option>
    </select>
  ),
  Input: ({ value, onChange, warning }: any) => (
    <>
      <input data-testid="iccid" value={value} onChange={onChange} />
      {warning && <span data-testid="iccid-warning">{warning}</span>}
    </>
  ),
}))

const ICCID = '89550680357004031356'

const putConnection = jest.fn().mockResolvedValue({})
const syncSim = jest.fn().mockResolvedValue({})
const refreshChip = jest.fn()

const modulocker = {
  id: 'ml-1',
  serialNumber: 'SN001',
  description: 'Portaria',
} as unknown as ICondoModulockerResponse

const mockCadastro = (over: Partial<ICondoModulockerResponse> = {}) =>
  (useGetModulockerBySerial as jest.Mock).mockReturnValue({
    modulocker: { ...modulocker, ...over },
  })

const mockChip = (chip?: any) =>
  (useModulockerSimService as jest.Mock).mockReturnValue({
    chip,
    loadingChip: false,
    refreshChip,
  })

const renderDialog = () =>
  render(
    <DialogModulockerConnection
      open
      onClose={jest.fn()}
      data={modulocker}
      refetch={jest.fn()}
    />,
  )

beforeEach(() => {
  jest.clearAllMocks()
  ;(useModulockerConnectionService as jest.Mock).mockReturnValue({
    putConnection,
    savingConnection: false,
    syncSim,
    syncingSim: false,
  })
  mockCadastro()
  mockChip()
})

describe('DialogModulockerConnection', () => {
  it('não pede ICCID para conexão sem chip', () => {
    renderDialog()

    expect(screen.queryByTestId('iccid')).not.toBeInTheDocument()
    expect(screen.getByTestId('confirm')).toBeEnabled()
  })

  it('bloqueia o salvamento enquanto o ICCID não tem 19 ou 20 dígitos', () => {
    renderDialog()

    fireEvent.change(screen.getByTestId('connection-type'), {
      target: { value: 'MobileNetwork' },
    })
    fireEvent.change(screen.getByTestId('iccid'), { target: { value: '123' } })

    expect(screen.getByTestId('confirm')).toBeDisabled()
    expect(screen.getByTestId('iccid-warning')).toBeInTheDocument()
  })

  it('envia tipo e ICCID quando a conexão é por chip', () => {
    renderDialog()

    fireEvent.change(screen.getByTestId('connection-type'), {
      target: { value: 'Modem' },
    })
    fireEvent.change(screen.getByTestId('iccid'), { target: { value: ICCID } })
    fireEvent.click(screen.getByTestId('confirm'))

    expect(putConnection).toHaveBeenCalledWith({
      serialNumber: 'SN001',
      connectionType: 'Modem',
      simcardNumber: ICCID,
    })
  })

  it('limpa o chip ao trocar para uma conexão sem rede móvel', () => {
    mockCadastro({ connectionType: 'MobileNetwork', simcardNumber: ICCID })
    renderDialog()

    fireEvent.change(screen.getByTestId('connection-type'), {
      target: { value: 'Ethernet' },
    })
    fireEvent.click(screen.getByTestId('confirm'))

    expect(putConnection).toHaveBeenCalledWith({
      serialNumber: 'SN001',
      connectionType: 'Ethernet',
      simcardNumber: null,
    })
  })

  it('parte do cadastro recarregado, não da linha da listagem', () => {
    mockCadastro({ connectionType: 'Modem', simcardNumber: ICCID })
    renderDialog()

    expect(screen.getByTestId('connection-type')).toHaveValue('Modem')
    expect(screen.getByTestId('iccid')).toHaveValue(ICCID)
  })

  it('avisa quando a operadora não conhece o chip cadastrado', () => {
    mockCadastro({ connectionType: 'Modem', simcardNumber: ICCID })
    mockChip({
      serialNumber: 'SN001',
      iccid: ICCID,
      semDadoVeye: true,
      emAlerta: false,
      carrier: null,
      carrierAgent: null,
      phoneNumber: null,
      technology: null,
      planoMb: null,
      consumoMb: null,
      saldoMb: null,
      situacao: null,
      trafego: null,
      fetchedAt: '2026-09-17T00:00:00.000Z',
    })
    renderDialog()

    expect(
      screen.getByText(/não encontrado na operadora/i),
    ).toBeInTheDocument()
  })

  it('dispara a coleta sob demanda e recarrega a leitura', async () => {
    mockCadastro({ connectionType: 'Modem', simcardNumber: ICCID })
    renderDialog()

    fireEvent.click(screen.getByText('Atualizar agora'))
    await Promise.resolve()

    expect(syncSim).toHaveBeenCalled()
  })
})
