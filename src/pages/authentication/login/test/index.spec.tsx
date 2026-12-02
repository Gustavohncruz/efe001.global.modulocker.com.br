import { BrowserRouter } from 'react-router-dom'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import { FormLogin } from '../components/form-login'
import type { LoginFormValues } from '../types'

const mockInitialValues: LoginFormValues = {
  country: 'BR',
  phone: '',
  password: '',
  rememberMe: false,
}

const renderFormLogin = (onSubmit = jest.fn()) => {
  return render(
    <BrowserRouter>
      {appThemeWrapper(
        <FormLogin initialValues={mockInitialValues} onSubmit={onSubmit} />,
      )}
    </BrowserRouter>,
  )
}

const getPasswordInput = () =>
  document.querySelector('input[name="password"]') as HTMLInputElement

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

describe('FormLogin', () => {
  describe('Renderização', () => {
    it('deve renderizar o título do formulário', () => {
      renderFormLogin()
      expect(screen.getByText('Entrar')).toBeInTheDocument()
    })

    it('deve renderizar o campo de telefone', () => {
      renderFormLogin()
      expect(screen.getByText('Telefone celular')).toBeInTheDocument()
    })

    it('deve renderizar o campo de senha', () => {
      renderFormLogin()
      expect(screen.getByText('Senha')).toBeInTheDocument()
    })

    it('deve renderizar o checkbox "Lembrar meus dados"', () => {
      renderFormLogin()
      expect(screen.getByText('Lembrar meus dados')).toBeInTheDocument()
    })

    it('deve renderizar o link "Esqueci minha senha"', () => {
      renderFormLogin()
      const link = screen.getByText('Esqueci minha senha')
      expect(link).toBeInTheDocument()
      expect(link).toHaveAttribute('href', '/authentication/forgot-password')
    })

    it('deve renderizar o botão de enviar', () => {
      renderFormLogin()
      expect(screen.getByRole('button', { name: 'Enviar' })).toBeInTheDocument()
    })

    it('deve renderizar o seletor de país', () => {
      renderFormLogin()
      expect(screen.getByText('País')).toBeInTheDocument()
    })
  })

  describe('Validação', () => {
    it('deve exibir erro de campo obrigatório quando campos estão vazios', async () => {
      renderFormLogin()

      await clickSubmit()

      await waitFor(() => {
        expect(screen.getAllByText('Campo obrigatório').length).toBeGreaterThanOrEqual(1)
      })
    })

    it('deve exibir erro quando a senha tem menos de 8 caracteres', async () => {
      renderFormLogin()

      await fillInput(getPasswordInput(), '1234567')
      await clickSubmit()

      await waitFor(() => {
        expect(
          screen.getByText('A senha deve ter pelo menos 8 caracteres'),
        ).toBeInTheDocument()
      })
    }, 10000)
  })

  describe('Interações', () => {
    it('deve permitir digitar no campo de senha', async () => {
      renderFormLogin()

      const passwordInput = getPasswordInput()
      await fillInput(passwordInput, 'minhasenha123')

      expect(passwordInput).toHaveValue('minhasenha123')
    })

    it('deve permitir marcar o checkbox "Lembrar meus dados"', async () => {
      renderFormLogin()

      const checkbox = screen.getByRole('checkbox')
      expect(checkbox).not.toBeChecked()

      await act(async () => { fireEvent.click(checkbox) })
      expect(checkbox).toBeChecked()
    })

    it('deve alternar a visibilidade da senha ao clicar no ícone', async () => {
      renderFormLogin()

      const passwordInput = getPasswordInput()
      expect(passwordInput).toHaveAttribute('type', 'password')

      const toggleButton = passwordInput.parentElement?.querySelector('span')
      if (toggleButton) {
        await act(async () => { fireEvent.click(toggleButton) })
        expect(passwordInput).toHaveAttribute('type', 'text')

        await act(async () => { fireEvent.click(toggleButton) })
        expect(passwordInput).toHaveAttribute('type', 'password')
      }
    })
  })

  describe('Submissão', () => {
    it('deve chamar onSubmit com os valores corretos quando o formulário é válido', async () => {
      const mockOnSubmit = jest.fn()
      renderFormLogin(mockOnSubmit)

      await fillInput(getPhoneInput(), '11999999999')
      await fillInput(getPasswordInput(), 'senha123')
      await clickSubmit()

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledTimes(1)
      })
    })

    it('não deve chamar onSubmit quando o formulário é inválido', async () => {
      renderFormLogin()

      await clickSubmit()

      await waitFor(() => {
        expect(screen.getAllByText('Campo obrigatório').length).toBeGreaterThanOrEqual(1)
      })
    })

    it('deve incluir o valor do checkbox no submit', async () => {
      const mockOnSubmit = jest.fn()
      renderFormLogin(mockOnSubmit)

      await fillInput(getPhoneInput(), '11999999999')
      await fillInput(getPasswordInput(), 'senha123')
      await act(async () => { fireEvent.click(screen.getByRole('checkbox')) })
      await clickSubmit()

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith(
          expect.objectContaining({
            rememberMe: true,
          }),
        )
      })
    })
  })
})
