/* eslint-disable @typescript-eslint/no-explicit-any */

import { fireEvent, render, screen } from '@testing-library/react'
import { ResidentAddView } from '../add/resident-add-view'
import { ResidentEditView } from '../edit/resident-edit-view'
import {
  useAccountResidentsService,
  useGetResidentsService,
  useResidentsBulkServices,
  useServicesResidentHistory
} from '../services'

const mockNavigate = jest.fn()

jest.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
  useParams: () => ({ residentId: 'ident-1' })
}))

jest.mock('../services', () => ({
  useAccountResidentsService: jest.fn(),
  useGetResidentsService: jest.fn(),
  useResidentsBulkServices: jest.fn(),
  useServicesResidentHistory: jest.fn()
}))

jest.mock('../../helpers/condo-options', () => ({
  useServicesCondoSelectOptions: () => ({
    condoOptions: [],
    loadingCondos: false
  })
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { promise: (promise: Promise<unknown>) => promise }
}))

jest.mock('@/components/wrappers-view', () => ({
  ContentWrapper: ({ children }: any) => <div>{children}</div>,
  PageContent: ({ children }: any) => <div>{children}</div>
}))

jest.mock('@/components/common', () => ({
  InfoBanner: ({ children }: any) => <div data-testid="banner">{children}</div>,
  SectionTitle: () => null
}))

const FORM_VALUES = {
  name: 'jessica souza',
  phone: '(11) 92137-2242',
  condoId: 'condo-1',
  units: [{ kindId: 'kind-casa', value: '74' }],
  isHandicap: true,
  receiveOnlyOnHandiBoxes: true,
  isIfoodUser: false
}

jest.mock('../components', () => ({
  FormResident: ({ onSubmit, confirmDisabled }: any) => (
    <button
      data-testid="submit"
      disabled={confirmDisabled}
      onClick={() => onSubmit(FORM_VALUES)}
    >
      Salvar
    </button>
  ),
  ResidentHistory: () => null
}))

const postResidentsBulk = jest.fn().mockResolvedValue({})
const putResidentsBulk = jest.fn().mockResolvedValue({})

const RESIDENT = {
  id: 'ident-1',
  accountId: 'account-1',
  condoId: 'condo-1',
  condoName: 'RESIDENCIAL X',
  name: 'JESSICA',
  phone: '5511921372242',
  status: 'Active',
  units: [{ kindId: 'kind-casa', key: 'CASA', value: '73' }]
}

const SIBLING = {
  id: 'ident-2',
  name: 'DANIEL',
  units: [{ kindId: 'kind-casa', value: '73' }],
  isHandicap: true,
  receiveOnlyOnHandiBoxes: false,
  isIfoodUser: false
}

beforeEach(() => {
  jest.clearAllMocks()
  ;(useResidentsBulkServices as jest.Mock).mockReturnValue({
    postResidentsBulk,
    putResidentsBulk,
    loadingBulk: false
  })
  ;(useGetResidentsService as jest.Mock).mockReturnValue({
    residentsData: [RESIDENT],
    loadingResidents: false
  })
  ;(useServicesResidentHistory as jest.Mock).mockReturnValue({
    historyEntries: [],
    loadingHistory: false
  })
})

describe('ResidentAddView', () => {
  it('cadastra pelo POST /residents/bulk com um destinatário sob o telefone', () => {
    render(
      <ResidentAddView
        header={{} as any}
        listPath="/condominiums/residents"
        condoOptions={[]}
        loadingCondos={false}
      />
    )

    fireEvent.click(screen.getByTestId('submit'))

    expect(postResidentsBulk).toHaveBeenCalledWith({
      phone: '5511921372242',
      condoId: 'condo-1',
      residents: [
        {
          name: 'Jessica Souza',
          units: [{ kindId: 'kind-casa', value: '74' }],
          isHandicap: true,
          receiveOnlyOnHandiBoxes: true,
          isIfoodUser: false
        }
      ]
    })
  })
})

describe('ResidentEditView', () => {
  it('troca só o destinatário editado e reenvia os demais do telefone', () => {
    ;(useAccountResidentsService as jest.Mock).mockReturnValue({
      residents: [RESIDENT, { ...SIBLING, status: 'Active' }],
      bulkItems: [
        {
          id: 'ident-1',
          name: 'JESSICA',
          units: [{ kindId: 'kind-casa', value: '73' }]
        },
        SIBLING
      ],
      loadingAccountResidents: false
    })

    render(<ResidentEditView buildHeader={() => ({}) as any} listPath="/x" />)

    fireEvent.click(screen.getByTestId('submit'))

    expect(putResidentsBulk).toHaveBeenCalledWith({
      accountId: 'account-1',
      condoId: 'condo-1',
      residents: [
        {
          id: 'ident-1',
          name: 'Jessica Souza',
          units: [{ kindId: 'kind-casa', value: '74' }],
          isHandicap: true,
          receiveOnlyOnHandiBoxes: true,
          isIfoodUser: false
        },
        SIBLING
      ]
    })
  })

  it('bloqueia o envio de destinatário que não está ativo', () => {
    ;(useAccountResidentsService as jest.Mock).mockReturnValue({
      residents: [{ ...SIBLING, status: 'Active' }],
      bulkItems: [SIBLING],
      loadingAccountResidents: false
    })

    render(<ResidentEditView buildHeader={() => ({}) as any} listPath="/x" />)

    expect(screen.getByTestId('banner')).toBeInTheDocument()
    expect(screen.getByTestId('submit')).toBeDisabled()
    expect(putResidentsBulk).not.toHaveBeenCalled()
  })
})
