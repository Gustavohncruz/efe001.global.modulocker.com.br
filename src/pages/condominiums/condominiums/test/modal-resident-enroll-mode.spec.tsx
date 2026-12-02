/* eslint-disable @typescript-eslint/no-explicit-any */

import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { ModalResidentEnrollMode } from '../components/modal-resident-enroll-mode'
import { useServicesCondoEnrollMode } from '../services'

jest.mock('../services', () => ({
  useServicesCondoEnrollMode: jest.fn()
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { promise: (promise: Promise<unknown>) => promise }
}))

jest.mock('@/components/common', () => ({
  Modal: ({ open, text, confirmText, onConfirm, loading }: any) =>
    open ? (
      <div>
        <p>{text}</p>
        <button data-testid="confirm" disabled={loading} onClick={onConfirm}>
          {confirmText}
        </button>
      </div>
    ) : null
}))

const setDirectResidentEnroll = jest.fn().mockResolvedValue({})

const mockService = (overrides: Record<string, unknown> = {}) =>
  (useServicesCondoEnrollMode as jest.Mock).mockReturnValue({
    directResidentEnroll: true,
    loadingEnrollMode: false,
    setDirectResidentEnroll,
    savingEnrollMode: false,
    ...overrides
  })

beforeEach(() => {
  jest.clearAllMocks()
  mockService()
})

describe('ModalResidentEnrollMode', () => {
  it('só busca o modo com o modal aberto', () => {
    render(
      <ModalResidentEnrollMode condoId="c1" open={false} onClose={jest.fn()} />
    )

    expect(useServicesCondoEnrollMode).toHaveBeenCalledWith('c1', false)
  })

  it('passa o condomínio direto para convite', async () => {
    const onClose = jest.fn()
    const onSaved = jest.fn()

    render(
      <ModalResidentEnrollMode
        condoId="c1"
        open
        onClose={onClose}
        onSaved={onSaved}
      />
    )

    fireEvent.click(screen.getByText('Passar para convite'))

    expect(setDirectResidentEnroll).toHaveBeenCalledWith(false)
    await waitFor(() => expect(onSaved).toHaveBeenCalled())
    expect(onClose).toHaveBeenCalled()
  })

  it('passa o condomínio por convite para cadastro direto', () => {
    mockService({ directResidentEnroll: false })

    render(<ModalResidentEnrollMode condoId="c1" open onClose={jest.fn()} />)

    fireEvent.click(screen.getByText('Passar para cadastro direto'))

    expect(setDirectResidentEnroll).toHaveBeenCalledWith(true)
  })

  it('não altera nada quando o modo não carregou', () => {
    mockService({ directResidentEnroll: undefined })

    render(<ModalResidentEnrollMode condoId="c1" open onClose={jest.fn()} />)

    expect(
      screen.getByText(
        'Não foi possível carregar o modo de cadastro do condomínio.'
      )
    ).toBeInTheDocument()

    fireEvent.click(screen.getByTestId('confirm'))
    expect(setDirectResidentEnroll).not.toHaveBeenCalled()
  })
})
