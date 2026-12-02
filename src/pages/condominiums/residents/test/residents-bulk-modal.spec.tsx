/* eslint-disable @typescript-eslint/no-explicit-any */

import { fireEvent, render, screen } from '@testing-library/react'
import { ResidentsBulkModal } from '../components/residents-bulk-modal'
import {
  useAccountResidentsService,
  useGetUnitKindsService,
  useResidentsBulkServices
} from '../services'
import { useServicesCondoSelectOptions } from '../../helpers/condo-options'

jest.mock('../services', () => ({
  useAccountResidentsService: jest.fn(),
  useGetUnitKindsService: jest.fn(),
  useGetUnitValuesService: jest.fn(),
  useResidentsBulkServices: jest.fn()
}))

jest.mock('../../helpers/condo-options', () => ({
  useServicesCondoSelectOptions: jest.fn()
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { promise: (promise: Promise<unknown>) => promise }
}))

jest.mock('@/theme', () => ({
  useTheme: () => ({
    theme: {
      text: { primary: '#000', opacity: '#666', error: '#f00' },
      background: { primary: '#fff', secondary: '#eee' },
      border: { secondary: '#ddd' },
      decoration: { main: '#00f' }
    }
  })
}))

jest.mock('@/components/common', () => ({
  IconButton: ({ children, onClick }: any) => (
    <button onClick={onClick}>{children}</button>
  ),
  Modal: ({ open, onConfirm, confirmText }: any) =>
    open ? (
      <button data-testid="confirm-yes" onClick={onConfirm}>
        {confirmText}
      </button>
    ) : null,
  ModalContainer: ({ children, onConfirm, confirmDisabled }: any) => (
    <div>
      {children}
      <button
        data-testid="submit"
        disabled={confirmDisabled}
        onClick={onConfirm}
      >
        Confirmar
      </button>
    </div>
  )
}))

jest.mock('@/components/form', () => ({
  Button: ({ label, onClick, disabled }: any) => (
    <button data-testid={`btn-${label}`} disabled={disabled} onClick={onClick}>
      {label}
    </button>
  ),
  Input: ({ label, value, onChange }: any) => (
    <input
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event)}
    />
  ),
  InputMask: ({ label, value, onChange }: any) => (
    <input
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event)}
    />
  ),
  Select: ({ label, value, onChange }: any) => (
    <input
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  )
}))

// A cascata de níveis tem teste próprio; aqui só interessa o que ela devolve.
jest.mock('../components/unit-fields-typed-leaf', () => ({
  UnitFieldsTypedLeaf: ({ onChange }: any) => (
    <button
      data-testid="set-unit"
      onClick={() => onChange([{ kindId: 'kind-casa', value: '73' }])}
    >
      unidade
    </button>
  )
}))

const CONDO_ID = 'condo-1'

const postResidentsBulk = jest.fn().mockResolvedValue({})
const putResidentsBulk = jest.fn().mockResolvedValue({})

beforeEach(() => {
  jest.clearAllMocks()
  ;(useGetUnitKindsService as jest.Mock).mockReturnValue({
    unitKinds: [{ id: 'kind-casa', index: 0, value: 'CASA' }],
    loadingUnitKinds: false
  })
  ;(useServicesCondoSelectOptions as jest.Mock).mockReturnValue({
    condoOptions: [{ value: CONDO_ID, label: 'RESIDENCIAL X' }],
    loadingCondos: false
  })
  ;(useAccountResidentsService as jest.Mock).mockReturnValue({
    residents: [],
    bulkItems: [],
    loadingAccountResidents: false
  })
  ;(useResidentsBulkServices as jest.Mock).mockReturnValue({
    postResidentsBulk,
    putResidentsBulk,
    loadingBulk: false
  })
})

const addRecipient = (name: string) => {
  fireEvent.change(screen.getByLabelText('Nome do destinatário'), {
    target: { value: name }
  })
  fireEvent.click(screen.getByTestId('set-unit'))
  fireEvent.click(screen.getByTestId('btn-Adicionar à lista'))
}

describe('ResidentsBulkModal', () => {

  it('cadastra os N nomes numa chamada só, com o telefone em 55 + dígitos', async () => {
    render(
      <ResidentsBulkModal
        condoId={CONDO_ID}
        onClose={jest.fn()}
        onSaved={jest.fn()}
      />
    )

    fireEvent.change(screen.getByLabelText('Telefone'), {
      target: { value: '(11) 92137-2242' }
    })

    addRecipient('jessica')
    addRecipient('daniel')

    fireEvent.click(screen.getByTestId('submit'))
    fireEvent.click(screen.getByTestId('confirm-yes'))

    expect(postResidentsBulk).toHaveBeenCalledWith({
      phone: '5511921372242',
      condoId: CONDO_ID,
      residents: [
        { id: undefined, name: 'JESSICA', units: [{ kindId: 'kind-casa', value: '73' }] },
        { id: undefined, name: 'DANIEL', units: [{ kindId: 'kind-casa', value: '73' }] }
      ]
    })
  })

  it('sem nenhum nome na lista não deixa confirmar', () => {
    render(
      <ResidentsBulkModal
        condoId={CONDO_ID}
        onClose={jest.fn()}
        onSaved={jest.fn()}
      />
    )

    fireEvent.change(screen.getByLabelText('Telefone'), {
      target: { value: '(11) 92137-2242' }
    })

    expect(screen.getByTestId('submit')).toBeDisabled()
  })

  it('excluir um destinatário manda a lista sem ele — é o que o remove do device', () => {
    ;(useAccountResidentsService as jest.Mock).mockReturnValue({
      bulkItems: [
        {
          id: 'ident-1',
          name: 'JESSICA',
          units: [{ kindId: 'kind-casa', value: '73' }],
          isHandicap: false,
          receiveOnlyOnHandiBoxes: false,
          isIfoodUser: true
        },
        {
          id: 'ident-2',
          name: 'DANIEL',
          units: [{ kindId: 'kind-casa', value: '73' }],
          isHandicap: true,
          receiveOnlyOnHandiBoxes: false,
          isIfoodUser: false
        }
      ],
      loadingAccountResidents: false
    })

    render(
      <ResidentsBulkModal
        resident={
          {
            id: 'ident-1',
            accountId: 'account-1',
            condoId: CONDO_ID,
            phone: '5511921372242'
          } as any
        }
        onClose={jest.fn()}
        onSaved={jest.fn()}
      />
    )

    // Os dois botões de linha são editar e excluir, nessa ordem.
    const rowButtons = screen.getAllByRole('button')
    const removeJessica = rowButtons.filter((button) =>
      button.querySelector('svg')
    )[1]
    fireEvent.click(removeJessica)

    fireEvent.click(screen.getByTestId('submit'))
    fireEvent.click(screen.getByTestId('confirm-yes'))

    expect(putResidentsBulk).toHaveBeenCalledWith({
      accountId: 'account-1',
      condoId: CONDO_ID,
      residents: [
        {
          id: 'ident-2',
          name: 'DANIEL',
          units: [{ kindId: 'kind-casa', value: '73' }],
          isHandicap: true,
          receiveOnlyOnHandiBoxes: false,
          isIfoodUser: false
        }
      ]
    })
  })
})
