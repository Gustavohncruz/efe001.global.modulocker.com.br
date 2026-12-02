import { BrowserRouter } from 'react-router-dom'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { FormAgent } from '../components'
import { useAgentProfileOptions } from '../services'
import {
  useServicesCondoAdmin,
  useServicesCondoContext,
} from '../../helpers/condo-context'
import { useLoginStore } from '@/store'
import { appThemeWrapper } from '@/theme'
import type { IAgentFormValues } from '../../types'

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}))

jest.mock('../services', () => ({
  useAgentProfileOptions: jest.fn(),
}))

jest.mock('../../helpers/condo-context', () => ({
  useServicesCondoAdmin: jest.fn(),
  useServicesCondoContext: jest.fn(),
}))

jest.mock('@/store/login.store', () => ({
  useLoginStore: jest.fn(),
}))

const mockSubmit = jest.fn()

const initialValues: IAgentFormValues = {
  name: 'Maria Souza',
  docType: 'CNPJ',
  document: '52593802000156',
  phone: '11999998888',
  condos: 'condo-1',
  profileId: 'profile-1',
  useManagementApp: false,
  canUseSupport: false,
  masterAdmin: false,
  isCondoPhone: false,
}

const setProfile = (profile: string) => {
  ;(useLoginStore as unknown as jest.Mock).mockReturnValue({
    currentAccount: { type: 'backoffice', profile },
  })
}

const renderForm = (values: IAgentFormValues = initialValues) =>
  render(
    appThemeWrapper(
      <BrowserRouter>
        <FormAgent
          initialValues={values}
          onSubmit={mockSubmit}
          condoId="condo-1"
        />
      </BrowserRouter>,
    ),
  )

const submit = async (label = 'Adicionar') => {
  fireEvent.click(screen.getByText(label))
  await waitFor(() => expect(mockSubmit).toHaveBeenCalled())
  return mockSubmit.mock.calls[0][0]
}

beforeEach(() => {
  jest.clearAllMocks()
  ;(useAgentProfileOptions as jest.Mock).mockReturnValue({
    profileOptions: [{ value: 'profile-1', label: 'Zelador' }],
    loadingProfiles: false,
  })
  ;(useServicesCondoAdmin as jest.Mock).mockReturnValue({
    adminData: undefined,
    loadingAdmin: false,
  })
  ;(useServicesCondoContext as jest.Mock).mockReturnValue({
    condoName: 'Condomínio Alfa',
    loadingCondo: false,
  })
  setProfile('devops')
})

describe('FormAgent', () => {
  it('deve incluir o agente do suporte como administrador', async () => {
    setProfile('suporte')
    renderForm({ ...initialValues, docType: 'CPF', document: '12345678909' })
    const values = await submit()
    expect(values.masterAdmin).toBe(true)
    expect(values.useManagementApp).toBe(true)
    expect(values.canUseSupport).toBe(true)
    expect(values.docType).toBe('CPF')
  })

  it('não deve permitir ao suporte desmarcar o administrador', async () => {
    setProfile('suporte')
    renderForm({ ...initialValues, docType: 'CPF', document: '12345678909' })
    fireEvent.click(screen.getByText('Agente Administrador'))
    const values = await submit()
    expect(values.masterAdmin).toBe(true)
  })

  it('deve preservar as flags dos demais perfis', async () => {
    renderForm()
    const values = await submit()
    expect(values.masterAdmin).toBe(false)
    expect(values.useManagementApp).toBe(false)
    expect(values.docType).toBe('CNPJ')
  })

  it('não deve forçar o administrador na edição pelo suporte', async () => {
    setProfile('suporte')
    renderForm({ ...initialValues, id: 'agent-1' })
    const values = await submit('Salvar')
    expect(values.masterAdmin).toBe(false)
  })

  it('deve desabilitar o telefone na edição', () => {
    const { container } = renderForm({ ...initialValues, id: 'agent-1' })
    expect(container.querySelector('input[name="phone"]')).toBeDisabled()
  })

  it('deve manter o telefone editável no cadastro', () => {
    const { container } = renderForm()
    expect(container.querySelector('input[name="phone"]')).toBeEnabled()
  })
})
