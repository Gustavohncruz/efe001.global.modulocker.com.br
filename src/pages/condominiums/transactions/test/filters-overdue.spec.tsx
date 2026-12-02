/* eslint-disable @typescript-eslint/no-explicit-any */

import { BrowserRouter } from 'react-router-dom'
import { fireEvent, render, screen } from '@testing-library/react'
import { FiltersProvider, useListingFilters } from '@/contexts/filters-context'
import { appThemeWrapper } from '@/theme'
import { TransactionsFilters } from '../components'

jest.mock('@/services/condominiums', () => ({
  useGetCondominiums: () => ({ data: { data: [] } })
}))

jest.mock('@/hooks/useEnumFilterOptions', () => ({
  useEnumFilterOptions: (_p: any, _a: any, fallback: any) => fallback
}))

const Probe = () => {
  const { activeFilters } = useListingFilters()
  return <pre data-testid="filters">{JSON.stringify(activeFilters)}</pre>
}

const setup = () =>
  render(
    appThemeWrapper(
      <BrowserRouter>
        <FiltersProvider>
          <Probe />
          <TransactionsFilters open />
        </FiltersProvider>
      </BrowserRouter>
    )
  )

const filters = () => JSON.parse(screen.getByTestId('filters').textContent || '{}')

const pill = (label: string) =>
  screen.getAllByRole('button', { name: label })[0]

it('aplica e remove as chaves de expirada ao clicar na pílula', () => {
  setup()

  fireEvent.click(pill('Expirada'))
  const applied = filters()
  expect(applied['finished[eq]']).toBe('false')
  expect(applied['expiresAt[lte]']).toEqual(expect.any(String))

  fireEvent.click(pill('Expirada'))
  expect(filters()['finished[eq]']).toBeUndefined()
  expect(filters()['expiresAt[lte]']).toBeUndefined()
})

it('expirada convive com as pílulas de status', () => {
  setup()

  fireEvent.click(pill('Aguard. retirada'))
  fireEvent.click(pill('Expirada'))

  const applied = filters()
  expect(applied['transactionState[eq]']).toBe('WAITING_PICKUP')
  expect(applied['finished[eq]']).toBe('false')
  expect(applied['expiresAt[lte]']).toEqual(expect.any(String))

  fireEvent.click(pill('Coletada'))
  expect(filters()['transactionState[in]']).toBe('WAITING_PICKUP,COLLECTED')
  expect(filters()['finished[eq]']).toBe('false')
})

it('todos limpa expirada junto com os status', () => {
  setup()

  fireEvent.click(pill('Aguard. retirada'))
  fireEvent.click(pill('Expirada'))
  fireEvent.click(pill('Todos'))

  const cleared = filters()
  expect(cleared['transactionState[eq]']).toBeUndefined()
  expect(cleared['expiresAt[lte]']).toBeUndefined()
  expect(cleared['finished[eq]']).toBeUndefined()
})
