import { useMemo, type FC } from 'react'
import {
  DataTable,
  InfoBanner,
  RefreshButton,
  StatusBadge,
  type DataTableColumn
} from '@/components/common'
import { KpiItem, SectionCard } from '@/pages/dashboard/components'
import type { DelphiInstall } from '@/pages/environment/types'
import { useTheme } from '@/theme'
import {
  EMPTY,
  INSTALL_STATUS_LABELS,
  INSTALL_STATUS_TONES,
  MIGRATE_MODE_LABELS,
  formatDateTime,
  installsWithMigrations,
  isSnapshot,
  latestMigrations,
  migrateStatus
} from '../helpers'
import { useServicesGetDelphiInstalls } from '../services'

interface MigrationsPanelProps {
  hostId: string
}

const NameList: FC<{ names: string[] | undefined }> = ({ names }) =>
  names && names.length ? (
    <span className="font-mono text-xs break-all">{names.join(', ')}</span>
  ) : (
    <span className="text-sm">{EMPTY}</span>
  )

/**
 * Migrations do banco legado em cada instalação (rollout, deploy ou rollback):
 * o modo, o resultado do migrate.ps1 e o log, como a máquina devolveu.
 */
const MigrationsPanel: FC<MigrationsPanelProps> = ({ hostId }) => {
  const { theme } = useTheme()
  const { installs, getInstalls, loadingInstalls, refreshingInstalls } =
    useServicesGetDelphiInstalls(hostId)
  const rows = useMemo(() => installsWithMigrations(installs), [installs])
  const latest = useMemo(() => latestMigrations(installs), [installs])

  const columns = useMemo<DataTableColumn<DelphiInstall>[]>(
    () => [
      {
        id: 'instalacao',
        header: 'Instalação',
        cell: (row) => (
          <div className="flex min-w-0 flex-col text-left">
            <span className="font-mono text-sm font-semibold">
              {row.previousVersion ?? EMPTY} → {row.version}
            </span>
            <span className="text-xs" style={{ color: theme.text.opacity }}>
              {isSnapshot(row.version) ? 'rollback' : row.strategy} ·{' '}
              {formatDateTime(row.createdAt)} · {row.requestedByName ?? EMPTY}
            </span>
          </div>
        )
      },
      {
        id: 'modo',
        header: 'Migrations',
        width: 170,
        cell: (row) => (
          <div className="flex flex-col items-start gap-1">
            <span className="text-sm">
              {row.migrate ? MIGRATE_MODE_LABELS[row.migrate] : EMPTY}
            </span>
            <StatusBadge tone={migrateStatus(row.migrations?.status).tone} dot>
              {migrateStatus(row.migrations?.status).label}
            </StatusBadge>
          </div>
        )
      },
      {
        id: 'aplicadas',
        header: 'Aplicadas',
        cell: (row) => <NameList names={row.migrations?.applied} />
      },
      {
        id: 'pendentes',
        header: 'Pendentes',
        cell: (row) => <NameList names={row.migrations?.pending} />
      },
      {
        id: 'amais',
        header: 'Banco tem a mais',
        cell: (row) => <NameList names={row.migrations?.dbAhead} />
      },
      {
        id: 'instalacaoStatus',
        header: 'Instalação',
        width: 130,
        cell: (row) => (
          <StatusBadge tone={INSTALL_STATUS_TONES[row.status]} dot>
            {INSTALL_STATUS_LABELS[row.status]}
          </StatusBadge>
        )
      },
      {
        id: 'log',
        header: 'Log',
        cell: (row) =>
          row.migrationLog || row.migrations?.message ? (
            <details className="text-left">
              <summary className="cursor-pointer text-sm break-words">
                {row.migrations?.message || 'log do migrate'}
              </summary>
              <pre className="mt-2 max-h-80 overflow-auto font-mono text-xs whitespace-pre-wrap">
                {row.migrationLog ?? ''}
              </pre>
            </details>
          ) : (
            <span className="text-sm">{EMPTY}</span>
          )
      }
    ],
    [theme]
  )

  return (
    <div className="flex flex-col gap-4 text-left">
      <InfoBanner variant="info">
        Antes de trocar os executáveis, cada instalação roda as migrations do
        bundle. Em <b>Só leitura</b> ela só confere o banco. Em <b>Aplicar</b>{' '}
        ela aplica as pendentes, e se falhar nenhum executável é trocado. O
        rollback só lê e mostra o que o banco tem a mais do que aquela versão
        conhece.
      </InfoBanner>

      <SectionCard
        title="Banco na última instalação"
        badge={latest ? formatDateTime(latest.createdAt) : undefined}
        colunas={3}
        actions={
          <RefreshButton
            onClick={() => getInstalls()}
            loading={refreshingInstalls}
          />
        }
      >
        <KpiItem
          label="Pendentes"
          value={
            latest ? String(latest.migrations?.pending.length ?? 0) : EMPTY
          }
          note={
            latest
              ? `versão ${latest.version}`
              : 'nenhuma instalação leu o banco ainda'
          }
          tone={latest?.migrations?.pending.length ? 'atencao' : 'ok'}
          loading={loadingInstalls && !installs.length}
        />
        <KpiItem
          label="Aplicadas nesta instalação"
          value={
            latest ? String(latest.migrations?.applied.length ?? 0) : EMPTY
          }
          loading={loadingInstalls && !installs.length}
        />
        <KpiItem
          label="Banco tem a mais"
          value={
            latest ? String(latest.migrations?.dbAhead.length ?? 0) : EMPTY
          }
          note="migrations que a versão instalada não conhece"
          loading={loadingInstalls && !installs.length}
        />
      </SectionCard>

      <SectionCard title="Migrations por instalação" badge={`${rows.length}`}>
        <div className="col-span-full">
          <DataTable
            data={rows}
            loading={loadingInstalls}
            paginated={false}
            minWidth={1100}
            getRowKey={(row) => row.id}
            columns={columns}
            emptyMessage="Nenhuma instalação com migrations nesta máquina."
          />
        </div>
      </SectionCard>
    </div>
  )
}

export { MigrationsPanel }
