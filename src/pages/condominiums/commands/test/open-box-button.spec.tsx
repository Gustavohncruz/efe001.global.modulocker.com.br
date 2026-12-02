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

describe('botão Abrir box', () => {
  it('aparece com a permissão openbox e abre a funcionalidade', () => {
    const button = buttonsFor('condominiums/commands#openbox').find(
      ({ id }) => id === 'openBox'
    )

    expect(button?.label).toBe('Abrir box')
    expect(button?.view).toBe('openBox')

    button?.fn()
    expect(handlers.openBox).toHaveBeenCalled()
  })

  it('não aparece sem a permissão no perfil', () => {
    const ids = buttonsFor('condominiums/commands#resetapp').map(({ id }) => id)

    expect(ids).not.toContain('openBox')
  })
})
