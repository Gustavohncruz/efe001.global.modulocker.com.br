import { useMemo, useState, type FC } from 'react'
import {
  IconAlertTriangle,
  IconArrowBackUp,
  IconDownload
} from '@tabler/icons-react'
import {
  DataTable,
  EmptyState,
  IconTextButton,
  RefreshButton,
  Segmented,
  StatusBadge,
  Tooltip,
  type DataTableColumn
} from '@/components/common'
import { KpiItem, SectionCard } from '@/pages/dashboard/components'
import type {
  DelphiInstall,
  DelphiInstalledService,
  DelphiReleaseOrder,
  DelphiStoredRelease
} from '@/pages/environment/types'
import type { IArtifact } from '@/pages/manufacturing/types'
import { useTheme } from '@/theme'
import {
  EMPTY,
  INSTALL_STATUS_LABELS,
  INSTALL_STATUS_TONES,
  RELEASE_ORDERS,
  STRATEGY_LABELS,
  diskTone,
  formatDateTime,
  formatTime,
  installBlocker,
  isInstallOpen,
  isPrerelease,
  serviceLabel,
  sortReleases
} from '../helpers'
import {
  useServicesGetDelphiDeploy,
  useServicesGetDelphiInstalls,
  useServicesGetDelphiReleases
} from '../services'
import { InstallProgress } from './install-progress'
import { InstallModal, type InstallTarget } from './install-modal'

interface DeployPanelProps {
  hostId: string
  canInstall: boolean
}

const DeployPanel: FC<DeployPanelProps> = ({ hostId, canInstall }) => {
  const { theme } = useTheme()
  const {
    current,
    currentError,
    getCurrent,
    loadingCurrent,
    refreshingCurrent
  } = useServicesGetDelphiDeploy(hostId)
  const { releases, getReleases, loadingReleases, refreshingReleases } =
    useServicesGetDelphiReleases()
  const { installs, getInstalls, loadingInstalls, refreshingInstalls } =
    useServicesGetDelphiInstalls(hostId)
  const [order, setOrder] = useState<DelphiReleaseOrder>('data-desc')
  const [target, setTarget] = useState<InstallTarget | null>(null)

  const sorted = useMemo(() => sortReleases(releases, order), [releases, order])
  const installed = current?.installed ?? null
  const busy = installs.some((i) => isInstallOpen(i.status))
  const snapshots = useMemo(
    () =>
      (current?.releases ?? [])
        .filter((r) => r.snapshot)
        .sort((a, b) => b.name.localeCompare(a.name)),
    [current]
  )
  const blocker = (version: string, hash?: string | null) =>
    installBlocker({ version, hash }, { allowed: canInstall, installed, busy })

  const installButton = (
    version: string,
    onClick: () => void,
    hash?: string | null,
    rollback = false
  ) => {
    const why = blocker(version, hash)
    const button = (
      <IconTextButton
        icon={
          rollback ? <IconArrowBackUp size={16} /> : <IconDownload size={16} />
        }
        label={rollback ? 'Voltar' : 'Instalar'}
        color="secondary"
        disabled={!!why}
        onClick={onClick}
      />
    )
    return why ? <Tooltip text={why}>{button}</Tooltip> : button
  }

  const serviceColumns = useMemo<DataTableColumn<DelphiInstalledService>[]>(
    () => [
      {
        id: 'servico',
        header: 'Serviço',
        cell: (row) => (
          <div className="flex min-w-0 flex-col text-left">
            <span className="truncate text-sm font-semibold">
              {serviceLabel(row.name)}
            </span>
            <span
              className="truncate font-mono text-xs"
              style={{ color: theme.text.opacity }}
            >
              {row.exe}
            </span>
          </div>
        )
      },
      {
        id: 'estado',
        header: 'Estado',
        width: 140,
        cell: (row) => (
          <StatusBadge tone={row.state === 'Running' ? 'success' : 'error'} dot>
            {row.state}
          </StatusBadge>
        )
      },
      {
        id: 'commit',
        header: 'Commit',
        width: 160,
        cell: (row) => (
          <span className="font-mono text-sm">{row.commit || EMPTY}</span>
        )
      }
    ],
    [theme]
  )

  const releaseColumns = useMemo<DataTableColumn<IArtifact>[]>(
    () => [
      {
        id: 'versao',
        header: 'Versão',
        cell: (row) => (
          <div className="flex flex-row flex-wrap items-center gap-2">
            <span className="font-mono text-sm font-semibold">
              {row.version}
            </span>
            {row.version === installed && (
              <StatusBadge tone="success" dot>
                Instalada
              </StatusBadge>
            )}
            {isPrerelease(row.version) && (
              <StatusBadge tone="warning">devel</StatusBadge>
            )}
          </div>
        )
      },
      {
        id: 'publicada',
        header: 'Publicada em',
        width: 180,
        cell: (row) => (
          <span className="font-mono text-sm">
            {formatDateTime(row.createdAt)}
          </span>
        )
      },
      {
        id: 'descricao',
        header: 'Descrição',
        cell: (row) => (
          <span className="text-sm break-words">
            {row.description || EMPTY}
          </span>
        )
      }
    ],
    [installed]
  )

  const snapshotColumns = useMemo<DataTableColumn<DelphiStoredRelease>[]>(
    () => [
      {
        id: 'snapshot',
        header: 'Snapshot',
        cell: (row) => (
          <span className="font-mono text-sm font-semibold">{row.name}</span>
        )
      },
      {
        id: 'guardado',
        header: 'Guardado em',
        width: 180,
        cell: (row) => (
          <span className="font-mono text-sm">
            {formatDateTime(row.builtAt ?? row.stagedAt)}
          </span>
        )
      },
      {
        id: 'arquivos',
        header: 'Executáveis',
        cell: (row) => (
          <span className="text-sm break-words">
            {row.files.map((f) => f.name).join(', ') || EMPTY}
          </span>
        )
      }
    ],
    []
  )

  const installColumns = useMemo<DataTableColumn<DelphiInstall>[]>(
    () => [
      {
        id: 'versao',
        header: 'Versão',
        cell: (row) => (
          <div className="flex min-w-0 flex-col text-left">
            <span className="font-mono text-sm font-semibold">
              {row.previousVersion ?? EMPTY} → {row.version}
            </span>
            <span className="text-xs" style={{ color: theme.text.opacity }}>
              {STRATEGY_LABELS[row.strategy] ?? row.strategy}
            </span>
          </div>
        )
      },
      {
        id: 'status',
        header: 'Situação',
        width: 140,
        cell: (row) => (
          <StatusBadge tone={INSTALL_STATUS_TONES[row.status]} dot>
            {INSTALL_STATUS_LABELS[row.status]}
          </StatusBadge>
        )
      },
      {
        id: 'quem',
        header: 'Pedido',
        cell: (row) => (
          <div className="flex min-w-0 flex-col text-left">
            <span className="text-sm">
              {row.requestedByName ?? EMPTY} · {formatDateTime(row.createdAt)}
            </span>
            <span
              className="text-xs break-words"
              style={{ color: theme.text.opacity }}
            >
              {row.reason}
            </span>
          </div>
        )
      },
      {
        id: 'resultado',
        header: 'Resultado',
        cell: (row) =>
          isInstallOpen(row.status) ? (
            <InstallProgress
              log={row.progressLog}
              updatedAt={row.progressAt}
              live
            />
          ) : row.error || row.output || row.progressLog ? (
            <details className="text-left">
              <summary className="cursor-pointer text-sm break-words">
                {row.error ?? 'andamento e saída da máquina'}
              </summary>
              <div className="mt-2 flex flex-col gap-2">
                {row.progressLog && (
                  <InstallProgress
                    log={row.progressLog}
                    updatedAt={row.progressAt}
                  />
                )}
                {row.output && (
                  <pre className="max-h-64 overflow-auto font-mono text-xs whitespace-pre-wrap">
                    {row.output}
                  </pre>
                )}
              </div>
            </details>
          ) : (
            <span className="text-sm">{EMPTY}</span>
          )
      }
    ],
    [theme]
  )

  const currentSection = () => {
    if (loadingCurrent && !current)
      return (
        <SectionCard title="Versão rodando" colunas={3}>
          {['Versão instalada', 'Instalada em', 'Disco livre'].map((label) => (
            <KpiItem key={label} label={label} loading />
          ))}
        </SectionCard>
      )
    if (!current)
      return (
        <SectionCard title="Versão rodando">
          <div className="col-span-full">
            <EmptyState
              message={
                currentError?.response?.data?.message ??
                'Não foi possível ler as versões da máquina.'
              }
              icon={<IconAlertTriangle size={32} />}
            />
          </div>
        </SectionCard>
      )

    return (
      <>
        <SectionCard
          title="Versão rodando"
          badge={`lida às ${formatTime(current.readAt)}`}
          colunas={3}
          actions={
            <RefreshButton
              onClick={() => getCurrent()}
              loading={refreshingCurrent}
            />
          }
        >
          <KpiItem
            label="Versão instalada"
            value={installed ?? 'Nenhuma pelo painel'}
            note={
              installed
                ? undefined
                : 'Os executáveis atuais são anteriores à pipeline'
            }
            tone={installed ? 'ok' : 'neutro'}
          />
          <KpiItem
            label="Instalada em"
            value={
              current.installedAt ? formatDateTime(current.installedAt) : EMPTY
            }
            note={
              current.strategy
                ? (STRATEGY_LABELS[current.strategy] ?? current.strategy)
                : undefined
            }
          />
          <KpiItem
            label="Disco livre"
            value={current.freeGb != null ? `${current.freeGb} GB` : EMPTY}
            note={
              current.minFreeGb != null
                ? `mínimo para instalar: ${current.minFreeGb} GB`
                : undefined
            }
            tone={diskTone(current.freeGb)}
          />
        </SectionCard>

        <SectionCard
          title="Executáveis em uso"
          badge={`${current.services.length} serviços`}
        >
          <div className="col-span-full">
            <DataTable
              data={current.services}
              paginated={false}
              minWidth={640}
              getRowKey={(row) => row.name}
              columns={serviceColumns}
              emptyMessage="Nenhum serviço Delphi nesta máquina."
            />
          </div>
        </SectionCard>
      </>
    )
  }

  return (
    <div className="flex flex-col gap-4 text-left">
      {currentSection()}

      <SectionCard
        title="Versões publicadas no ews023"
        badge={`${releases.length}`}
        actions={
          <div className="flex flex-row flex-wrap items-center gap-3">
            <Segmented
              value={order}
              options={RELEASE_ORDERS}
              onChange={setOrder}
            />
            <RefreshButton
              onClick={() => getReleases()}
              loading={refreshingReleases}
            />
          </div>
        }
      >
        <div className="col-span-full">
          <DataTable
            data={sorted}
            loading={loadingReleases}
            minWidth={820}
            getRowKey={(row) => row.id}
            columns={releaseColumns}
            getRowAccentColor={(row) =>
              row.version === installed ? theme.decoration.main : undefined
            }
            renderRowAction={(row) =>
              installButton(
                row.version,
                () =>
                  setTarget({
                    version: row.version,
                    artifactId: row.id,
                    sha256: row.hash
                  }),
                row.hash
              )
            }
            emptyMessage="Nenhuma versão dos serviços Delphi publicada no ews023."
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Snapshots na máquina (rollback)"
        badge={`${snapshots.length}`}
      >
        <div className="col-span-full">
          <DataTable
            data={snapshots}
            loading={loadingCurrent && !current}
            paginated={false}
            minWidth={720}
            getRowKey={(row) => row.name}
            columns={snapshotColumns}
            renderRowAction={(row) =>
              installButton(
                row.name,
                () => setTarget({ version: row.name }),
                null,
                true
              )
            }
            emptyMessage="Nenhum snapshot: a máquina grava um antes de cada instalação."
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Instalações"
        badge={busy ? 'em andamento' : `${installs.length}`}
        actions={
          <RefreshButton
            onClick={() => getInstalls()}
            loading={refreshingInstalls}
          />
        }
      >
        <div className="col-span-full">
          <DataTable
            data={installs}
            loading={loadingInstalls}
            paginated={false}
            minWidth={880}
            getRowKey={(row) => row.id}
            columns={installColumns}
            emptyMessage="Nenhuma instalação pedida pelo painel nesta máquina."
          />
        </div>
      </SectionCard>

      {target && (
        <InstallModal
          hostId={hostId}
          installed={installed}
          target={target}
          onClose={() => setTarget(null)}
          onDone={() => {
            getInstalls()
            getCurrent()
          }}
        />
      )}
    </div>
  )
}

export { DeployPanel }
