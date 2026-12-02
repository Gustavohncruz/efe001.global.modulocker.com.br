/* eslint-disable @typescript-eslint/no-explicit-any */

import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { useServicesCondoList } from '../../helpers/condo-options'
import { CondoDashboardSelector } from '../components'
import { useShowCondoSelector } from '../helpers'

jest.mock('../../helpers/condo-options', () => ({
  useServicesCondoList: jest.fn()
}))

jest.mock('@/components/common', () => ({
  SelectSheet: ({ value, options, onChange }: any) => (
    <div data-testid="condo-select" data-value={value}>
      {options.map((option: any) => (
        <button key={option.value} onClick={() => onChange(option.value)}>
          {`${option.title} · ${option.subtitle}`}
        </button>
      ))}
    </div>
  )
}))

const condos = [
  { id: 'condo-new', name: 'Alfa', version: 'new', modulockers: [{}] },
  { id: 'condo-legacy', name: 'Beta', modulockers: [{}, {}] }
]

const Location = () => {
  const { pathname, search } = useLocation()
  return <div data-testid="location">{`${pathname}${search}`}</div>
}

const ShowSelector = () => {
  const { pathname } = useLocation()
  const condoId = pathname.split('/')[4]
  return <div data-testid="show">{String(useShowCondoSelector(condoId))}</div>
}

const renderAt = (path: string, condoId?: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <CondoDashboardSelector condoId={condoId} />
      <Location />
      <Routes>
        <Route path="*" element={<ShowSelector />} />
      </Routes>
    </MemoryRouter>
  )

beforeEach(() => {
  jest.clearAllMocks()
  ;(useServicesCondoList as jest.Mock).mockReturnValue({
    condos,
    loadingCondos: false
  })
})

describe('CondoDashboardSelector', () => {
  it('deve listar os condomínios com a contagem de modulockers', () => {
    renderAt('/condominiums/dashboard')

    expect(screen.getByText('Alfa · 1 modulocker')).toBeInTheDocument()
    expect(screen.getByText('Beta · 2 modulockers')).toBeInTheDocument()
  })

  it('deve abrir o dashboard novo quando o condomínio é da plataforma nova', () => {
    renderAt('/condominiums/dashboard')
    fireEvent.click(screen.getByText('Alfa · 1 modulocker'))

    expect(screen.getByTestId('location')).toHaveTextContent(
      '/condominiums/dashboard/n/condo-new?seletor'
    )
  })

  it('deve abrir o dashboard legado quando o condomínio é legado', () => {
    renderAt('/condominiums/dashboard')
    fireEvent.click(screen.getByText('Beta · 2 modulockers'))

    expect(screen.getByTestId('location')).toHaveTextContent(
      '/condominiums/dashboard/l/condo-legacy?seletor'
    )
  })

  it('não deve navegar ao escolher o condomínio já aberto', () => {
    renderAt('/condominiums/dashboard/n/condo-new?seletor', 'condo-new')
    fireEvent.click(screen.getByText('Alfa · 1 modulocker'))

    expect(screen.getByTestId('location')).toHaveTextContent(
      '/condominiums/dashboard/n/condo-new?seletor'
    )
  })
})

describe('useShowCondoSelector', () => {
  it.each([
    ['/condominiums/dashboard', 'true'],
    ['/condominiums/dashboard/n/condo-new?seletor', 'true'],
    ['/condominiums/dashboard/n/condo-new', 'false']
  ])('em %s deve retornar %s', (path, expected) => {
    renderAt(path)

    expect(screen.getByTestId('show')).toHaveTextContent(expected)
  })
})
