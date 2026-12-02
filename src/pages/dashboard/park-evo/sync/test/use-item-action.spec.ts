import { act, renderHook } from '@testing-library/react'
import type { RetriggerResult } from '@/pages/dashboard/types'
import { useItemAction, type ItemActionTexts } from '../use-item-action'

const mockToastOk = jest.fn()
const mockToastErro = jest.fn()

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: {
    promise: (
      promise: Promise<string>,
      opts: {
        success: (value: string) => string
        error: (error: unknown) => string
      }
    ) =>
      promise.then(
        (value) => mockToastOk(opts.success(value)),
        (error) => {
          mockToastErro(opts.error(error))
          throw error
        }
      )
  }
}))

const texts: ItemActionTexts = {
  loading: 'Cancelando...',
  refused: 'não cancelado',
  failure: 'Falha ao cancelar.',
  successOne: (result) => `${result.message}.`,
  successMany: (accepted, total) => `${accepted.length} de ${total}.`,
  noneAccepted: 'Nenhum cancelado.'
}

const setup = (action: (ids: string[]) => Promise<RetriggerResult[]>) => {
  const refresh = jest.fn()
  return {
    refresh,
    ...renderHook(() => useItemAction(action, refresh, texts))
  }
}

beforeEach(() => jest.clearAllMocks())

describe('useItemAction', () => {
  it('lote: um pedido, recusa por linha e resumo do que foi aceito', async () => {
    const action = jest.fn().mockResolvedValue([
      { id: 'a', success: true, message: 'ok' },
      { id: 'b', success: false, message: 'em andamento' }
    ])
    const { result, refresh } = setup(action)

    await act(() => result.current.run(['a', 'b']))

    expect(action).toHaveBeenCalledWith(['a', 'b'])
    expect(mockToastOk).toHaveBeenCalledWith('1 de 2.')
    expect(result.current.refused).toEqual({ b: 'em andamento' })
    expect(refresh).toHaveBeenCalledTimes(1)
  })

  it('lote sem nenhum aceito vira erro, com a recusa em cada linha', async () => {
    const action = jest.fn().mockResolvedValue([
      { id: 'a', success: false },
      { id: 'b', success: false, message: 'já resolvido' }
    ])
    const { result } = setup(action)

    await act(() => result.current.run(['a', 'b']))

    expect(mockToastErro).toHaveBeenCalledWith('Nenhum cancelado.')
    expect(result.current.refused).toEqual({
      a: 'não cancelado',
      b: 'já resolvido'
    })
  })

  it('ignora o id que já está rodando e marca só os do pedido', async () => {
    let resolve: (value: RetriggerResult[]) => void = () => {}
    const action = jest.fn(
      () => new Promise<RetriggerResult[]>((done) => (resolve = done))
    )
    const { result } = setup(action)

    act(() => {
      void result.current.run(['a'])
    })
    expect(result.current.isRunning('a')).toBe(true)
    expect(result.current.busy).toBe(true)

    act(() => {
      void result.current.run(['a', 'b'])
    })
    expect(action).toHaveBeenLastCalledWith(['b'])

    await act(async () => resolve([{ id: 'b', success: true, message: 'ok' }]))
  })
})
