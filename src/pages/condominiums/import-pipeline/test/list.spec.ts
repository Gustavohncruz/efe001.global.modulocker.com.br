import { PlatformMigrationState } from '@/pages/migrations/types'
import type { IPlatformMigration } from '@/pages/migrations/types'
import {
  LEGACY_IMPORT_PHASE,
  LEGACY_IMPORT_SECTION,
  type ILegacyCondo,
  type ILegacyImportPipeline
} from '../../types'
import { editorFor } from '../editor-fields'
import {
  IMPORT_FILTER,
  REFRESH_APPLYING_MS,
  REFRESH_IDLE_MS,
  REFRESH_MS,
  condoEntriesOf,
  matchesImportFilter,
  refreshIntervalOf,
  searchCondoEntries
} from '../helpers'

const condo = (over: Partial<ILegacyCondo> = {}): ILegacyCondo => ({
  id: 'condo-1',
  site: 'CILP-230623',
  description: 'Residencial São Bento',
  cnpj: '12345678000190',
  razaoSocial: 'Condomínio Residencial São Bento',
  mcmCount: 1,
  userCount: 10,
  activeMcmCount: 1,
  businessModel: 1,
  lastTransactionAt: '',
  imported: false,
  ...over
})

const pipeline = (
  over: Partial<ILegacyImportPipeline> = {}
): ILegacyImportPipeline =>
  ({
    id: 'pipe-1',
    legacyCondoId: 'condo-1',
    legacySite: 'CILP-230623',
    legacyDescription: 'Residencial São Bento',
    phase: LEGACY_IMPORT_PHASE.WaitingOperator,
    counters: { items: 10, openBlockers: 0, openWarnings: 0, issues: 0 },
    ...over
  }) as ILegacyImportPipeline

describe('condoEntriesOf', () => {
  it('importação cujo condomínio o catálogo não trouxe vira linha própria', () => {
    const entries = condoEntriesOf(
      [condo()],
      [
        pipeline({
          id: 'pipe-2',
          legacyCondoId: 'condo-2',
          legacyDescription: 'Fora do catálogo'
        })
      ]
    )

    expect(entries.map((entry) => entry.condo.description)).toEqual([
      'Residencial São Bento',
      'Fora do catálogo'
    ])
    expect(entries[1].pipeline?.id).toBe('pipe-2')
  })

  it('catálogo vazio ainda mostra as importações', () => {
    expect(condoEntriesOf([], [pipeline()])).toHaveLength(1)
  })
})

describe('searchCondoEntries', () => {
  const entries = condoEntriesOf([condo()], [])

  it('ignora acento e caixa', () => {
    expect(searchCondoEntries(entries, 'sao bento')).toHaveLength(1)
  })

  it('acha pelo CNPJ, com ou sem pontuação', () => {
    expect(searchCondoEntries(entries, '12.345.678')).toHaveLength(1)
    expect(searchCondoEntries(entries, '0001')).toHaveLength(1)
  })

  it('acha pela razão social', () => {
    expect(searchCondoEntries(entries, 'condominio residencial')).toHaveLength(
      1
    )
  })
})

describe('matchesImportFilter', () => {
  const entryOf = (
    pipe?: Partial<ILegacyImportPipeline>,
    migration?: Partial<IPlatformMigration>
  ) => ({
    ...condoEntriesOf([condo()], pipe ? [pipeline(pipe)] : [])[0],
    migration: migration as IPlatformMigration | undefined
  })

  it('"Precisam de você" pega curadoria, armário sem resposta e erro', () => {
    expect(matchesImportFilter(IMPORT_FILTER.NeedsYou, entryOf({}))).toBe(true)
    expect(
      matchesImportFilter(
        IMPORT_FILTER.NeedsYou,
        entryOf({ phase: LEGACY_IMPORT_PHASE.WaitingDevice })
      )
    ).toBe(true)
    expect(
      matchesImportFilter(
        IMPORT_FILTER.NeedsYou,
        entryOf({ phase: LEGACY_IMPORT_PHASE.Error })
      )
    ).toBe(true)
    expect(
      matchesImportFilter(
        IMPORT_FILTER.NeedsYou,
        entryOf({ phase: LEGACY_IMPORT_PHASE.Applying })
      )
    ).toBe(false)
  })

  it('"Migração pendente" é importado sem campanha, ou com campanha que falhou', () => {
    const applied = { phase: LEGACY_IMPORT_PHASE.Applied }

    expect(
      matchesImportFilter(IMPORT_FILTER.MigrationPending, entryOf(applied))
    ).toBe(true)
    expect(
      matchesImportFilter(
        IMPORT_FILTER.MigrationPending,
        entryOf(applied, {
          migrationState: PlatformMigrationState.errorOnAtLeastOne
        })
      )
    ).toBe(true)
    expect(
      matchesImportFilter(
        IMPORT_FILTER.MigrationPending,
        entryOf(applied, { migrationState: PlatformMigrationState.inProgress })
      )
    ).toBe(false)
    expect(
      matchesImportFilter(IMPORT_FILTER.MigrationPending, entryOf({}))
    ).toBe(false)
  })

  it('"Não iniciados" deixa de fora o condomínio já importado', () => {
    expect(matchesImportFilter(IMPORT_FILTER.NotStarted, entryOf())).toBe(true)
    expect(
      matchesImportFilter(IMPORT_FILTER.NotStarted, {
        ...entryOf(),
        condo: condo({ imported: true })
      })
    ).toBe(false)
  })
})

describe('refreshIntervalOf', () => {
  it('atualiza também nas fases paradas à espera de alguém', () => {
    expect(refreshIntervalOf(pipeline())).toBe(REFRESH_IDLE_MS)
    expect(
      refreshIntervalOf(pipeline({ phase: LEGACY_IMPORT_PHASE.WaitingDevice }))
    ).toBe(REFRESH_IDLE_MS)
    expect(
      refreshIntervalOf(pipeline({ phase: LEGACY_IMPORT_PHASE.Error }))
    ).toBe(REFRESH_IDLE_MS)
  })

  it('curto na gravação, médio na análise', () => {
    expect(
      refreshIntervalOf(pipeline({ phase: LEGACY_IMPORT_PHASE.Applying }))
    ).toBe(REFRESH_APPLYING_MS)
    expect(
      refreshIntervalOf(pipeline({ phase: LEGACY_IMPORT_PHASE.Analyzing }))
    ).toBe(REFRESH_MS)
  })

  it('para só quando terminou sem sobra', () => {
    expect(
      refreshIntervalOf(pipeline({ phase: LEGACY_IMPORT_PHASE.Applied }))
    ).toBe(0)
    expect(
      refreshIntervalOf(
        pipeline({
          phase: LEGACY_IMPORT_PHASE.Applied,
          counters: {
            items: 10,
            openBlockers: 0,
            openWarnings: 0,
            issues: 0,
            failures: 2
          }
        })
      )
    ).toBe(REFRESH_IDLE_MS)
  })
})

describe('editorFor — morador', () => {
  const target = {
    name: '',
    phone: '',
    unit: [{ uuidTipoComplemento: 'kind-torre', value: 'A' }]
  }
  const kinds = new Map([['kind-torre', 'Torre']])

  it('pendência de telefone abre o telefone, e não a unidade', () => {
    const editor = editorFor(
      LEGACY_IMPORT_SECTION.Resident,
      target,
      kinds,
      'phone'
    )

    expect(editor.fields.map((field) => field.label)).toEqual(['Telefone'])
    expect(editor.build({ phone: '5511999998888' })).toEqual({
      phone: '5511999998888'
    })
  })

  it('pendência de unidade continua abrindo os complementos', () => {
    const editor = editorFor(
      LEGACY_IMPORT_SECTION.Resident,
      target,
      kinds,
      'unit'
    )

    expect(editor.fields.map((field) => field.label)).toEqual(['Torre'])
  })
})
