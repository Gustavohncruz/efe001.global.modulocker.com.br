/* eslint-disable @typescript-eslint/no-explicit-any */

import { BrowserRouter } from 'react-router-dom'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import { FormCondominium } from '../components/form-condominium'
import { useLoginStore } from '@/store'
import type { ICondominiumInitialValues } from '../../types'

const mockNavigate = jest.fn()

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}))

const mockGetCepInfo = jest.fn().mockResolvedValue(undefined)

jest.mock('../services', () => ({
  useZipcode: () => ({ getCepInfo: mockGetCepInfo }),
}))

jest.mock('@/store/login.store', () => ({
  useLoginStore: jest.fn(),
}))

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
    ),
  }
})

jest.mock('@/components/common', () => ({
  Tooltip: ({ children }: any) => <>{children}</>,
}))

const emptyValues: ICondominiumInitialValues = {
  name: '',
  cnpj: '',
  description: '',
  cep: '',
  rua: '',
  numero: '',
  complemento: '',
  bairro: '',
  cidade: '',
  uf: '',
  pais: 'Brasil',
  deliveryPassword: false,
  autoRenewExpiredDeliveries: false,
  validityMinutes: 720,
}

const setAccountType = (type: string) => {
  ;(useLoginStore as unknown as jest.Mock).mockReturnValue({
    currentAccount: { type },
  })
}

const renderForm = (
  props: Partial<React.ComponentProps<typeof FormCondominium>> = {},
) => {
  const onSubmit = props.onSubmit ?? jest.fn()
  render(
    <BrowserRouter>
      {appThemeWrapper(
        <FormCondominium
          initialValues={props.initialValues ?? emptyValues}
          onSubmit={onSubmit}
          loading={props.loading}
        />,
      )}
    </BrowserRouter>,
  )
  return { onSubmit }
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
  await act(async () => {})
}

const fillValidForm = async () => {
  await fill('name', 'Condomínio Alfa')
  await fill('cnpj', '52593802000156')
  await fill('description', 'Residencial')
  await fill('cep', '01001000')
  await fill('rua', 'Praça da Sé')
  await fill('numero', '100')
  await fill('bairro', 'Sé')
  await fill('cidade', 'São Paulo')
  await fill('uf', 'SP')
}

beforeEach(() => {
  jest.clearAllMocks()
  setAccountType('backoffice')
})

describe('FormCondominium — renderização', () => {
  it('deve renderizar os dados do condomínio', () => {
    renderForm()
    expect(screen.getByText('Dados do Condomínio')).toBeInTheDocument()
    expect(screen.getByText('Nome do Condomínio')).toBeInTheDocument()
    expect(screen.getByText('CNPJ')).toBeInTheDocument()
    expect(screen.getByText('Descrição do Condomínio')).toBeInTheDocument()
  })

  it('deve renderizar a seção de endereço', () => {
    renderForm()
    expect(screen.getByText('Endereço')).toBeInTheDocument()
    expect(screen.getByText('CEP')).toBeInTheDocument()
    expect(screen.getByText('Endereço do Condomínio')).toBeInTheDocument()
    expect(screen.getByText('Número')).toBeInTheDocument()
    expect(screen.getByText('Complemento')).toBeInTheDocument()
    expect(screen.getByText('Bairro')).toBeInTheDocument()
    expect(screen.getByText('Cidade')).toBeInTheDocument()
    expect(screen.getByText('Estado')).toBeInTheDocument()
  })

  it('deve renderizar a senha de entrega e a validade da credencial', () => {
    renderForm()
    expect(screen.getByText('Senha de entrega')).toBeInTheDocument()
    expect(screen.getByText('Validade da credencial')).toBeInTheDocument()
  })

  it('deve renderizar a renovação automática de encomendas vencidas', () => {
    renderForm()
    expect(
      screen.getByText('Renovação automática de encomendas vencidas'),
    ).toBeInTheDocument()
  })

  it('deve renderizar os botões Salvar e Cancelar', () => {
    renderForm()
    expect(screen.getByRole('button', { name: 'Salvar' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeInTheDocument()
  })

  it('deve voltar para a listagem ao cancelar', () => {
    renderForm()
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(mockNavigate).toHaveBeenCalledWith('/condominiums/condominiums')
  })
})

describe('FormCondominium — permissões', () => {
  it('deve liberar os campos de cadastro para o backoffice', () => {
    renderForm()
    expect(getInput('name')).not.toBeDisabled()
    expect(getInput('cnpj')).not.toBeDisabled()
    expect(getInput('description')).not.toBeDisabled()
    expect(getInput('cep')).not.toBeDisabled()
  })

  it('deve travar nome, CNPJ, descrição e CEP para as demais contas', () => {
    setAccountType('condo')
    renderForm()
    expect(getInput('name')).toBeDisabled()
    expect(getInput('cnpj')).toBeDisabled()
    expect(getInput('description')).toBeDisabled()
    expect(getInput('cep')).toBeDisabled()
  })

  it('deve manter o restante do endereço editável nas demais contas', () => {
    setAccountType('condo')
    renderForm()
    expect(getInput('rua')).not.toBeDisabled()
    expect(getInput('numero')).not.toBeDisabled()
    expect(getInput('bairro')).not.toBeDisabled()
    expect(getInput('cidade')).not.toBeDisabled()
    expect(getInput('uf')).not.toBeDisabled()
  })
})

describe('FormCondominium — validação', () => {
  it('deve exigir os campos obrigatórios ao enviar vazio', async () => {
    const { onSubmit } = renderForm()
    await submit()

    await waitFor(() => {
      expect(
        screen.getAllByText('Campo obrigatório').length,
      ).toBeGreaterThanOrEqual(1)
    })
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('deve recusar CNPJ inválido', async () => {
    const { onSubmit } = renderForm()
    await fillValidForm()
    await fill('cnpj', '11111111111111')
    await submit()

    await waitFor(() => {
      expect(screen.getByText('CNPJ inválido')).toBeInTheDocument()
    })
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('deve recusar CEP incompleto', async () => {
    const { onSubmit } = renderForm()
    await fillValidForm()
    await fill('cep', '0100')
    await submit()

    await waitFor(() => {
      expect(onSubmit).not.toHaveBeenCalled()
    })
  })
})

describe('FormCondominium — submissão', () => {
  it('deve chamar onSubmit com o formulário válido', async () => {
    const { onSubmit } = renderForm()
    await fillValidForm()
    await submit()

    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it('deve enviar os valores preenchidos', async () => {
    const { onSubmit } = renderForm()
    await fillValidForm()
    await submit()

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Condomínio Alfa',
        description: 'Residencial',
        rua: 'Praça da Sé',
        numero: '100',
        bairro: 'Sé',
        cidade: 'São Paulo',
        uf: 'SP',
      }),
      expect.anything(),
    )
  })
})

describe('FormCondominium — preenchimento pelo CEP', () => {
  beforeEach(() => jest.useFakeTimers())

  afterEach(() => {
    jest.runOnlyPendingTimers()
    jest.useRealTimers()
  })

  const typeCep = async (value: string) => {
    await act(async () => {
      fireEvent.change(getInput('cep'), { target: { value } })
    })
  }

  it('não deve consultar o CEP incompleto', async () => {
    renderForm()
    await typeCep('01001')
    act(() => jest.advanceTimersByTime(1000))
    expect(mockGetCepInfo).not.toHaveBeenCalled()
  })

  it('deve consultar o CEP completo apenas com os dígitos', async () => {
    renderForm()
    await typeCep('01001-000')
    await act(async () => {
      jest.advanceTimersByTime(800)
    })
    await act(async () => {})
    expect(mockGetCepInfo).toHaveBeenCalledWith('01001000')
  })

  it('deve preencher o endereço com o retorno da consulta', async () => {
    mockGetCepInfo.mockResolvedValueOnce({
      street: 'Praça da Sé',
      neighborhood: 'Sé',
      city: 'São Paulo',
      uf: 'SP',
    })
    renderForm()
    await typeCep('01001000')
    await act(async () => {
      jest.advanceTimersByTime(800)
    })
    await act(async () => {})

    expect(getInput('rua')).toHaveValue('Praça da Sé')
    expect(getInput('bairro')).toHaveValue('Sé')
    expect(getInput('cidade')).toHaveValue('São Paulo')
    expect(getInput('uf')).toHaveValue('SP')
  })

  it('deve manter o endereço quando a consulta falha', async () => {
    mockGetCepInfo.mockRejectedValueOnce(new Error('CEP inválido'))
    renderForm()
    await act(async () => {
      fireEvent.change(getInput('rua'), {
        target: { value: 'Rua Preenchida' },
      })
    })
    await typeCep('99999999')
    await act(async () => {
      jest.advanceTimersByTime(800)
    })
    await act(async () => {})

    expect(getInput('rua')).toHaveValue('Rua Preenchida')
  })

  it('não deve repetir a consulta do mesmo CEP', async () => {
    renderForm()
    await typeCep('01001000')
    await act(async () => {
      jest.advanceTimersByTime(800)
    })
    await act(async () => {})
    await typeCep('01001-000')
    await act(async () => {
      jest.advanceTimersByTime(800)
    })
    await act(async () => {})

    expect(mockGetCepInfo).toHaveBeenCalledTimes(1)
  })
})
