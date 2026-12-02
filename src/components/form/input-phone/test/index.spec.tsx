import { act, render, screen, fireEvent } from '@testing-library/react'
import { Formik } from 'formik'
import { appThemeWrapper } from '@/theme'
import { InputPhone } from '../index'

const renderField = (initial = '') =>
  render(
    appThemeWrapper(
      <Formik initialValues={{ phone: initial }} onSubmit={jest.fn()}>
        <InputPhone name="phone" label="Telefone" />
      </Formik>,
    ),
  )

const typePhone = async (value: string) => {
  const input = screen.getByRole('textbox') as HTMLInputElement
  await act(async () => {
    fireEvent.change(input, { target: { value } })
  })
  return input
}

describe('InputPhone', () => {
  it('deve alertar sobre o telefone de 8 dígitos', async () => {
    renderField()
    const input = await typePhone('1133334444')
    expect(
      screen.getByText('Atenção: Telefone com 8 dígitos'),
    ).toBeInTheDocument()
    expect(input.style.borderColor).toBe('var(--app-text-warning)')
  })

  it('não deve alertar sobre o telefone de 9 dígitos', async () => {
    renderField()
    await typePhone('11933334444')
    expect(
      screen.queryByText('Atenção: Telefone com 8 dígitos'),
    ).not.toBeInTheDocument()
  })

  it('não deve alertar durante a digitação', async () => {
    renderField()
    await typePhone('113333444')
    expect(
      screen.queryByText('Atenção: Telefone com 8 dígitos'),
    ).not.toBeInTheDocument()
  })

  it('deve remover o zero à esquerda do número colado', async () => {
    renderField()
    const input = await typePhone('011912349876')
    expect(input.value).toBe('(11) 91234-9876')
  })

  it('deve escolher a máscara pelo número já sem o zero', async () => {
    renderField()
    const input = await typePhone('01133334444')
    expect(input.value).toBe('(11) 3333-4444')
  })

  it('deve remover zeros à esquerda separados por outros caracteres', async () => {
    renderField()
    const input = await typePhone('0 (0) 11 91234-9876')
    expect(input.value).toBe('(11) 91234-9876')
  })

  it('deve recusar o zero como primeiro dígito', async () => {
    renderField()
    const input = await typePhone('0')
    expect(input.value).toBe('')
  })

  it('deve aceitar o zero depois do primeiro dígito', async () => {
    renderField()
    const input = await typePhone('1100009876')
    expect(input.value).toBe('(11) 0000-9876')
  })
})
