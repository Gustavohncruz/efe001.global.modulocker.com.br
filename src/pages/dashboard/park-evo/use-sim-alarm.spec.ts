import { act, renderHook } from '@testing-library/react'
import { useSimAlarm } from './use-sim-alarm'

class FakeOscillator {
  type = ''
  frequency = { setValueAtTime: jest.fn() }
  connect = jest.fn()
  start = jest.fn()
  stop = jest.fn()
}

const bipes = { total: 0 }

class FakeAudioContext {
  state = 'running'
  currentTime = 0
  destination = {}
  createOscillator() {
    bipes.total++
    return new FakeOscillator() as unknown as OscillatorNode
  }
  createGain() {
    return {
      gain: {
        setValueAtTime: jest.fn(),
        exponentialRampToValueAtTime: jest.fn()
      },
      connect: jest.fn()
    } as unknown as GainNode
  }
  close = jest.fn()
}

const renderAlarm = (inicial: number) =>
  renderHook(({ total }) => useSimAlarm(total), {
    initialProps: { total: inicial }
  })

beforeEach(() => {
  bipes.total = 0
  localStorage.clear()
  ;(window as unknown as { AudioContext: unknown }).AudioContext =
    FakeAudioContext
})

describe('useSimAlarm', () => {

  it('não bipa na primeira leitura — o alarme marca o que muda com a tela aberta', () => {
    renderAlarm(3)
    expect(bipes.total).toBe(0)
  })

  it('bipa quando a quantidade em alerta muda', () => {
    const { rerender } = renderAlarm(2)

    act(() => rerender({ total: 3 }))

    expect(bipes.total).toBe(1)
  })

  it('bipa também quando a quantidade cai, mas ainda há chip em alerta', () => {
    const { rerender } = renderAlarm(3)

    act(() => rerender({ total: 1 }))

    expect(bipes.total).toBe(1)
  })

  it('cala quando o último chip sai do alerta', () => {
    const { rerender } = renderAlarm(1)

    act(() => rerender({ total: 0 }))

    expect(bipes.total).toBe(0)
  })

  it('não bipa enquanto a quantidade não muda', () => {
    const { rerender } = renderAlarm(2)

    act(() => rerender({ total: 2 }))
    act(() => rerender({ total: 2 }))

    expect(bipes.total).toBe(0)
  })

  it('desarmar cala a mudança e guarda a preferência entre sessões', () => {
    const { result, rerender } = renderAlarm(3)

    act(() => result.current.desarmar())
    act(() => rerender({ total: 2 }))

    expect(result.current.desarmado).toBe(true)
    expect(bipes.total).toBe(0)
    expect(localStorage.getItem('park-evo:sim-alarm-desarmado')).toBe('3')
  })

  it('rearma sozinho quando a quantidade passa da que estava no desarme', () => {
    const { result, rerender } = renderAlarm(3)

    act(() => result.current.desarmar())
    act(() => rerender({ total: 4 }))

    expect(result.current.desarmado).toBe(false)
    expect(bipes.total).toBe(1)
  })

  it('armar limpa o desarme guardado', () => {
    const { result } = renderAlarm(2)

    act(() => result.current.desarmar())
    act(() => result.current.armar())

    expect(result.current.desarmado).toBe(false)
    expect(localStorage.getItem('park-evo:sim-alarm-desarmado')).toBeNull()
  })
})
