import { fireEvent, render, screen } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import { PageTabs } from '../page-tabs'

type Aba = 'visao' | 'armario' | 'comandos'

const renderTabs = (onChange = jest.fn()) => {
  render(
    appThemeWrapper(
      <PageTabs<Aba>
        value="visao"
        tabs={[
          { value: 'visao', label: 'Visão geral' },
          { value: 'armario', label: 'Armário', count: 31, tone: 'critico' }
        ]}
        trailing={[{ value: 'comandos', label: 'Comandos' }]}
        onChange={onChange}
      />
    )
  )
  return onChange
}

describe('PageTabs', () => {
  it('marca a aba ativa e mostra o selo de contagem', () => {
    renderTabs()

    expect(screen.getByRole('tab', { name: 'Visão geral' })).toHaveAttribute(
      'aria-selected',
      'true'
    )
    expect(screen.getByRole('tab', { name: /Armário/ })).toHaveTextContent('31')
    expect(screen.getByRole('tab', { name: 'Comandos' })).toBeInTheDocument()
  })

  it('troca de aba pelo clique, inclusive nas da direita', () => {
    const onChange = renderTabs()

    fireEvent.click(screen.getByRole('tab', { name: /Armário/ }))
    fireEvent.click(screen.getByRole('tab', { name: 'Comandos' }))

    expect(onChange).toHaveBeenNthCalledWith(1, 'armario')
    expect(onChange).toHaveBeenNthCalledWith(2, 'comandos')
  })
})
