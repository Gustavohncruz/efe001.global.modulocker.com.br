/* eslint-disable @typescript-eslint/no-explicit-any */

import dayjs from 'dayjs'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within
} from '@testing-library/react'
import toast from 'react-hot-toast'
import { appThemeWrapper } from '@/theme'
import LegacyMaintenanceEdit from '../edit'
import { listItem, modulocker, templates } from './fixtures'

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver

const mockNavigate = jest.fn()
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate
}))

jest.mock('@/components/wrappers-view', () => ({
  ...jest.requireActual('@/components/wrappers-view'),
  ContentWrapper: ({ children, contentHeader }: any) => (
    <div>
      <button
        type="button"
        onClick={() =>
          contentHeader.onGoBack
            ? contentHeader.onGoBack()
            : mockNavigate(contentHeader.goBack)
        }
      >
        Seta voltar
      </button>
      {children}
    </div>
  ),
  PageContent: ({ children }: any) => <div>{children}</div>
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: {
    promise: jest.fn((promise: Promise<any>) => promise.catch(() => undefined)),
    error: jest.fn()
  }
}))

const mockCommands = {
  updateModulocker: jest.fn(),
  updateOwner: jest.fn(),
  updateAddress: jest.fn(),
  updateDeliverySettings: jest.fn(),
  addComplementType: jest.fn(),
  deleteComplementType: jest.fn(),
  reorderComplementTypes: jest.fn(),
  updateBoxes: jest.fn()
}
const mockDetail = jest.fn()

const mockCatalogs: Record<string, any[]> = {
  cities: [{ id: 1, name: 'SAO PAULO', uf: 'SP' }],
  integrators: [{ id: 2, name: 'GV' }],
  statuses: [{ id: 1, name: 'ATIVO' }],
  protobuffers: [
    { id: 0, name: 'JSON' },
    { id: 1, name: 'PROTOBUFFER' }
  ],
  'complement-types': [
    { id: 1, name: 'TORRE' },
    { id: 2, name: 'APARTAMENTO' },
    { id: 5, name: 'CASA' }
  ],
  'box-parameters': [
    { id: 1, name: 'NORMAL' },
    { id: 8, name: 'CADEIRANTE' }
  ],
  templates
}

jest.mock('@/services/legacy', () => ({
  ...jest.requireActual('@/services/legacy'),
  useGetLegacyMaintenanceModulockerService: () => mockDetail(),
  useGetLegacyMaintenanceCatalogService: (name: string) => ({
    data: mockCatalogs[name] ?? []
  }),
  useLegacyMaintenanceCommandsService: () => mockCommands
}))

const mutateDetail = jest.fn()

const renderEdit = (data = modulocker) => {
  mockDetail.mockReturnValue({
    data,
    mutate: mutateDetail,
    isLoading: false,
    isValidating: false
  })
  mutateDetail.mockResolvedValue(data)
  return render(
    <MemoryRouter initialEntries={[`/legacy/maintenance/${listItem.id}`]}>
      <Routes>
        <Route
          path="/legacy/maintenance/:id"
          element={appThemeWrapper(<LegacyMaintenanceEdit />)}
        />
      </Routes>
    </MemoryRouter>
  )
}

const field = (name: string) =>
  document.querySelector(`[name="${name}"]`) as HTMLInputElement

const type = (name: string, value: string) =>
  fireEvent.change(field(name), { target: { name, value } })

const fieldRoot = (label: string) =>
  screen.getByText(label, { selector: 'label' }).parentElement as HTMLElement

const choose = (label: string, option: string) => {
  const root = fieldRoot(label)
  fireEvent.click(within(root).getAllByRole('button')[0])
  fireEvent.click(within(root).getByRole('button', { name: option }))
}

const toggle = (label: string) =>
  fireEvent.click(
    screen
      .getByText(label, { selector: 'label' })
      .closest('label')
      ?.parentElement?.querySelector('[role="switch"]') as HTMLElement
  )

const saveButton = () =>
  screen
    .getAllByRole('button', { name: 'Salvar' })
    .find((button) => button.getAttribute('type') === 'submit') as HTMLElement

const confirmModal = async (text: string, caption: string) => {
  const message = await screen.findByText(text)
  const dialog = message.closest('.rounded-xl') as HTMLElement
  await act(async () => {
    fireEvent.click(within(dialog).getByRole('button', { name: caption }))
  })
}

const saveAll = async () => {
  await act(async () => {
    fireEvent.click(saveButton())
  })
  await confirmModal('Deseja salvar as alterações realizadas?', 'Salvar')
  await act(async () => {
    await (toast.promise as jest.Mock).mock.results.at(-1)?.value
  })
}

beforeEach(() => {
  jest.clearAllMocks()
  Object.values(mockCommands).forEach((command) =>
    command.mockResolvedValue(undefined)
  )
})

describe('Manutenção Cadastral — edição', () => {
  it('mostra os dados de leitura e os campos da ficha', () => {
    renderEdit()

    expect(screen.getByText(listItem.id.toUpperCase())).toBeInTheDocument()
    expect(
      screen.getByText(
        dayjs(modulocker.installedAt).format('DD/MM/YYYY HH:mm:ss')
      )
    ).toBeInTheDocument()
    expect(field('owner.cnpj')).toHaveValue('12.345.678/0001-90')
    expect(field('modulocker.condoDescription')).toHaveValue(
      'ISLA LAGO DOS PATOS'
    )
    expect(
      within(fieldRoot('Protobuffer')).getByText('JSON')
    ).toBeInTheDocument()
  })

  it('enquanto carrega, o skeleton espelha as seções da ficha', () => {
    mockDetail.mockReturnValue({
      data: undefined,
      mutate: mutateDetail,
      isLoading: true,
      isValidating: false
    })
    render(
      <MemoryRouter initialEntries={[`/legacy/maintenance/${listItem.id}`]}>
        <Routes>
          <Route
            path="/legacy/maintenance/:id"
            element={appThemeWrapper(<LegacyMaintenanceEdit />)}
          />
        </Routes>
      </MemoryRouter>
    )

    expect(screen.getByTestId('maintenance-edit-skeleton')).toBeInTheDocument()
    ;['Condomínio', 'Entrega e operação', 'Complementos', 'Armários'].forEach(
      (title) => expect(screen.getAllByText(title).length).toBeGreaterThan(0)
    )
    expect(screen.getAllByTestId('data-table-skeleton')).toHaveLength(2)
    expect(document.querySelector('input')).toBeNull()
  })

  it('o Salvar só se habilita com alteração', () => {
    renderEdit()

    expect(saveButton()).toBeDisabled()
    type('modulocker.condoDescription', 'ISLA NOVO')
    expect(saveButton()).toBeEnabled()
  })

  it('o Salvar pergunta, grava só o que mudou e confirma o sucesso', async () => {
    renderEdit()

    type('modulocker.condoDescription', 'ISLA NOVO')
    await saveAll()

    expect(mockCommands.updateModulocker).toHaveBeenCalledWith({
      condoDescription: 'ISLA NOVO'
    })
    expect(mockCommands.updateAddress).not.toHaveBeenCalled()
    expect(mockCommands.updateOwner).not.toHaveBeenCalled()
    expect(toast.promise).toHaveBeenCalledWith(
      expect.any(Promise),
      expect.objectContaining({ success: 'Registro salvo com sucesso' })
    )
    expect(saveButton()).toBeDisabled()
  })

  it('o erro da API mantém a área pendente e as outras voltam do banco', async () => {
    mockCommands.updateOwner.mockRejectedValue({
      response: { data: { message: 'CNPJ já cadastrado' } }
    })
    renderEdit()

    type('owner.cnpj', '11.222.333/0001-81')
    type('modulocker.condoDescription', 'ISLA NOVO')
    await saveAll()

    const run = (toast.promise as jest.Mock).mock.calls[0][0]
    await expect(run).rejects.toThrow('CNPJ já cadastrado')
    expect(mockCommands.updateModulocker).toHaveBeenCalled()
    expect(field('owner.cnpj')).toHaveValue('11.222.333/0001-81')
    expect(field('modulocker.condoDescription')).toHaveValue(
      'ISLA LAGO DOS PATOS'
    )
    expect(saveButton()).toBeEnabled()
  })

  it('o CNPJ inválido não chega a perguntar', async () => {
    renderEdit()

    type('owner.cnpj', '11.111.111/1111-11')
    await act(async () => {
      fireEvent.click(saveButton())
    })

    expect(await screen.findByText('CNPJ inválido')).toBeInTheDocument()
    expect(
      screen.queryByText('Deseja salvar as alterações realizadas?')
    ).not.toBeInTheDocument()
  })

  it('a cidade é obrigatória quando o endereço muda', async () => {
    renderEdit({
      ...modulocker,
      address: { ...modulocker.address, city: null }
    })

    type('address.street', 'RUA NOVA')
    await act(async () => {
      fireEvent.click(saveButton())
    })

    expect(await screen.findByText('Campo obrigatório')).toBeInTheDocument()
    expect(mockCommands.updateAddress).not.toHaveBeenCalled()
  })

  it('a validade da credencial gravada não pode ficar vazia', async () => {
    renderEdit()

    type('modulocker.condoDescription', 'ISLA NOVO')
    type('modulocker.cahtaValidityMinutes', '')
    await act(async () => {
      fireEvent.click(saveButton())
    })

    expect(await screen.findByText('Campo obrigatório')).toBeInTheDocument()
    expect(mockCommands.updateModulocker).not.toHaveBeenCalled()
  })

  it('a validade da credencial vai como número', async () => {
    renderEdit()

    type('modulocker.cahtaValidityMinutes', '60')
    await saveAll()

    expect(mockCommands.updateModulocker).toHaveBeenCalledWith({
      cahtaValidityMinutes: 60
    })
  })

  it('o Cancelar pergunta e descarta o que estava pendente', async () => {
    renderEdit()

    type('modulocker.condoDescription', 'ISLA NOVO')
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    await confirmModal('Deseja cancelar as alterações realizadas?', 'Descartar')

    expect(field('modulocker.condoDescription')).toHaveValue(
      'ISLA LAGO DOS PATOS'
    )
    expect(saveButton()).toBeDisabled()
  })

  it('voltar com alteração pendente pergunta antes de sair', async () => {
    renderEdit()

    fireEvent.click(screen.getByRole('button', { name: 'Seta voltar' }))
    expect(mockNavigate).toHaveBeenCalledWith('/legacy/maintenance')
    mockNavigate.mockClear()

    type('modulocker.condoDescription', 'ISLA NOVO')
    fireEvent.click(screen.getByRole('button', { name: 'Seta voltar' }))
    expect(mockNavigate).not.toHaveBeenCalled()
    await confirmModal('Deseja cancelar as alterações realizadas?', 'Descartar')

    expect(mockNavigate).toHaveBeenCalledWith('/legacy/maintenance')
  })

  it('o Switch de acessibilidade grava o bloqueio invertido', async () => {
    renderEdit()

    toggle('Permite Acessibilidade')
    await saveAll()

    expect(mockCommands.updateModulocker).toHaveBeenCalledWith({
      blockHandicap: true
    })
  })

  it('o protobuffer escolhido vai no Salvar', async () => {
    renderEdit()

    choose('Protobuffer', 'PROTOBUFFER')
    await saveAll()

    expect(mockCommands.updateModulocker).toHaveBeenCalledWith({
      protobufferId: 1
    })
  })

  it('"Sem integrador" remove o relacionamento', async () => {
    renderEdit()

    choose('Integrador', 'Sem integrador')
    await saveAll()

    expect(mockCommands.updateModulocker).toHaveBeenCalledWith({
      integratorId: null
    })
  })

  it('complemento repetido avisa e não entra na lista', () => {
    renderEdit()

    fireEvent.click(screen.getByRole('button', { name: 'Incluir complemento' }))
    choose('Tipo de complemento', 'TORRE')
    fireEvent.click(screen.getByRole('button', { name: 'Incluir' }))

    expect(toast.error).toHaveBeenCalledWith(
      'Tipo de complemento já cadastrado'
    )
    expect(screen.getAllByText('TORRE', { selector: 'td' })).toHaveLength(1)
  })

  it('o complemento incluído entra no fim e é gravado no Salvar', async () => {
    renderEdit()

    fireEvent.click(screen.getByRole('button', { name: 'Incluir complemento' }))
    choose('Tipo de complemento', 'CASA')
    fireEvent.click(screen.getByRole('button', { name: 'Incluir' }))
    expect(screen.getByText('CASA', { selector: 'td' })).toBeInTheDocument()
    await saveAll()

    expect(mockCommands.addComplementType).toHaveBeenCalledWith(5)
    expect(mockCommands.reorderComplementTypes).not.toHaveBeenCalled()
  })

  it('o complemento excluído pergunta e é apagado no Salvar', async () => {
    renderEdit()

    fireEvent.click(screen.getByRole('button', { name: 'Excluir TORRE' }))
    await confirmModal(
      'Deseja realmente excluir o complemento "TORRE"?',
      'Excluir'
    )
    expect(
      screen.queryByText('TORRE', { selector: 'td' })
    ).not.toBeInTheDocument()
    await saveAll()

    expect(mockCommands.deleteComplementType).toHaveBeenCalledWith(1)
    expect(mockCommands.reorderComplementTypes).not.toHaveBeenCalled()
  })

  it('as setas reordenam os complementos', async () => {
    renderEdit()

    expect(screen.getByRole('button', { name: 'Subir TORRE' })).toHaveAttribute(
      'aria-disabled',
      'true'
    )
    fireEvent.click(screen.getByRole('button', { name: 'Descer TORRE' }))
    await saveAll()

    expect(mockCommands.reorderComplementTypes).toHaveBeenCalledWith([2, 1])
  })

  it('o armário desenha as portas gravadas com o nome do armário', () => {
    renderEdit()

    const module = within(screen.getByTestId('cabinet-drawing')).getByTestId(
      'cabinet-module'
    )

    expect(within(module).getByText('1')).toBeInTheDocument()
    expect(within(module).getByText('ARMARIO 1')).toHaveClass('font-mono')
  })

  it('o nome do armário fica visível no armário selecionado', () => {
    renderEdit()

    const module = within(screen.getByTestId('cabinet-drawing')).getByTestId(
      'cabinet-module'
    )
    fireEvent.click(module)

    expect(within(module).getByText('ARMARIO 1')).toHaveClass('opacity-100')
    expect(module).not.toHaveAttribute('draggable')
  })

  it('os dados do armário selecionado aparecem só para leitura', () => {
    renderEdit()

    expect(screen.getByText('MODELO 3 PORTAS')).toBeInTheDocument()
    expect(screen.getAllByText('ARMARIO 1')).toHaveLength(2)
    expect(
      screen.queryByRole('textbox', { name: /armário/i })
    ).not.toBeInTheDocument()
  })

  it('o parâmetro da porta vai no Salvar', async () => {
    renderEdit()

    fireEvent.click(screen.getByRole('button', { name: 'Parâmetro do box 1' }))
    fireEvent.click(screen.getByRole('button', { name: 'CADEIRANTE' }))
    await waitFor(() => expect(saveButton()).toBeEnabled())
    await saveAll()

    expect(mockCommands.updateBoxes).toHaveBeenCalledWith([
      { tag: 1, parameterId: 8 }
    ])
  })
})
