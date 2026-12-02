import { render, screen, act } from '@testing-library/react'
import {
  CommandCenterProvider,
  useCommandCenter,
} from '../context/command-center-context'

const TestConsumer = () => {
  const { data, setData, querySQL } = useCommandCenter()
  return (
    <div>
      <span data-testid="data">{JSON.stringify(data)}</span>
      <span data-testid="query-list">{JSON.stringify(querySQL.query)}</span>
      <button
        data-testid="set-data"
        onClick={() => setData('testKey', 'testValue')}
      >
        Set Data
      </button>
      <button
        data-testid="add-query"
        onClick={() => querySQL.setQuery('SELECT * FROM test')}
      >
        Add Query
      </button>
    </div>
  )
}

describe('CommandCenterContext', () => {
  describe('CommandCenterProvider', () => {
    it('deve fornecer dados iniciais vazios', () => {
      render(
        <CommandCenterProvider>
          <TestConsumer />
        </CommandCenterProvider>,
      )
      expect(screen.getByTestId('data')).toHaveTextContent('{}')
    })

    it('deve fornecer a lista de queries SQL padrão', () => {
      render(
        <CommandCenterProvider>
          <TestConsumer />
        </CommandCenterProvider>,
      )
      const queries = JSON.parse(
        screen.getByTestId('query-list').textContent!,
      )
      expect(queries).toHaveLength(5)
      expect(queries[0]).toBe('[/script]')
      expect(queries).toContain('select * from tb_usuarios')
    })

    it('deve atualizar dados ao chamar setData', () => {
      render(
        <CommandCenterProvider>
          <TestConsumer />
        </CommandCenterProvider>,
      )
      act(() => {
        screen.getByTestId('set-data').click()
      })
      expect(screen.getByTestId('data')).toHaveTextContent(
        JSON.stringify({ testKey: 'testValue' }),
      )
    })

    it('deve adicionar query ao chamar setQuery', () => {
      render(
        <CommandCenterProvider>
          <TestConsumer />
        </CommandCenterProvider>,
      )
      act(() => {
        screen.getByTestId('add-query').click()
      })
      const queries = JSON.parse(
        screen.getByTestId('query-list').textContent!,
      )
      // A query mais recente entra no topo: é a que o usuário quer reexecutar.
      expect(queries).toHaveLength(6)
      expect(queries[0]).toBe('SELECT * FROM test')
    })
  })

  describe('useCommandCenter', () => {
    it('deve lançar erro quando usado fora do Provider', () => {
      const consoleSpy = jest
        .spyOn(console, 'error')
        .mockImplementation(() => {})
      expect(() => render(<TestConsumer />)).toThrow(
        'useCommandCenter must be used within a CommandCenterProvider',
      )
      consoleSpy.mockRestore()
    })
  })
})
