/* eslint-disable @typescript-eslint/no-explicit-any */

import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import MlswModulockersSettings from '../settings'
import { useServicesGetMlswDetail, useServicesMlswSettings } from '../services'
import type { IMlswSetting } from '../../types'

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
  useServicesGetMlswDetail: jest.fn(),
  useServicesMlswSettings: jest.fn()
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { promise: jest.fn((promise: Promise<any>) => promise) }
}))

const settings: IMlswSetting[] = [
  {
    id: 's1',
    key: 'documentDigits',
    value: 5,
    type: 'Number',
    description: 'Quantos dígitos a tela pede como documento',
    min: 4,
    max: 12,
    isSecret: false,
    updatedAt: ''
  },
  {
    id: 's2',
    key: 'documentName',
    value: '5 primeiros dígitos do CPF',
    type: 'Text',
    description: 'O texto que a tela mostra ao pedir o documento',
    isSecret: false,
    updatedAt: ''
  }
]

const mockSaveSettings = jest.fn(() => Promise.resolve(settings))

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={['/mlsw/modulockers/uuid-1/settings']}>
      <Routes>
        <Route
          path="/mlsw/modulockers/:id/settings"
          element={appThemeWrapper(<MlswModulockersSettings />)}
        />
      </Routes>
    </MemoryRouter>
  )

describe('MlswModulockersSettings', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    ;(useServicesGetMlswDetail as jest.Mock).mockReturnValue({
      mlswDetail: {
        id: 'uuid-1',
        description: 'Praia Grande 02',
        serialNumber: 'MLSW-000007',
        settingsSynched: true
      },
      loadingDetail: false
    })
    ;(useServicesMlswSettings as jest.Mock).mockReturnValue({
      settingsData: settings,
      loadingSettings: false,
      saveSettings: mockSaveSettings,
      savingSettings: false
    })
  })

  // O Label do formulário não é associado ao input por `for`
  const digitsInput = () =>
    document.querySelector('input[name="documentDigits"]') as HTMLInputElement

  it('é uma página com o equipamento e o catálogo, sem modal', () => {
    renderPage()

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByText('MLSW-000007')).toBeInTheDocument()
    expect(screen.getByText('documentDigits')).toBeInTheDocument()
    expect(screen.getByText('documentName')).toBeInTheDocument()
  })

  it('quantidade de dígitos fora de 4 a 12 não é enviada', async () => {
    renderPage()

    fireEvent.change(digitsInput(), { target: { value: '13' } })
    fireEvent.blur(digitsInput())
    fireEvent.click(screen.getByRole('button', { name: 'Salvar e enviar' }))

    expect(
      await screen.findByText('Informe um valor entre 4 e 12')
    ).toBeInTheDocument()
    expect(mockSaveSettings).not.toHaveBeenCalled()
  })

  it('chave definida pelo evento fica travada e diz qual evento', () => {
    ;(useServicesMlswSettings as jest.Mock).mockReturnValue({
      settingsData: [
        { ...settings[0], lockedByVenue: 'Festival de Verão' },
        settings[1]
      ],
      loadingSettings: false,
      saveSettings: mockSaveSettings,
      savingSettings: false
    })

    renderPage()

    expect(digitsInput()).toBeDisabled()
    expect(
      (document.querySelector('input[name="documentName"]') as HTMLInputElement)
        .disabled
    ).toBe(false)
    expect(
      screen.getByText(/definida pelo evento Festival de Verão/)
    ).toBeInTheDocument()
  })

  it('envia só o que foi alterado e volta para a listagem', async () => {
    renderPage()

    fireEvent.change(digitsInput(), { target: { value: '8' } })
    fireEvent.click(screen.getByRole('button', { name: 'Salvar e enviar' }))

    await waitFor(() =>
      expect(mockSaveSettings).toHaveBeenCalledWith({ documentDigits: 8 })
    )
    await waitFor(() =>
      expect(mockNavigate).toHaveBeenCalledWith('/mlsw/modulockers')
    )
  })
})
