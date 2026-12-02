/* eslint-disable @typescript-eslint/no-explicit-any */

import { BrowserRouter } from 'react-router-dom'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import { FormOwner } from '../components/form-owner'
import type { IOwnerInitialValues } from '../../types'

const mockNavigate = jest.fn()
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate
}))

const mockGetCepInfo = jest.fn().mockResolvedValue(undefined)
jest.mock('../services', () => ({
  useZipcode: () => ({ getCepInfo: mockGetCepInfo })
}))

// FormWrapper real (de wrappers-view) puxa um barrel pesado; reimplementamos
// fielmente: Formik + Form + botões Salvar/Cancelar, mantendo a validação real.
jest.mock('@/components/wrappers-view', () => {
  const { Formik, Form } = jest.requireActual('formik')
  return {
    FormWrapper: ({
      children,
      onCancel,
      confirmLabel = 'Salvar',
      cancelLabel = 'Cancelar',
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      loading,
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      readonly,
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      confirmDisabled,
      ...formikProps
    }: any) => (
      <Formik {...formikProps}>
        <Form>
          <div>{children}</div>
          {onCancel && (
            <button type="button" onClick={onCancel}>
              {cancelLabel}
            </button>
          )}
          <button type="submit">{confirmLabel}</button>
        </Form>
      </Formik>
    )
  }
})

jest.mock('@/components/common', () => ({
  Tooltip: ({ children }: any) => <>{children}</>
}))

const emptyValues: IOwnerInitialValues = {
  name: '',
  cnpj: '',
  fantasyName: '',
  email: '',
  zipcode: '',
  street: '',
  number: '',
  complement: '',
  neighborhood: '',
  city: '',
  uf: '',
  supportPhone: ''
}

const renderForm = (
  props: Partial<React.ComponentProps<typeof FormOwner>> = {}
) => {
  const formSubmit = props.formSubmit ?? jest.fn()
  render(
    <BrowserRouter>
      {appThemeWrapper(
        <FormOwner
          initialValues={props.initialValues ?? (emptyValues as any)}
          formSubmit={formSubmit}
          loading={props.loading}
        />
      )}
    </BrowserRouter>
  )
  return { formSubmit }
}

const getInput = (name: string) =>
  document.querySelector(`input[name="${name}"]`) as HTMLInputElement

const fill = async (name: string, value: string) => {
  await act(async () => {
    fireEvent.change(getInput(name), { target: { value } })
  })
}

const submit = async () => {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Salvar' }))
  })
}

const fillValidForm = async () => {
  await fill('name', 'Empresa Teste')
  await fill('cnpj', '52593802000156')
  await fill('fantasyName', 'Fantasia Teste')
  await fill('zipcode', '01001000')
  await fill('street', 'Rua das Flores')
  await fill('number', '100')
  await fill('neighborhood', 'Centro')
  await fill('city', 'São Paulo')
  await fill('uf', 'SP')
  await fill('supportPhone', '11999998888')
}

describe('FormOwner', () => {
  beforeEach(() => jest.clearAllMocks())

  describe('Renderização', () => {
    it('deve renderizar os campos principais da empresa', () => {
      renderForm()
      expect(screen.getByText('Razão Social')).toBeInTheDocument()
      expect(screen.getByText('CNPJ')).toBeInTheDocument()
      expect(screen.getByText('Nome Fantasia')).toBeInTheDocument()
      expect(screen.getByText('E-mail')).toBeInTheDocument()
    })

    it('deve renderizar a seção e os campos de endereço', () => {
      renderForm()
      expect(screen.getByText('Endereço')).toBeInTheDocument()
      expect(screen.getByText('CEP')).toBeInTheDocument()
      expect(screen.getByText('Logradouro')).toBeInTheDocument()
      expect(screen.getByText('Número')).toBeInTheDocument()
      expect(screen.getByText('Bairro')).toBeInTheDocument()
      expect(screen.getByText('Cidade')).toBeInTheDocument()
      expect(screen.getByText('Estado')).toBeInTheDocument()
    })

    it('deve renderizar o campo de telefone de atendimento', () => {
      renderForm()
      expect(
        screen.getByText('Telefone do Atendimento ao Cliente')
      ).toBeInTheDocument()
    })

    it('deve renderizar os botões Salvar e Cancelar', () => {
      renderForm()
      expect(
        screen.getByRole('button', { name: 'Salvar' })
      ).toBeInTheDocument()
      expect(
        screen.getByRole('button', { name: 'Cancelar' })
      ).toBeInTheDocument()
    })
  })

  describe('Validação', () => {
    it('deve exibir erros de campo obrigatório ao enviar vazio', async () => {
      const { formSubmit } = renderForm()
      await submit()

      await waitFor(() => {
        expect(
          screen.getAllByText('Campo obrigatório').length
        ).toBeGreaterThanOrEqual(1)
      })
      expect(formSubmit).not.toHaveBeenCalled()
    })

    it('deve exibir erro para CNPJ inválido', async () => {
      const { formSubmit } = renderForm()
      await fillValidForm()
      await fill('cnpj', '11111111111111')
      await submit()

      await waitFor(() => {
        expect(screen.getByText('CNPJ inválido')).toBeInTheDocument()
      })
      expect(formSubmit).not.toHaveBeenCalled()
    })
  })

  describe('Submissão', () => {
    it('deve chamar formSubmit quando o formulário é válido', async () => {
      const { formSubmit } = renderForm()
      await fillValidForm()
      await submit()

      await waitFor(() => {
        expect(formSubmit).toHaveBeenCalledTimes(1)
      })
    })

    it('deve normalizar supportPhone para apenas dígitos no submit', async () => {
      const { formSubmit } = renderForm()
      await fillValidForm()
      await submit()

      await waitFor(() => {
        expect(formSubmit).toHaveBeenCalledWith(
          expect.objectContaining({
            name: 'Empresa Teste',
            supportPhone: '11999998888'
          })
        )
      })
    })
  })

  describe('Interações', () => {
    it('deve navegar ao clicar em Cancelar', () => {
      renderForm()
      fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
      expect(mockNavigate).toHaveBeenCalledWith('/guarda-volumes/owners')
    })

    it('deve desabilitar campos informados em disabledFields', () => {
      renderForm({
        initialValues: {
          ...emptyValues,
          disabledFields: { name: true, cnpj: true }
        } as any
      })
      expect(getInput('name')).toBeDisabled()
      expect(getInput('cnpj')).toBeDisabled()
      expect(getInput('fantasyName')).not.toBeDisabled()
    })
  })
})
