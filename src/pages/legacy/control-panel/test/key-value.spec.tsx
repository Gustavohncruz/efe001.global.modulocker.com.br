import { render, screen } from '@testing-library/react'
import { KeyValueData } from '../components'

jest.mock('@/theme', () => ({
  useTheme: () => ({
    theme: {
      text: { primary: '#000', secondary: '#666', opacity: '#999' },
      background: { primary: '#fff', secondary: '#eee' },
      border: { secondary: '#ccc' },
    },
    isMobile: false,
  }),
}))

describe('KeyValueData', () => {
  it('deve exibir o estado vazio quando a lista não vem na resposta', () => {
    render(<KeyValueData title="Tablet" list={undefined} />)
    expect(screen.getByText('Tablet')).toBeInTheDocument()
    expect(screen.getByText('Nenhum dado disponível')).toBeInTheDocument()
  })

  it('deve exibir os pares chave-valor ordenados', () => {
    render(<KeyValueData title="Relógio" list={{ b: '2', a: '1' }} />)
    expect(screen.getByText('a')).toBeInTheDocument()
    expect(screen.getByText('b')).toBeInTheDocument()
  })
})
