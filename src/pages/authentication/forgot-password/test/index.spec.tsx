import { BrowserRouter } from 'react-router-dom'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import { FormForgotPassword } from '../components/form-forgot-password'
import type { ForgotPasswordFormValues } from '../types'

const mockInitialValues: ForgotPasswordFormValues = {
  country: 'BR',
  phone: '',
}

const renderFormForgotPassword = (onSubmit = jest.fn()) => {
  return render(
    <BrowserRouter>
      {appThemeWrapper(
        <FormForgotPassword initialValues={mockInitialValues} onSubmit={onSubmit} />,
      )}
    </BrowserRouter>,
  )
}

const getPhoneInput = () =>
  document.querySelector('input[name="phone"]') as HTMLInputElement

const fillInput = async (input: HTMLInputElement, value: string) => {
  await act(async () => {
    fireEvent.change(input, { target: { value } })
  })
}

const clickSubmit = async () => {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Enviar' }))
  })
}

describe('FormForgotPassword', () => {
  describe('Renderização', () => {
    it('deve renderizar o título do formulário', () => {
      renderFormForgotPassword()
      expect(screen.getByText('Esqueci minha senha')).toBeInTheDocument()
    })

    it('deve renderizar a instrução para o usuário', () => {
      renderFormForgotPassword()
      expect(
        screen.getByText(
          'Informe o telefone celular para receber o link de redefinição de senha',
        ),
      ).toBeInTheDocument()
    })

    it('deve renderizar o campo de telefone', () => {
      renderFormForgotPassword()
      expect(screen.getByText('Telefone celular')).toBeInTheDocument()
    })

    it('deve renderizar o seletor de país', () => {
      renderFormForgotPassword()
      expect(screen.getByText('País')).toBeInTheDocument()
    })

    it('deve renderizar o link "Entrar com telefone"', () => {
      renderFormForgotPassword()
      const link = screen.getByText('Entrar com telefone')
      expect(link).toBeInTheDocument()
      expect(link).toHaveAttribute('href', '/authentication/login')
    })

    it('deve renderizar o botão de enviar', () => {
      renderFormForgotPassword()
      expect(screen.getByRole('button', { name: 'Enviar' })).toBeInTheDocument()
    })
  })

  describe('Validação', () => {
    it('deve exibir erro quando o telefone está vazio e o formulário é submetido', async () => {
      renderFormForgotPassword()

      await clickSubmit()

      await waitFor(() => {
        expect(screen.getByText('Campo obrigatório')).toBeInTheDocument()
      })
    })

    it('deve exibir erro quando o telefone está incompleto', async () => {
      renderFormForgotPassword()

      await fillInput(getPhoneInput(), '119999')
      await clickSubmit()

      await waitFor(() => {
        expect(screen.getByText('Número de telefone inválido')).toBeInTheDocument()
      })
    })

    it('deve exibir erro quando o telefone tem muitos números repetidos', async () => {
      renderFormForgotPassword()

      await fillInput(getPhoneInput(), '11111111111')
      await clickSubmit()

      await waitFor(() => {
        expect(screen.getByText('Número de telefone inválido')).toBeInTheDocument()
      })
    })
  })

  describe('Interações', () => {
    it('deve permitir digitar no campo de telefone', async () => {
      renderFormForgotPassword()

      const phoneInput = getPhoneInput()
      await fillInput(phoneInput, '11987654321')

      expect(phoneInput.value.replace(/\D/g, '')).toBe('11987654321')
    })
  })

  describe('Submissão', () => {
    it('deve chamar onSubmit com os valores corretos quando o formulário é válido', async () => {
      const mockOnSubmit = jest.fn()
      renderFormForgotPassword(mockOnSubmit)

      await fillInput(getPhoneInput(), '11987654321')
      await clickSubmit()

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledTimes(1)
      })
    })

    it('deve incluir o país selecionado no submit', async () => {
      const mockOnSubmit = jest.fn()
      renderFormForgotPassword(mockOnSubmit)

      await fillInput(getPhoneInput(), '11987654321')
      await clickSubmit()

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith(
          expect.objectContaining({
            country: 'BR',
          }),
        )
      })
    })

    it('não deve chamar onSubmit quando o formulário é inválido', async () => {
      const mockOnSubmit = jest.fn()
      renderFormForgotPassword(mockOnSubmit)

      await clickSubmit()

      await waitFor(() => {
        expect(mockOnSubmit).not.toHaveBeenCalled()
      })
    })

    it('não deve chamar onSubmit quando o telefone tem muitos números repetidos', async () => {
      const mockOnSubmit = jest.fn()
      renderFormForgotPassword(mockOnSubmit)

      await fillInput(getPhoneInput(), '99999999999')
      await clickSubmit()

      await waitFor(() => {
        expect(mockOnSubmit).not.toHaveBeenCalled()
      })
    })
  })
})
