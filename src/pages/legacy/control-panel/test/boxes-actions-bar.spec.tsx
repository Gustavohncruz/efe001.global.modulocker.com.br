/* eslint-disable @typescript-eslint/no-explicit-any */

import { fireEvent, render, screen } from '@testing-library/react'
import { BoxesActionsBar } from '../components/boxes-actions-bar'

jest.mock('@/components/common', () => ({
  SelectionToolbar: ({ total, selectedCount, actions }: any) => (
    <div data-testid="selection-toolbar">
      <span data-testid="count">
        {selectedCount}/{total}
      </span>
      {actions
        .filter((action: any) => action.available)
        .map((action: any) => (
          <button key={action.key} onClick={action.onClick}>
            {action.label}
          </button>
        ))}
    </div>
  )
}))

const box = (tag: number, status: number, transaction?: boolean): any => ({
  address: 1,
  tag,
  status,
  transaction: transaction ? { idtransaction: tag * 10, iduser: 'u' } : undefined
})

const renderBar = (selected: any[], rows = selected) => {
  const handlers = {
    onToggleAll: jest.fn(),
    onNormalize: jest.fn(),
    onCancel: jest.fn()
  }
  render(<BoxesActionsBar rows={rows} selected={selected} {...handlers} />)
  return handlers
}

describe('BoxesActionsBar', () => {
  it('repassa total e quantidade selecionada', () => {
    renderBar([box(1, 1)], [box(1, 1), box(2, 1)])
    expect(screen.getByTestId('count').textContent).toBe('1/2')
  })

  it('oferece normalizar quando todos os selecionados estão em falha ou violados', () => {
    const { onNormalize } = renderBar([box(1, 6), box(2, 8)])
    fireEvent.click(screen.getByText('Normalizar Box'))
    expect(onNormalize).toHaveBeenCalled()
  })

  it('não oferece normalizar quando algum selecionado está normal', () => {
    renderBar([box(1, 6), box(2, 1)])
    expect(screen.queryByText('Normalizar Box')).not.toBeInTheDocument()
  })

  it('oferece cancelar transação quando todos os selecionados têm transação', () => {
    const { onCancel } = renderBar([box(1, 2, true), box(2, 3, true)])
    fireEvent.click(screen.getByText('Cancelar Transação'))
    expect(onCancel).toHaveBeenCalled()
  })

  it('não oferece cancelar transação quando algum selecionado não tem transação', () => {
    renderBar([box(1, 2, true), box(2, 1)])
    expect(screen.queryByText('Cancelar Transação')).not.toBeInTheDocument()
  })
})
