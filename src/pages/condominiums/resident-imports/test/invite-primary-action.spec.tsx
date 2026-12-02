import { act, fireEvent, render, screen } from '@testing-library/react'
import toast from 'react-hot-toast'
import { appThemeWrapper } from '@/theme'
import {
  IMPORT_INVITE_STATE,
  type IImportInvite,
  type ImportInviteState
} from '@/pages/condominiums/types'
import { InvitePrimaryAction } from '../components/invite-primary-action'

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { success: jest.fn(), error: jest.fn() }
}))

const writeText = jest.fn()

/**
 * @param expiresAt data ISO do vencimento
 */
const invite = (
  state: ImportInviteState,
  expiresAt = '2999-01-01T00:00:00.000Z'
): IImportInvite => ({
  id: 'inv-1',
  phone: '5511999999999',
  link: 'https://modulocker.app.br/sign-on-condo/abc',
  residents: [],
  state,
  expiresAt
})

const setup = (data: IImportInvite, onRenew = jest.fn()) => {
  render(appThemeWrapper(<InvitePrimaryAction invite={data} onRenew={onRenew} />))
  return onRenew
}

const click = async (label = 'Copiar link') => {
  await act(async () => {
    fireEvent.click(screen.getByText(label))
  })
}

beforeEach(() => {
  writeText.mockReset().mockResolvedValue(undefined)
  Object.assign(navigator, { clipboard: { writeText } })
  jest.clearAllMocks()
})

it('convite válido copia o link sem renovar', async () => {
  const onRenew = setup(invite(IMPORT_INVITE_STATE.Waiting))

  await click()

  expect(writeText).toHaveBeenCalledWith(
    'https://modulocker.app.br/sign-on-condo/abc'
  )
  expect(toast.success).toHaveBeenCalledWith('Link do convite copiado!')
  expect(onRenew).not.toHaveBeenCalled()
})

it('convite vencido copia o link e renova o acesso', async () => {
  const data = invite(IMPORT_INVITE_STATE.Waiting, '2000-01-01T00:00:00.000Z')
  const onRenew = setup(data)

  await click('Copiar e renovar')

  expect(writeText).toHaveBeenCalled()
  expect(onRenew).toHaveBeenCalledWith(data)
})

it('convite marcado como vencido também renova', async () => {
  const onRenew = setup(invite(IMPORT_INVITE_STATE.Expired))

  await click('Copiar e renovar')

  expect(onRenew).toHaveBeenCalled()
})

it('falha ao copiar não renova', async () => {
  writeText.mockRejectedValue(new Error('negado'))
  const onRenew = setup(
    invite(IMPORT_INVITE_STATE.Waiting, '2000-01-01T00:00:00.000Z')
  )

  await click('Copiar e renovar')

  expect(toast.error).toHaveBeenCalledWith('Não foi possível copiar o link.')
  expect(onRenew).not.toHaveBeenCalled()
})

it('convite aceito mostra o botão desabilitado', async () => {
  const onRenew = setup(invite(IMPORT_INVITE_STATE.Acked))

  const button = screen.getByText('Convite já aceito').closest('button')
  expect(button).toBeDisabled()
  await click('Convite já aceito')
  expect(writeText).not.toHaveBeenCalled()
  expect(onRenew).not.toHaveBeenCalled()
})

it('convite recusado oferece renovar o acesso sem copiar', async () => {
  const data = invite(IMPORT_INVITE_STATE.NotAcked)
  const onRenew = setup(data)

  await click('Renovar acesso')

  expect(onRenew).toHaveBeenCalledWith(data)
  expect(writeText).not.toHaveBeenCalled()
})
