import { fireEvent, render, screen } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import { humanizeError } from '../humanize'
import { RetriggerCell } from '../retrigger-cell'

describe('humanizeError', () => {
  it.each([
    [
      'Erro ao obter os dados de residente',
      'O morador da encomenda não está no cadastro do condomínio.'
    ],
    [
      'Falha ao criar delivery em ews006 [0D300CC1D00006]',
      'O servidor de encomendas não aceitou a criação.'
    ],
    [
      'O dispositivo não confirmou o aviso de pendências (GatewayTimeout): {"message":"timeout"}',
      'Aviso ao dispositivo falhou: o dispositivo não respondeu a tempo (sem conexão ou fora do ar).'
    ],
    [
      'O dispositivo não confirmou o aviso de pendências (Teapot)',
      'Aviso ao dispositivo falhou: código Teapot.'
    ],
    [
      'CONSTRAINT_VIOLATION',
      'O dispositivo recusou o envio: o dado conflita com o que já existe nele.'
    ]
  ])('%s', (message, expected) => {
    expect(humanizeError(message)).toBe(expected)
  })

  it('mensagem desconhecida volta como veio; vazia vira null', () => {
    expect(humanizeError('algo novo')).toBe('algo novo')
    expect(humanizeError(null)).toBeNull()
  })
})

describe('RetriggerCell', () => {
  const renderCell = (retriggerable: boolean, onRetrigger = jest.fn()) =>
    render(
      appThemeWrapper(
        <RetriggerCell
          retriggerable={retriggerable}
          label="Falha permanente"
          tone="error"
          reason="Erro ao obter os dados de residente"
          running={false}
          onRetrigger={onRetrigger}
        />
      )
    )

  it('pode religar: mostra o botão e chama o religar', () => {
    const onRetrigger = jest.fn()
    renderCell(true, onRetrigger)

    fireEvent.click(screen.getByText('Retrigar'))

    expect(onRetrigger).toHaveBeenCalledTimes(1)
    expect(screen.queryByText('Falha permanente')).toBeNull()
  })

  it('não pode religar: sem botão, só o estado', () => {
    renderCell(false)

    expect(screen.queryByText('Retrigar')).toBeNull()
    expect(screen.getByText('Falha permanente')).toBeTruthy()
  })
})
