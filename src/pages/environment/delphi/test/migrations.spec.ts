import type { DelphiInstall } from '@/pages/environment/types'
import {
  installsWithMigrations,
  latestMigrations,
  migrateStatus
} from '../helpers'

const install = (id: string, extra: Partial<DelphiInstall>) =>
  ({
    id,
    version: id,
    migrate: null,
    migrations: null,
    migrationLog: null,
    ...extra
  }) as DelphiInstall

const result = (pending: string[]) => ({
  action: 'status',
  status: 'ok',
  applied: [],
  reverted: [],
  pending,
  dbAhead: [],
  message: ''
})

describe('migrations por instalação', () => {
  const installs = [
    install('1.0.3', { migrate: 'status' }),
    install('1.0.2', { migrate: 'status', migrations: result(['0002_x']) }),
    install('1.0.1', {})
  ]

  it('deixa de fora as instalações de antes do passo de migrations', () => {
    expect(installsWithMigrations(installs).map((i) => i.id)).toEqual([
      '1.0.3',
      '1.0.2'
    ])
  })

  it('o banco de agora é o da instalação mais nova que leu o resultado', () => {
    expect(latestMigrations(installs)?.id).toBe('1.0.2')
    expect(latestMigrations([install('1.0.1', {})])).toBeNull()
  })

  it('traduz o status do migrate.ps1 e não quebra com status desconhecido', () => {
    expect(migrateStatus('needs-window')).toEqual({
      label: 'Precisa de janela',
      tone: 'warning'
    })
    expect(migrateStatus('ok').tone).toBe('success')
    expect(migrateStatus(undefined)).toEqual({
      label: 'Sem resultado',
      tone: 'default'
    })
    expect(migrateStatus('novo')).toEqual({ label: 'novo', tone: 'default' })
  })
})
