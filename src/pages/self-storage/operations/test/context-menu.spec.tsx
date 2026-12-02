/* eslint-disable @typescript-eslint/no-explicit-any */

import { fireEvent, render, screen } from '@testing-library/react'
import { OperationsContextMenu } from '../components/context-menu'
import { useOperationsWizardStore } from '../store'
import type { OperationSettingResponse } from '../types'

const mockNavigate = jest.fn()
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
  useLocation: () => ({
    pathname: '/guarda-volumes/list',
    search: '?offset=20'
  })
}))

jest.mock('@/components/common', () => ({
  RowOptions: ({ items }: any) => (
    <div data-testid="row-options">
      {items.map((item: any, i: number) => (
        <button key={i} data-testid={`option-${item.label}`} onClick={item.fn}>
          {item.label}
        </button>
      ))}
    </div>
  )
}))

jest.mock('../store', () => ({
  useOperationsWizardStore: jest.fn()
}))

const mockSetResponseData = jest.fn()

const operation = {
  id: 'op-1',
  name: 'Operação A',
  state: 'active'
} as OperationSettingResponse

beforeEach(() => {
  jest.clearAllMocks()
  ;(useOperationsWizardStore as jest.Mock).mockReturnValue({
    wizard: {},
    data: { setResponseData: mockSetResponseData }
  })
})

describe('OperationsContextMenu', () => {
  it('deve exibir apenas a opção Editar', () => {
    render(<OperationsContextMenu data={operation} refetch={jest.fn()} />)
    expect(screen.getByTestId('option-Editar')).toBeInTheDocument()
    expect(screen.getByTestId('row-options').childElementCount).toBe(1)
  })

  it('deve guardar a operação na store antes de navegar', () => {
    render(<OperationsContextMenu data={operation} refetch={jest.fn()} />)
    fireEvent.click(screen.getByTestId('option-Editar'))
    expect(mockSetResponseData).toHaveBeenCalledWith('set', operation)
  })

  it('deve navegar para a edição usando o id da operação', () => {
    render(<OperationsContextMenu data={operation} refetch={jest.fn()} />)
    fireEvent.click(screen.getByTestId('option-Editar'))
    expect(mockNavigate).toHaveBeenCalledWith('op-1', {
      state: { from: '/guarda-volumes/list?offset=20' }
    })
  })
})
