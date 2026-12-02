import { render, screen } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import {
  RESIDENT_IMPORT_STAGE,
  type IImportFeedItem
} from '@/pages/condominiums/types'
import { ImportCard } from '../components/import-card'

const item = (over: Partial<IImportFeedItem> = {}): IImportFeedItem =>
  ({
    planId: 'p1',
    condo: { id: 'c1', name: 'Condomínio Isla' },
    filename: 'Untitled spreadsheet.xlsx',
    stage: RESIDENT_IMPORT_STAGE.Review,
    needsAction: true,
    topReasons: [],
    createdAt: '2026-10-07T16:12:27.802Z',
    updatedAt: '2026-10-07T16:12:27.802Z',
    ...over
  }) as IImportFeedItem

it('a importação com código mostra o código como título e a planilha abaixo', () => {
  render(
    appThemeWrapper(
      <ImportCard data={item({ code: 'KTR4410937' })} onOpen={jest.fn()} />
    )
  )

  expect(screen.getByText('KTR4410937')).toBeInTheDocument()
  expect(screen.getByText('Untitled spreadsheet.xlsx')).toBeInTheDocument()
  expect(screen.getByText('Condomínio Isla')).toBeInTheDocument()
})

it('a mesma planilha enviada duas vezes fica distinguível pelo código', () => {
  render(
    appThemeWrapper(
      <>
        <ImportCard
          data={item({ planId: 'p1', code: 'KTR4410937' })}
          onOpen={jest.fn()}
        />
        <ImportCard
          data={item({ planId: 'p2', code: 'BWQ8820145' })}
          onOpen={jest.fn()}
        />
      </>
    )
  )

  expect(screen.getByText('KTR4410937')).toBeInTheDocument()
  expect(screen.getByText('BWQ8820145')).toBeInTheDocument()
})

it('o lote antigo, sem código, continua com o nome do arquivo no título', () => {
  render(
    appThemeWrapper(
      <ImportCard data={item({ code: undefined })} onOpen={jest.fn()} />
    )
  )

  expect(screen.getAllByText('Untitled spreadsheet.xlsx')).toHaveLength(1)
})

it('a importação com convites mostra o progresso das respostas e os painéis de envio e respostas', () => {
  render(
    appThemeWrapper(
      <ImportCard
        data={item({
          code: 'CWV0809612',
          stage: RESIDENT_IMPORT_STAGE.Done,
          invites: {
            total: 3,
            notified: 3,
            waiting: 0,
            acked: 3,
            notAcked: 0,
            expired: 0
          },
          topReasons: [{ code: 'TELEFONE_COMPARTILHADO', rows: 2 }]
        })}
        onOpen={jest.fn()}
      />
    )
  )

  expect(screen.getByText('Progresso das respostas')).toBeInTheDocument()
  expect(screen.getByText('3 de 3 · 100%')).toBeInTheDocument()
  expect(screen.getByText('Envio')).toBeInTheDocument()
  expect(screen.getByText('Respostas')).toBeInTheDocument()
  expect(screen.getByText('Convites')).toBeInTheDocument()
  expect(screen.getAllByText('Aceitos')).toHaveLength(2)
  expect(
    screen.getByText('Telefone compartilhado com outra pessoa')
  ).toBeInTheDocument()
  expect(screen.getByText('2')).toBeInTheDocument()
})

it('o lote em cadastro mostra os convidados no painel do cadastro', () => {
  render(
    appThemeWrapper(
      <ImportCard
        data={item({
          code: 'CWV0809613',
          stage: RESIDENT_IMPORT_STAGE.Done,
          progress: {
            total: 10,
            processed: 10,
            created: 3,
            updated: 0,
            failed: 1,
            invited: 6
          }
        })}
        onOpen={jest.fn()}
      />
    )
  )

  expect(screen.getByText('Cadastro')).toBeInTheDocument()
  expect(screen.getByText('Convidados')).toBeInTheDocument()
  expect(screen.getByText('6')).toBeInTheDocument()
})
