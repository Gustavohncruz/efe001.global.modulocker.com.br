import { renderHook } from '@testing-library/react'
import { useControlPanelTools } from '../hooks/use-control-panel-tools'

let mockPages: { path: string }[] = []

jest.mock('@/store', () => ({
  useAppDataStore: () => ({ pages: mockPages })
}))

const toolsFor = (path: string) => {
  mockPages = [{ path }]
  return renderHook(() => useControlPanelTools())
}

describe('ferramentas da Central de Comandos do self-storage', () => {
  it('sem parâmetros na página não libera nenhuma ferramenta', () => {
    const { result } = toolsFor('guarda-volumes/control-panel')

    expect(result.current.tools).toEqual([])
    expect(result.current.canCrashAnalysis).toBe(false)
  })

  it('libera só as ferramentas listadas no perfil, na ordem da central', () => {
    const { result } = toolsFor(
      'guarda-volumes/control-panel#eventos&terminal&crashanalysis'
    )

    expect(result.current.tools).toEqual(['terminal', 'eventos'])
    expect(result.current.canCrashAnalysis).toBe(true)
  })

  it('operações libera os comandos sem virar painel', () => {
    const { result } = toolsFor('guarda-volumes/control-panel#operacoes')

    expect(result.current.tools).toEqual([])
    expect(result.current.canOperations).toBe(true)
  })

  it('ignora os parâmetros de outra página', () => {
    const { result } = toolsFor('guarda-volumes/locals#terminal')

    expect(result.current.tools).toEqual([])
  })
})
