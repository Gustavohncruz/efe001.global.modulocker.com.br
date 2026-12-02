import { BrowserRouter } from 'react-router-dom'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom'
import { appThemeWrapper } from '@/theme'
import { FormResetPassword } from '../components/form-reset-password'
import type { ResetPasswordFormValues } from '../types'

const mockInitialValues: ResetPasswordFormValues = {
  password: '',
  confirmPassword: '',
}

const renderFormResetPassword = (
  onSubmit = jest.fn(),
  initialValues = mockInitialValues,
) => {
  return render(
    <BrowserRouter>
      {appThemeWrapper(
        <FormResetPassword initialValues={initialValues} onSubmit={onSubmit} />,
      )}
    </BrowserRouter>,
  )
}

const getPasswordInput = () =>
  document.querySelector('input[name="password"]') as HTMLInputElement

const getConfirmPasswordInput = () =>
  document.querySelector('input[name="confirmPassword"]') as HTMLInputElement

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

const VALID_PASSWORD = 'Senha@123'

describe('FormResetPassword', () => {
  describe('Renderização', () => {
    it('deve renderizar o título do formulário', () => {
      renderFormResetPassword()
      expect(screen.getByText('Redefinir Senha')).toBeInTheDocument()
    })

    it('deve renderizar o campo de senha', () => {
      renderFormResetPassword()
      expect(screen.getByText('Senha')).toBeInTheDocument()
    })

    it('deve renderizar o campo de confirmar senha', () => {
      renderFormResetPassword()
      expect(screen.getByText('Confirmar Senha')).toBeInTheDocument()
    })

    it('deve renderizar a instrução de requisitos da senha', () => {
      renderFormResetPassword()
      expect(
        screen.getByText(/A senha deve conter no mínimo 8 caracteres/),
      ).toBeInTheDocument()
    })

    it('deve renderizar o botão de enviar', () => {
      renderFormResetPassword()
      expect(screen.getByRole('button', { name: 'Enviar' })).toBeInTheDocument()
    })
  })

  describe('Validação - Campos obrigatórios', () => {
    it('deve exibir erro quando a senha está vazia', async () => {
      renderFormResetPassword()

      await clickSubmit()

      await waitFor(() => {
        expect(
          screen.getAllByText('Campo obrigatório').length,
        ).toBeGreaterThanOrEqual(1)
      })
    })

    it('deve exibir erro quando a confirmação de senha está vazia', async () => {
      renderFormResetPassword()

      await fillInput(getPasswordInput(), VALID_PASSWORD)
      await clickSubmit()

      await waitFor(() => {
        expect(screen.getByText('Campo obrigatório')).toBeInTheDocument()
      })
    })
  })

  describe('Validação - Regras da senha', () => {
    it('deve exibir erro quando a senha tem menos de 8 caracteres', async () => {
      renderFormResetPassword()

      await fillInput(getPasswordInput(), 'Se@1abc')
      await clickSubmit()

      await waitFor(() => {
        expect(
          screen.getByText('A senha deve ter pelo menos 8 caracteres'),
        ).toBeInTheDocument()
      })
    })

    it('deve exibir erro quando a senha não contém letra maiúscula', async () => {
      renderFormResetPassword()

      await fillInput(getPasswordInput(), 'senha@123')
      await clickSubmit()

      await waitFor(() => {
        expect(
          screen.getByText(
            'A senha deve conter pelo menos uma letra maiúscula',
          ),
        ).toBeInTheDocument()
      })
    })

    it('deve exibir erro quando a senha não contém letra minúscula', async () => {
      renderFormResetPassword()

      await fillInput(getPasswordInput(), 'SENHA@123')
      await clickSubmit()

      await waitFor(() => {
        expect(
          screen.getByText(
            'A senha deve conter pelo menos uma letra minúscula',
          ),
        ).toBeInTheDocument()
      })
    })

    it('deve exibir erro quando a senha não contém número', async () => {
      renderFormResetPassword()

      await fillInput(getPasswordInput(), 'Senha@abc')
      await clickSubmit()

      await waitFor(() => {
        expect(
          screen.getByText('A senha deve conter pelo menos um número'),
        ).toBeInTheDocument()
      })
    })

    it('deve exibir erro quando a senha não contém caractere especial', async () => {
      renderFormResetPassword()

      await fillInput(getPasswordInput(), 'Senha1234')
      await clickSubmit()

      await waitFor(() => {
        expect(
          screen.getByText(
            'A senha deve conter pelo menos um caractere especial (+ . - [ ] * ~ _ @ # : ?)',
          ),
        ).toBeInTheDocument()
      })
    })

    it('deve exibir erro quando a senha contém espaços', async () => {
      renderFormResetPassword()

      await fillInput(getPasswordInput(), 'Senha @123')
      await clickSubmit()

      await waitFor(() => {
        expect(
          screen.getByText('A senha não pode conter espaços'),
        ).toBeInTheDocument()
      })
    })
  })

  describe('Validação - Confirmação de senha', () => {
    it('deve exibir erro quando as senhas não coincidem', async () => {
      renderFormResetPassword()

      await fillInput(getPasswordInput(), VALID_PASSWORD)
      await fillInput(getConfirmPasswordInput(), 'Outra@123')
      await clickSubmit()

      await waitFor(() => {
        expect(
          screen.getByText('As senhas devem ser iguais'),
        ).toBeInTheDocument()
      })
    })
  })

  describe('Submissão', () => {
    it('deve chamar onSubmit quando o formulário é válido', async () => {
      const mockOnSubmit = jest.fn()
      renderFormResetPassword(mockOnSubmit)

      await fillInput(getPasswordInput(), VALID_PASSWORD)
      await fillInput(getConfirmPasswordInput(), VALID_PASSWORD)

      await act(async () => {
        await clickSubmit()
      })

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledTimes(1)
      })
    })

    it('deve enviar os valores corretos de senha no submit', async () => {
      const mockOnSubmit = jest.fn()
      renderFormResetPassword(mockOnSubmit)

      await fillInput(getPasswordInput(), VALID_PASSWORD)
      await fillInput(getConfirmPasswordInput(), VALID_PASSWORD)

      await act(async () => {
        await clickSubmit()
      })

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith(
          expect.objectContaining({
            password: VALID_PASSWORD,
            confirmPassword: VALID_PASSWORD,
          }),
        )
      })
    })

    it('não deve chamar onSubmit quando o formulário é inválido', async () => {
      const mockOnSubmit = jest.fn()
      renderFormResetPassword(mockOnSubmit)

      await clickSubmit()

      await waitFor(() => {
        expect(mockOnSubmit).not.toHaveBeenCalled()
      })
    })

    it('deve aceitar todos os caracteres especiais permitidos', async () => {
      const specialChars = ['+', '.', '-', '[', ']', '*', '~', '_', '@', '#', ':', '?']

      for (const char of specialChars) {
        const mockOnSubmit = jest.fn()
        const { unmount } = render(
          <BrowserRouter>
            {appThemeWrapper(
              <FormResetPassword
                initialValues={mockInitialValues}
                onSubmit={mockOnSubmit}
              />,
            )}
          </BrowserRouter>,
        )

        const password = `Senha${char}12`
        await fillInput(
          document.querySelector('input[name="password"]') as HTMLInputElement,
          password,
        )
        await fillInput(
          document.querySelector('input[name="confirmPassword"]') as HTMLInputElement,
          password,
        )

        await act(async () => {
          fireEvent.click(screen.getByRole('button', { name: 'Enviar' }))
        })

        await waitFor(() => {
          expect(mockOnSubmit).toHaveBeenCalledTimes(1)
        })

        unmount()
      }
    })
  })
})
