/* eslint-disable @typescript-eslint/no-explicit-any */

import { fireEvent, render, screen } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import { NetworkDiagramEditor } from '../components/network-diagram-editor'

globalThis.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as any

jest.mock('../services', () => ({
  useServicesModulockerCatalog: () => ({ catalog: [], loadingCatalog: false })
}))

const model = {
  model: 'AQUARIO-2002',
  ports: [
    { port: 'GE', label: 'Gigabit', link: 'ethernet' as const },
    { port: 'ETH', label: 'Ethernet', link: 'ethernet' as const },
    { port: 'WIFI', label: 'Wi-Fi', link: 'wifi' as const }
  ]
}

const camera: any = {
  id: 'cam',
  modemId: 'm1',
  parentId: null,
  kind: 'ip_camera',
  assetId: null,
  name: 'Câmera hall',
  link: 'ethernet',
  trackingCode: 'ABCD-EFGH',
  ip: '192.168.10.40',
  mask: null,
  gateway: null,
  mac: null,
  modulockerKind: null,
  modulockerSerial: null,
  description: null,
  parentPort: 'GE',
  uplinkPort: null,
  portCount: null,
  layout: null,
  children: []
}

const renderEditor = (onSave = jest.fn()) =>
  render(
    appThemeWrapper(
      <NetworkDiagramEditor
        serialNumber="AQ2002-000381"
        online
        topology={[camera]}
        diagram={{ modemLayout: null, annotations: [] }}
        model={model}
        assets={[]}
        saving={false}
        onSave={onSave}
        onDiscard={jest.fn()}
      />
    )
  )

describe('NetworkDiagramEditor', () => {
  it('desenha o modem com as portas do modelo e o equipamento ligado', () => {
    renderEditor()

    expect(screen.getByText('Câmera hall')).toBeInTheDocument()
    expect(screen.getAllByText('GE').length).toBeGreaterThan(0)
    expect(screen.getByText('ETH')).toBeInTheDocument()
    expect(screen.getByText('4G')).toBeInTheDocument()
  })

  it('abre o balão de propriedades ao selecionar, sem campo de ligação editável', () => {
    renderEditor()

    const card = screen.getByText('Câmera hall')
    fireEvent.pointerDown(card)
    fireEvent.pointerUp(card.closest('[data-ref]')!.parentElement!)

    expect(screen.getByDisplayValue('192.168.10.40')).toBeInTheDocument()
    expect(screen.getByText(/use a ferramenta Ligação/)).toBeInTheDocument()
  })

  it('cria texto com a ferramenta Texto', () => {
    renderEditor()

    fireEvent.keyDown(window, { key: 't' })
    fireEvent.pointerDown(screen.getByText('Câmera hall').closest('[data-ref]')!.parentElement!, {
      clientX: 400,
      clientY: 400
    })

    expect(screen.getByText('Texto', { selector: 'div[contenteditable="true"]' })).toBeInTheDocument()
  })
})
