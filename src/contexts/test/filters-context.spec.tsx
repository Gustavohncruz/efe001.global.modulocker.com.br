import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, useLocation, useNavigate } from 'react-router-dom'
import { FiltersProvider, useListingFilters } from '@/contexts/filters-context'

const Probe = () => {
  const { activeFilters, clearActiveFilters } = useListingFilters()
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <>
      <span data-testid="filters">{JSON.stringify(activeFilters)}</span>
      <span data-testid="search">{location.search}</span>
      <button onClick={() => navigate('/lista?name[eq]=Boreal')}>link</button>
      <button onClick={clearActiveFilters}>limpar</button>
    </>
  )
}

const renderAt = (url: string) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <FiltersProvider defaultFilters={{ 'state[eq]': '0' }}>
        <Probe />
      </FiltersProvider>
    </MemoryRouter>
  )

const filters = () =>
  JSON.parse(screen.getByTestId('filters').textContent ?? '{}')

describe('FiltersProvider e a URL', () => {
  it('lê os filtros da URL ao montar, com os padrões', () => {
    renderAt('/lista?name[eq]=Aurora')

    expect(filters()).toMatchObject({
      'name[eq]': 'Aurora',
      'state[eq]': '0',
      offset: 0,
      limit: 20
    })
  })

  it('link para a mesma tela com outro filtro passa a valer (aviso do sininho)', () => {
    renderAt('/lista?name[eq]=Aurora')

    fireEvent.click(screen.getByText('link'))

    expect(filters()).toMatchObject({ 'name[eq]': 'Boreal', 'state[eq]': '0' })
  })

  it('limpar os filtros não traz o padrão de volta pela URL', () => {
    renderAt('/lista?name[eq]=Aurora')

    fireEvent.click(screen.getByText('limpar'))

    expect(filters()).toEqual({ offset: 0, limit: 20 })
    expect(screen.getByTestId('search').textContent).toBe('?offset=0&limit=20')
  })
})
