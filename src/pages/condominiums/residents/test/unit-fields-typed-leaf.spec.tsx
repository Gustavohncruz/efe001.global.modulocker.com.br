/* eslint-disable @typescript-eslint/no-explicit-any */

import { fireEvent, render, screen } from '@testing-library/react'
import { UnitFieldsTypedLeaf } from '../components/unit-fields-typed-leaf'
import { useGetUnitKindsService, useGetUnitValuesService } from '../services'

jest.mock('../services', () => ({
  useGetUnitKindsService: jest.fn(),
  useGetUnitValuesService: jest.fn()
}))

jest.mock('@/components/form', () => ({
  Select: ({ label, options, onChange }: any) => (
    <select
      aria-label={label}
      data-testid="list"
      onChange={(event) => onChange(event.target.value)}
    >
      {options.map((option: any) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  ),
  Input: ({ label, value, onChange, disabled }: any) => (
    <input
      aria-label={label}
      data-testid="typed"
      value={value}
      onChange={onChange}
      disabled={disabled}
    />
  )
}))

const KINDS = [
  { id: 'k-bloco', value: 'Bloco', index: 0 },
  { id: 'k-apto', value: 'Apto', index: 1 }
]

const VALUES = [
  {
    unitKindId: 'k-bloco',
    value: 'A',
    items: [{ unitKindId: 'k-apto', value: '101', items: [] }]
  }
]

beforeEach(() => {
  ;(useGetUnitKindsService as jest.Mock).mockReturnValue({
    unitKinds: KINDS,
    loadingUnitKinds: false
  })
  ;(useGetUnitValuesService as jest.Mock).mockReturnValue({
    unitValues: VALUES,
    loadingUnitValues: false
  })
})

describe('UnitFieldsTypedLeaf', () => {
  it('mostra o último complemento como campo digitado, nunca como lista', () => {
    render(
      <UnitFieldsTypedLeaf
        condoId="c1"
        value={[{ kindId: 'k-bloco', value: 'A' }]}
        onChange={jest.fn()}
      />
    )

    expect(screen.getAllByTestId('list')).toHaveLength(1)
    expect(screen.getByLabelText('Bloco')).toBeInTheDocument()
    expect(screen.getByTestId('typed')).toHaveAccessibleName('Apto')
  })

  it('aceita unidade que não está cadastrada, em maiúsculas', () => {
    const onChange = jest.fn()

    render(
      <UnitFieldsTypedLeaf
        condoId="c1"
        value={[{ kindId: 'k-bloco', value: 'A' }]}
        onChange={onChange}
      />
    )

    fireEvent.change(screen.getByTestId('typed'), {
      target: { value: '305b' }
    })

    expect(onChange).toHaveBeenCalledWith([
      { kindId: 'k-bloco', value: 'A' },
      { kindId: 'k-apto', value: '305B' }
    ])
  })

  it('só habilita a digitação com os níveis de cima escolhidos', () => {
    render(<UnitFieldsTypedLeaf condoId="c1" value={[]} onChange={jest.fn()} />)

    expect(screen.getByTestId('typed')).toBeDisabled()
  })

  it('digita direto quando o condomínio só tem um nível', () => {
    ;(useGetUnitKindsService as jest.Mock).mockReturnValue({
      unitKinds: [KINDS[1]],
      loadingUnitKinds: false
    })

    render(<UnitFieldsTypedLeaf condoId="c1" value={[]} onChange={jest.fn()} />)

    expect(screen.queryByTestId('list')).not.toBeInTheDocument()
    expect(screen.getByTestId('typed')).toBeEnabled()
  })

  it('avisa a completude só com todos os níveis preenchidos', () => {
    const onCompleteChange = jest.fn()

    const { rerender } = render(
      <UnitFieldsTypedLeaf
        condoId="c1"
        value={[{ kindId: 'k-bloco', value: 'A' }]}
        onChange={jest.fn()}
        onCompleteChange={onCompleteChange}
      />
    )
    expect(onCompleteChange).toHaveBeenLastCalledWith(false)

    rerender(
      <UnitFieldsTypedLeaf
        condoId="c1"
        value={[
          { kindId: 'k-bloco', value: 'A' },
          { kindId: 'k-apto', value: '999' }
        ]}
        onChange={jest.fn()}
        onCompleteChange={onCompleteChange}
      />
    )
    expect(onCompleteChange).toHaveBeenLastCalledWith(true)
  })
})
