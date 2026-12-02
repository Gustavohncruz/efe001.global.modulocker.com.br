import { Formik } from 'formik'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import { InputCodeCountryPhone } from '../index'
import { countries } from '../countries'

const renderInput = () =>
  render(
    appThemeWrapper(
      <Formik initialValues={{ country: 'BR', phone: '' }} onSubmit={jest.fn()}>
        <InputCodeCountryPhone name="phone" />
      </Formik>,
    ),
  )

const click = async (element: HTMLElement) => {
  await act(async () => {
    fireEvent.click(element)
  })
}

describe('InputCodeCountryPhone', () => {
  it('mostra a bandeira do país selecionado', () => {
    renderInput()

    expect(screen.getByAltText('Bandeira BR')).toBeInTheDocument()
  })

  it('lista as bandeiras de todos os países ao abrir o seletor', async () => {
    renderInput()

    await click(screen.getAllByRole('button')[0])

    // +1 porque a bandeira do botão continua na tela junto com a lista
    expect(screen.getAllByAltText(/^Bandeira /)).toHaveLength(
      countries.length + 1,
    )
  })

  it('troca a bandeira ao escolher outro país', async () => {
    renderInput()

    await click(screen.getAllByRole('button')[0])
    await click(screen.getByText('Portugal'))

    expect(screen.getByAltText('Bandeira PT')).toBeInTheDocument()
    expect(screen.queryByAltText('Bandeira BR')).not.toBeInTheDocument()
  })

  it('remove o zero à esquerda do telefone do Brasil', async () => {
    renderInput()
    const input = screen.getByRole('textbox') as HTMLInputElement

    await act(async () => {
      fireEvent.change(input, { target: { value: '011912349876' } })
    })

    expect(input.value).toBe('(11)91234-9876')
  })

  it('recusa o zero como primeiro dígito do telefone do Brasil', async () => {
    renderInput()
    const input = screen.getByRole('textbox') as HTMLInputElement

    await act(async () => {
      fireEvent.change(input, { target: { value: '0' } })
    })

    expect(input.value).toBe('')
  })

  it('mantém o zero à esquerda nos telefones de outros países', async () => {
    renderInput()

    await click(screen.getAllByRole('button')[0])
    await click(screen.getByText('Portugal'))

    const input = screen.getByRole('textbox') as HTMLInputElement
    await act(async () => {
      fireEvent.change(input, { target: { value: '012' } })
    })

    expect(input.value.replace(/\D/g, '')).toBe('012')
  })
})
