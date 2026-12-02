import { act, fireEvent, render, renderHook, screen } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import type { RetriggerResult } from '@/pages/dashboard/types'
import { detailJson } from '../detail-json'
import { SyncTimelinePanel } from '../sync-timeline-panel'
import { REFUSAL_TTL_MS, useRetrigger } from '../use-retrigger'

const mockTimeline = jest.fn()

jest.mock('../../services', () => ({
  useServicesGetSyncTimeline: (...args: unknown[]) => mockTimeline(...args)
}))

describe('detailJson', () => {
  it('corta string longa e lista grande', () => {
    const parsed = JSON.parse(
      detailJson({
        foto: 'A'.repeat(1000),
        itens: Array.from({ length: 60 }, (_, i) => i),
        curto: 'ok'
      })
    )

    expect(parsed.foto).toBe(`${'A'.repeat(300)}… (+700 caracteres)`)
    expect(parsed.itens).toHaveLength(51)
    expect(parsed.itens[50]).toBe('… mais 10 itens')
    expect(parsed.curto).toBe('ok')
  })
})

describe('SyncTimelinePanel', () => {
  it('só monta o JSON do detalhe quando o acordeão abre', () => {
    mockTimeline.mockReturnValue({
      timelineEvents: [
        {
          at: '2026-10-10T10:00:00Z',
          kind: 'k',
          title: 'Recebida',
          success: true,
          durationMs: 5,
          message: null,
          source: 'ews033',
          detail: { segredo: 'valor-do-detalhe' }
        }
      ],
      loadingTimeline: false,
      errorTimeline: undefined
    })

    render(appThemeWrapper(<SyncTimelinePanel source="delivery" id="i1" />))

    expect(mockTimeline).toHaveBeenCalledWith('delivery', 'i1')
    expect(screen.queryByText(/valor-do-detalhe/)).toBeNull()

    fireEvent.click(screen.getByText('Detalhe'))

    expect(screen.getByText(/valor-do-detalhe/)).toBeTruthy()
  })

  it('erro da busca não vira "sem eventos"', () => {
    mockTimeline.mockReturnValue({
      timelineEvents: [],
      loadingTimeline: false,
      errorTimeline: new Error('502')
    })

    render(appThemeWrapper(<SyncTimelinePanel source="resident" id="o1" />))

    expect(
      screen.getByText('Não foi possível carregar a linha do tempo.')
    ).toBeTruthy()
  })

  it('carregando mostra o esqueleto com a legenda', () => {
    mockTimeline.mockReturnValue({
      timelineEvents: [],
      loadingTimeline: true,
      errorTimeline: undefined
    })

    render(appThemeWrapper(<SyncTimelinePanel source="delivery" id="i1" />))

    expect(
      screen.getByText('Buscando a linha do tempo da sincronização…')
    ).toBeTruthy()
  })

  it('mostra só os 20 mais recentes e libera os anteriores aos poucos', () => {
    mockTimeline.mockReturnValue({
      timelineEvents: Array.from({ length: 100 }, (_, i) => ({
        at: `2026-10-10T10:${String(i % 60).padStart(2, '0')}:00Z`,
        kind: 'k',
        title: `evento ${i}`,
        success: true,
        durationMs: null,
        message: null,
        source: 'ews033',
        detail: null
      })),
      loadingTimeline: false,
      errorTimeline: undefined
    })

    render(appThemeWrapper(<SyncTimelinePanel source="delivery" id="i1" />))

    expect(screen.getAllByRole('listitem')).toHaveLength(20)
    expect(screen.getByText('evento 99')).toBeTruthy()
    expect(screen.queryByText('evento 79')).toBeNull()

    fireEvent.click(screen.getByText('Mostrar 50 de 80 eventos anteriores'))

    expect(screen.getAllByRole('listitem')).toHaveLength(70)
    expect(screen.getByText('Mostrar 30 de 30 eventos anteriores')).toBeTruthy()
  })
})

describe('useRetrigger', () => {
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => jest.useRealTimers())

  const setup = (retrigger: (ids: string[]) => Promise<RetriggerResult[]>) => {
    const refresh = jest.fn()
    const hook = renderHook(() => useRetrigger(retrigger, refresh))
    return { ...hook, refresh }
  }

  it('recusa marca a linha e expira depois do prazo', async () => {
    const { result, refresh } = setup(async () => [
      { id: 'a', success: false, message: 'Payload inválido' }
    ])

    await act(async () => result.current.run('a'))

    expect(result.current.refused).toEqual({ a: 'Payload inválido' })
    expect(refresh).toHaveBeenCalledTimes(1)

    act(() => {
      jest.advanceTimersByTime(REFUSAL_TTL_MS)
    })

    expect(result.current.refused).toEqual({})
  })

  it('falha da requisição não estoura e ainda revalida', async () => {
    const { result, refresh } = setup(() => Promise.reject(new Error('rede')))

    await act(async () => result.current.run('a'))

    expect(result.current.refused).toEqual({})
    expect(result.current.isRunning('a')).toBe(false)
    expect(refresh).toHaveBeenCalledTimes(1)
  })

  it('"religando" vale só para a linha clicada', async () => {
    let resolve: (value: RetriggerResult[]) => void = () => {}
    const { result } = setup(
      () => new Promise<RetriggerResult[]>((done) => (resolve = done))
    )

    act(() => result.current.run('a'))

    expect(result.current.isRunning('a')).toBe(true)
    expect(result.current.isRunning('b')).toBe(false)

    await act(async () => resolve([{ id: 'a', success: true, message: 'ok' }]))

    expect(result.current.isRunning('a')).toBe(false)
  })
})
