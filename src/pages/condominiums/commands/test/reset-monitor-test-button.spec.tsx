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

describe('botão Teste Monitor de Reset', () => {
  it('aparece com a permissão resetmonitortest e chama o handler', () => {
    const button = buttonsFor('condominiums/commands#resetmonitortest').find(
      ({ id }) => id === 'resetMonitorTest'
    )

    expect(button?.label).toBe('Teste Monitor de Reset')
    expect(button?.disabled).toBe(false)

    button?.fn()
    expect(handlers.resetMonitorTest).toHaveBeenCalled()
  })

  it('não aparece sem a permissão no perfil', () => {
    const ids = buttonsFor('condominiums/commands#resetapp&remotepanel').map(
      ({ id }) => id
    )

    expect(ids).not.toContain('resetMonitorTest')
  })
})
