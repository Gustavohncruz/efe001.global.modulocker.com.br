/* eslint-disable @typescript-eslint/no-explicit-any */

import { render, screen } from '@testing-library/react'
import { ReconcileButton, ReconcileStatus } from '../settings/components/reconcile'
import { useDeviceSettingsReconcileService } from '../settings/services'

jest.mock('../settings/services', () => ({
  useDeviceSettingsReconcileService: jest.fn(),
}))

jest.mock('@/components/form', () => ({
  Button: ({ label, disabled, onClick }: any) => (
    <button disabled={disabled} onClick={onClick}>
      {label}
    </button>
  ),
}))

jest.mock('@/components/common', () => ({
  StatusBadge: ({ children }: any) => <span>{children}</span>,
  Tooltip: ({ text, children }: any) => (
    <div>
      {children}
      {text}
    </div>
  ),
}))

const setReconcile = (reconcile: unknown) => {
  ;(useDeviceSettingsReconcileService as jest.Mock).mockReturnValue({
    reconcile,
    getReconcile: jest.fn(),
    postReconcile: jest.fn(),
    loadingReconcile: false,
  })
}

describe('Reconcile', () => {
  it('lista a configuração alterada com o valor antigo e a criada como nova', () => {
    setReconcile({
      id: 'r1',
      status: 'done',
      changed: [
        { key: 'MEDIA_VOLUME', from: '50', to: '80' },
        { key: 'OCR_IMAGE_MIRROR', from: null, to: 'true' },
      ],
      createdAt: '2026-10-13T19:37:48Z',
      updatedAt: '2026-10-13T19:37:49Z',
    })

    render(<ReconcileStatus serialNumber="SN001" />)

    expect(screen.getByText('MEDIA_VOLUME: de "50" para "80"')).toBeInTheDocument()
    expect(screen.getByText('OCR_IMAGE_MIRROR: nova, com "true"')).toBeInTheDocument()
    expect(screen.getByText(/Reconciliado em .*: 2 alterada\(s\)/)).toBeInTheDocument()
  })

  it('desabilita o botão enquanto o pedido está pendente', () => {
    setReconcile({
      id: 'r1',
      status: 'pending',
      changed: [],
      createdAt: '2026-10-13T19:37:48Z',
      updatedAt: '2026-10-13T19:37:48Z',
    })

    render(<ReconcileButton serialNumber="SN001" onDone={jest.fn()} />)

    expect(screen.getByText('Lendo o dispositivo...')).toBeDisabled()
  })
})
