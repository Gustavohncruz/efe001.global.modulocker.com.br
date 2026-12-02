import { fireEvent, render, screen } from '@testing-library/react'
import { BuilderLocker } from '@/components/common'
import { appThemeWrapper } from '@/theme'

// Segundo módulo: a numeração começa em 2, e a célula vazia na posição 2 da
// grade também se chama "2" — o mesmo número do box real.
const data = [
  { key: 0, value: 'P' },
  { key: 0, value: 'empty' }
]

describe('BuilderLocker inertEmptyCells', () => {
  it('a célula vazia não seleciona o box real de mesmo número', () => {
    const onBoxClick = jest.fn()
    render(
      appThemeWrapper(
        <BuilderLocker
          data={data}
          size="md"
          startKey={2}
          onBoxClick={onBoxClick}
          inertEmptyCells
        />
      )
    )

    const [realBox, emptyCell] = screen.getAllByText('2')
    fireEvent.click(emptyCell)
    expect(onBoxClick).not.toHaveBeenCalled()

    fireEvent.click(realBox)
    expect(onBoxClick).toHaveBeenCalledWith(2)
  })

  it('sem a prop o comportamento das outras telas continua o mesmo', () => {
    const onBoxClick = jest.fn()
    render(
      appThemeWrapper(
        <BuilderLocker
          data={data}
          size="md"
          startKey={2}
          onBoxClick={onBoxClick}
        />
      )
    )

    fireEvent.click(screen.getAllByText('2')[1])
    expect(onBoxClick).toHaveBeenCalledWith(2)
  })
})
