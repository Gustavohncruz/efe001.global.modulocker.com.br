import { render, screen } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import { DetailModal } from '../components/detail-modal'
import { detailContent } from '../detail-content'
import type { DeviceConsoleData } from '../hooks/use-device-console-data'

const larguraDoConteudo = (width?: number) => {
  render(
    appThemeWrapper(
      <DetailModal open title="Detalhe" width={width} onClose={jest.fn()}>
        <div>conteúdo</div>
      </DetailModal>
    )
  )
  return (
    screen.getByText('conteúdo').parentElement!.parentElement as HTMLElement
  ).style.width
}

const dados = {
  serialNumber: '03EA1541040425',
  status: { statusSnapshot: null },
  boxesDaLeitura: [],
  queues: {
    queues: [
      {
        key: 'device-inbox.pending-old',
        title: 'Recebimentos sem processar há mais de 30 min',
        description:
          'O dispositivo entregou o dado mas a plataforma ainda não o converteu.',
        actions: [],
        items: [],
        total: 0
      }
    ],
    refreshQueues: jest.fn()
  }
} as unknown as DeviceConsoleData

describe('DetailModal', () => {
  it('sem largura mantém os 960 px de sempre', () => {
    expect(larguraDoConteudo()).toContain('960px')
  })

  it('usa a largura pedida pelo conteúdo', () => {
    expect(larguraDoConteudo(1160)).toContain('1160px')
  })
})

describe('detailContent', () => {
  it('o detalhe de fila pede largura para a tabela de 1100 px caber com as ações', () => {
    const conteudo = detailContent(dados, 'fila-device-inbox.pending-old')
    expect(conteudo?.largura).toBeGreaterThanOrEqual(1100 + 48)
  })

  it('os demais detalhes não pedem largura', () => {
    expect(detailContent(dados, 'livres')?.largura).toBeUndefined()
  })
})
