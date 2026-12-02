/* eslint-disable @typescript-eslint/no-explicit-any */

import { renderHook } from '@testing-library/react'
import { useCommandButtons } from '../transformers/cmd-buttons'

let mockPages: { path: string }[] = []

jest.mock('@/store', () => ({
  useAppDataStore: () => ({ pages: mockPages })
}))

jest.mock('@/theme', () => ({
  useTheme: () => ({ theme: { text: { secondary: '#000' } } })
}))

const handlers = new Proxy({} as Record<string, jest.Mock>, {
  get: (target, key: string) => (target[key] ??= jest.fn())
})

const buttonsFor = (path: string) => {
  mockPages = [{ path }]
  const { result } = renderHook(() =>
    useCommandButtons('A1B2C3', { handlers } as any)
  )
  return result.current.filteredButtons
}

describe('botão Análise de Crash', () => {
  it('aparece com a permissão crashanalysis e chama o handler', () => {
    const button = buttonsFor('condominiums/commands#crashanalysis').find(
      ({ id }) => id === 'crashAnalysis'
    )

    expect(button?.label).toBe('Análise de Crash')
    expect(button?.disabled).toBe(false)

    button?.fn()
    expect(handlers.crashAnalysis).toHaveBeenCalled()
  })

  it('não aparece sem a permissão no perfil', () => {
    const ids = buttonsFor('condominiums/commands#resetapp').map(({ id }) => id)

    expect(ids).not.toContain('crashAnalysis')
  })
})
