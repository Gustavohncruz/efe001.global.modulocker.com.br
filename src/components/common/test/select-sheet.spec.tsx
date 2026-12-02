import { act, fireEvent, render, screen } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import { SelectSheet, type SelectSheetOption } from '../select-sheet'

const options: SelectSheetOption[] = Array.from({ length: 2000 }, (_, i) => ({
  value: `id-${i}`,
  title: `Modulocker ${i}`,
  subtitle: `Condomínio ${i}`
}))

beforeAll(() => {
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver
  const style = document.createElement('style')
  style.textContent = '.overflow-y-auto { overflow-y: auto; }'
  document.head.appendChild(style)
  Object.defineProperty(HTMLElement.prototype, 'offsetHeight', {
    configurable: true,
    get: () => 600
  })
  Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
    configurable: true,
    get: () => 800
  })
})

const openSheet = (onChange = jest.fn()) => {
  jest.useFakeTimers()
  render(
    appThemeWrapper(
      <SelectSheet
        options={options}
        onChange={onChange}
        placeholder="Escolha"
        searchPlaceholder="Buscar modulocker"
      />
    )
  )
  fireEvent.click(screen.getByText('Escolha'))
  act(() => {
    jest.runOnlyPendingTimers()
  })
  return onChange
}

afterEach(() => {
  jest.useRealTimers()
})

describe('SelectSheet', () => {
  it('renderiza só uma fração dos cards de uma lista grande', () => {
    openSheet()

    expect(screen.getByText('Modulocker 0')).toBeInTheDocument()
    expect(
      screen.getAllByRole('button', { name: /Modulocker \d+/ }).length
    ).toBeLessThan(100)
    expect(screen.queryByText('Modulocker 1999')).not.toBeInTheDocument()
  })

  it('busca na lista inteira, não só nos cards renderizados', () => {
    const onChange = openSheet()

    fireEvent.change(screen.getByPlaceholderText('Buscar modulocker'), {
      target: { value: 'Modulocker 1999' }
    })

    fireEvent.click(screen.getByText('Modulocker 1999'))
    expect(onChange).toHaveBeenCalledWith('id-1999')
  })

  it('mostra o texto de vazio quando a busca não encontra nada', () => {
    openSheet()

    fireEvent.change(screen.getByPlaceholderText('Buscar modulocker'), {
      target: { value: 'inexistente' }
    })

    expect(screen.getByText('Nenhum item encontrado')).toBeInTheDocument()
  })
  it('mostra o total de itens no rodapé e quantos a busca encontrou', () => {
    openSheet()

    expect(screen.getByText('2000 item(ns)')).toBeInTheDocument()

    fireEvent.change(screen.getByPlaceholderText('Buscar modulocker'), {
      target: { value: 'Modulocker 199' }
    })

    expect(screen.getByText('11 de 2000 item(ns)')).toBeInTheDocument()
  })

  it('no desktop limita a grade a duas linhas visíveis', () => {
    openSheet()

    const firstCard = screen.getByText('Modulocker 0').closest('button')!
    const viewport = firstCard.parentElement!.parentElement!.parentElement!

    expect(viewport).toHaveClass('overflow-y-auto')
    expect(viewport.style.maxHeight).toBe('188px')
  })
})
