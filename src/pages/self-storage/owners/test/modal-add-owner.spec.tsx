/* eslint-disable @typescript-eslint/no-explicit-any */

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import { ModalAddOwner } from '../components/modal-add-owner'
import { useServiceOwners } from '../services'

// ModalContainer (de @/components/common) puxa barrel pesado; mockamos como
// um container simples que expõe o botão de confirmar (dispara submitForm).
jest.mock('@/components/common', () => ({
  ModalContainer: ({ open, children, onConfirm, onClose, confirmText }: any) =>
    open ? (
      <div data-testid="modal-container">
        {children}
        <button data-testid="confirm" onClick={onConfirm}>
          {confirmText}
        </button>
        <button data-testid="close" onClick={onClose}>
          Fechar
        </button>
      </div>
    ) : null
}))

jest.mock('../services', () => ({
  useServiceOwners: jest.fn()
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { promise: jest.fn((promise: Promise<any>) => promise) }
}))

const mockPostInviteOwner = jest.fn(() => Promise.resolve())

const renderModal = (props: Partial<React.ComponentProps<typeof ModalAddOwner>> = {}) => {
  const onConfirm = props.onConfirm ?? jest.fn()
  render(
    appThemeWrapper(
      <ModalAddOwner
        open={props.open ?? true}
        onClose={props.onClose ?? jest.fn()}
        onConfirm={onConfirm}
        owner={props.owner ?? 'owner-1'}
        profile={props.profile ?? ({ id: 'profile-1' } as any)}
        loading={props.loading}
      />
    )
  )
  return { onConfirm }
}

const getInput = (name: string) =>
  document.querySelector(`input[name="${name}"]`) as HTMLInputElement

const fill = async (name: string, value: string) => {
  await act(async () => {
    fireEvent.change(getInput(name), { target: { value } })
  })
}

const confirm = async () => {
  await act(async () => {
    fireEvent.click(screen.getByTestId('confirm'))
  })
}

beforeEach(() => {
  jest.clearAllMocks()
  ;(useServiceOwners as jest.Mock).mockReturnValue({
    postInviteOwner: mockPostInviteOwner
  })
})

describe('ModalAddOwner', () => {
  it('não deve renderizar quando open é false', () => {
    renderModal({ open: false })
    expect(screen.queryByTestId('modal-container')).not.toBeInTheDocument()
  })

  it('deve renderizar os campos de nome e telefone', () => {
    renderModal()
    expect(screen.getByText('Nome')).toBeInTheDocument()
    expect(screen.getByText('Telefone celular')).toBeInTheDocument()
  })

  it('deve exibir erro de campo obrigatório ao enviar vazio', async () => {
    renderModal()
    await confirm()
    await waitFor(() => {
      expect(
        screen.getAllByText('Campo obrigatório').length
      ).toBeGreaterThanOrEqual(1)
    })
    expect(mockPostInviteOwner).not.toHaveBeenCalled()
  })

  it('deve enviar o convite com telefone prefixado por 55 e o perfil', async () => {
    const { onConfirm } = renderModal()
    await fill('name', 'João Gestor')
    await fill('phone', '11999998888')
    await confirm()

    await waitFor(() => {
      expect(mockPostInviteOwner).toHaveBeenCalledWith({
        owner: 'owner-1',
        name: 'João Gestor',
        phone: '5511999998888',
        profile: 'profile-1'
      })
    })
    expect(onConfirm).toHaveBeenCalled()
  })
})
