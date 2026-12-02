/* eslint-disable @typescript-eslint/no-explicit-any */

import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import MlswVenueSettings from '../settings'
import { useServicesVenueOverview, useServicesVenueSettings } from '../services'
import type { IMlswVenueSetting } from '../../types'

const mockNavigate = jest.fn()
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate
}))

jest.mock('@/components/wrappers-view', () => ({
  ...jest.requireActual('@/components/wrappers-view'),
  ContentWrapper: ({ children }: any) => <div>{children}</div>,
  PageContent: ({ children }: any) => <div>{children}</div>
}))

jest.mock('../services', () => ({
  useServicesVenueOverview: jest.fn(),
  useServicesVenueSettings: jest.fn()
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: {
    promise: jest.fn((promise: Promise<any>) => promise),
    error: jest.fn()
  }
}))

const settings: IMlswVenueSetting[] = [
  {
    id: 's1',
    key: 'documentName',
    value: 'Matrícula',
    type: 'Text',
    description: 'O texto que a tela mostra ao pedir o documento',
    updatedAt: ''
  },
  {
    id: 's2',
    key: 'documentDigits',
    value: 5,
    type: 'Number',
    description: 'Quantos dígitos a tela pede como documento',
    min: 4,
    max: 12,
    updatedAt: ''
  },
  {
    id: 's3',
    key: 'documentValidatorEnabled',
    value: false,
    type: 'Boolean',
    description: 'Valida o documento da reserva com o script',
    updatedAt: ''
  },
  {
    id: 's4',
    key: 'documentValidatorScript',
    value: '',
    type: 'Text',
    description: 'Script de validação do documento',
    maxLength: 16384,
    updatedAt: ''
  }
]

const mockSaveSettings = jest.fn(() => Promise.resolve(settings))
const mockTestValidator = jest.fn()

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={['/mlsw/locais/venue-1/settings']}>
      <Routes>
        <Route
          path="/mlsw/locais/:id/settings"
          element={appThemeWrapper(<MlswVenueSettings />)}
        />
      </Routes>
    </MemoryRouter>
  )

const byName = (name: string) =>
  document.querySelector(`[name="${name}"]`) as HTMLInputElement

describe('MlswVenueSettings', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    ;(useServicesVenueOverview as jest.Mock).mockReturnValue({
      overviewData: {
        venue: { id: 'venue-1', name: 'Festival de Verão', location: null },
        metrics: { devicesNow: 2 }
      },
      loadingOverview: false
    })
    ;(useServicesVenueSettings as jest.Mock).mockReturnValue({
      settingsData: settings,
      loadingSettings: false,
      saveSettings: mockSaveSettings,
      savingSettings: false,
      testValidator: mockTestValidator,
      testingValidator: false
    })
  })

  it('é uma página com o evento e as settings dele, sem modal', () => {
    renderPage()

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByText('Festival de Verão')).toBeInTheDocument()
    expect(
      screen.getByText('2 equipamentos no evento agora')
    ).toBeInTheDocument()
    expect(screen.getByText('documentValidatorScript')).toBeInTheDocument()
  })

  it('testa o script do formulário, sem salvar, e mostra o resultado', async () => {
    mockTestValidator.mockResolvedValue([
      {
        input: '12345',
        accepted: true,
        errorKind: null,
        errorMessage: null,
        debug: ['ok'],
        ms: 3
      },
      {
        input: '99999',
        accepted: false,
        errorKind: 'timeout',
        errorMessage: null,
        debug: [],
        ms: 201
      }
    ])

    renderPage()

    const script = 'function validate(input) { return input[0] === "1" }'

    fireEvent.change(byName('documentValidatorScript'), {
      target: { value: script }
    })
    fireEvent.change(screen.getByLabelText('Documentos de exemplo'), {
      target: { value: '12345\n\n99999\n' }
    })
    fireEvent.click(screen.getByRole('button', { name: 'Testar' }))

    await waitFor(() =>
      expect(mockTestValidator).toHaveBeenCalledWith({
        script,
        inputs: ['12345', '99999'],
        digits: 5,
        documentName: 'Matrícula'
      })
    )

    expect(await screen.findByText('Aceito')).toBeInTheDocument()
    expect(screen.getByText(/Recusado — Tempo estourado/)).toBeInTheDocument()
    expect(mockSaveSettings).not.toHaveBeenCalled()
  })

  it('salvar envia só o que mudou e volta para os locais', async () => {
    renderPage()

    fireEvent.change(byName('documentDigits'), { target: { value: '8' } })
    fireEvent.click(screen.getByRole('button', { name: 'Salvar e enviar' }))

    await waitFor(() =>
      expect(mockSaveSettings).toHaveBeenCalledWith({ documentDigits: 8 })
    )
    await waitFor(() =>
      expect(mockNavigate).toHaveBeenCalledWith('/mlsw/locais')
    )
  })
})
