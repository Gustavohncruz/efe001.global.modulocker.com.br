import { useEffect, useMemo, useState, type FC, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { InfoBanner, SelectSheet, StatusBadge } from '@/components/common'
import type { SelectSheetOption } from '@/components/common'
import { Button, Input } from '@/components/form'
import {
  ItemsTable,
  MigrationStateBadge
} from '@/pages/migrations/platform/components'
import {
  EVO_ARTIFACT_DEVICE_TYPE,
  filterArtifactsByDeviceType,
  sortArtifactsByVersionDesc
} from '@/pages/migrations/platform/helpers'
import { useServicesGetEvoArtifacts } from '@/pages/migrations/platform/services'
import {
  PlatformMigrationMode,
  PlatformMigrationState,
  type IPlatformMigration
} from '@/pages/migrations/types'
import {
  useGetPipelineAppliedService,
  useGetPipelineFailuresService
} from '@/services/condominiums'
import {
  useGetPlatformMigrationItemsService,
  useGetPlatformMigrationsService,
  usePostPlatformMigrationCreateService,
  usePostPlatformMigrationItemRetryService,
  usePostPlatformMigrationRunNowService
} from '@/services/migrations/platform'
import { useTheme } from '@/theme'
import {
  LEGACY_IMPORT_DECISION,
  LEGACY_IMPORT_SECTION,
  type ILegacyImportPipeline
} from '../../types'

/** Enquanto algum armário anda, o andamento se atualiza sozinho. */
const MIGRATION_REFRESH_MS = 10_000

const ACTIVE: ReadonlySet<string> = new Set([
  PlatformMigrationState.notStarted,
  PlatformMigrationState.inProgress
])

interface EvoMigrationPanelProps {
  pipeline: ILegacyImportPipeline
  /** A campanha mais recente do condomínio chegou — a régua do topo usa */
  onMigration?: (migration: IPlatformMigration | null) => void
}

/**
 * A migração dos armários importados para o app EVO, na própria tela da
 * importação.
 *
 * Os armários são os da seção Modulocker que a aplicação gravou: é a gravação
 * que cadastra o serial no ews008, e sem esse cadastro o ews023 não tem
 * credencial de broker para mandar ao tablet. Os que não entraram ficam de fora,
 * com o motivo. A campanha é a mesma da tela de migrações, em modo mesmo
 * serial, com o condomínio gravado para ser achada aqui depois.
 */
const EvoMigrationPanel: FC<EvoMigrationPanelProps> = ({
  pipeline,
  onMigration
}) => {
  const { theme } = useTheme()
  const condoId = pipeline.condoId ?? ''

  const {
    data: migrationsPage,
    isLoading: loadingMigration,
    mutate: getMigration
  } = useGetPlatformMigrationsService(
    {
      offset: 0,
      limit: 1,
      'condoId[eq]': condoId,
      'order[desc]': 'createdAt'
    },
    {
      enabled: !!condoId,
      refreshInterval: (latest?: { data?: IPlatformMigration[] }) =>
        ACTIVE.has(latest?.data?.[0]?.migrationState ?? '')
          ? MIGRATION_REFRESH_MS
          : 0
    }
  )

  const migration = migrationsPage?.data?.[0] ?? null
  const active = !!migration && ACTIVE.has(migration.migrationState)

  useEffect(() => {
    if (!loadingMigration) onMigration?.(migration)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [migration, loadingMigration])

  const { data: itemsPage, mutate: getItems } =
    useGetPlatformMigrationItemsService(
      migration?.id,
      { offset: 0, limit: 100 },
      { refreshInterval: active ? MIGRATION_REFRESH_MS : 0 }
    )

  const { data: applied, isLoading: loadingApplied } =
    useGetPipelineAppliedService(pipeline.id, {
      section: LEGACY_IMPORT_SECTION.Modulocker,
      offset: 0,
      limit: 100
    })
  const { data: notApplied } = useGetPipelineFailuresService(pipeline.id, {
    section: LEGACY_IMPORT_SECTION.Modulocker,
    offset: 0,
    limit: 100
  })

  const serials = useMemo(
    () => (applied?.data ?? []).map((row) => row.legacyRef).filter(Boolean),
    [applied]
  )

  const { artifactsData, loadingArtifacts } = useServicesGetEvoArtifacts()
  const artifactOptions = useMemo<SelectSheetOption[]>(
    () =>
      sortArtifactsByVersionDesc(
        filterArtifactsByDeviceType(artifactsData, EVO_ARTIFACT_DEVICE_TYPE)
      ).map((artifact) => ({
        value: artifact.id,
        title: `Versão ${artifact.version}`,
        subtitle: artifact.description ?? undefined,
        meta: `sv ${artifact.securityVersion}${artifact.signed ? '' : ' · sem assinatura'}`
      })),
    [artifactsData]
  )

  const [artifactId, setArtifactId] = useState('')
  const [description, setDescription] = useState(
    `${pipeline.legacyDescription} · importação do legado`
  )
  const [confirming, setConfirming] = useState(false)

  const { mutate: create, isLoading: creating } =
    usePostPlatformMigrationCreateService()
  const { mutate: retryItem, isLoading: retrying } =
    usePostPlatformMigrationItemRetryService()
  const { mutate: runNow, isLoading: runningNow } =
    usePostPlatformMigrationRunNowService()

  const dispatch = async () => {
    try {
      await create({
        description: description.trim(),
        evoArtifactId: artifactId,
        migrationMode: PlatformMigrationMode.sameSerial,
        devices: serials.map((serialNumber) => ({ serialNumber })),
        condoId
      })
      toast.success('Migração disparada.')
    } finally {
      setConfirming(false)
      await getMigration()
    }
  }

  const header = (
    <div
      className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3"
      style={{ borderColor: theme.border.secondary }}
    >
      <span
        className="text-sm font-semibold"
        style={{ color: theme.text.primary }}
      >
        Migração dos armários para o app EVO
      </span>
      {migration ? (
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={`/migrations/platform/${migration.id}`}
            className="font-mono text-xs underline"
            style={{ color: theme.text.primary }}
          >
            {migration.publicCode}
          </Link>
          <MigrationStateBadge state={migration.migrationState} />
        </div>
      ) : (
        <StatusBadge dot tone="warning">
          não disparada
        </StatusBadge>
      )}
    </div>
  )

  const frame = (children: ReactNode) => (
    <div
      className="flex flex-col overflow-hidden rounded-lg border"
      style={{
        borderColor: theme.border.secondary,
        backgroundColor: theme.background.secondary
      }}
    >
      {header}
      <div className="flex flex-col gap-3 p-4">{children}</div>
    </div>
  )

  if (!condoId)
    return frame(
      <InfoBanner variant="warning">
        A importação não registrou o condomínio de destino, então não há como
        disparar a migração daqui. Use a tela de migrações.
      </InfoBanner>
    )

  if (migration)
    return frame(
      <>
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          {`${migration.successCount} de ${migration.itemsTotal} concluído(s) · ${migration.failedCount} falha(s) · versão ${migration.evoArtifactVersion}`}
          {active && ` · consultando a cada ${MIGRATION_REFRESH_MS / 1000}s`}
        </span>

        {migration.migrationState === PlatformMigrationState.notStarted && (
          <div>
            <Button
              label="Executar agora"
              size="sm"
              variant="outline"
              disabled={runningNow}
              onClick={async () => {
                await runNow(migration.id)
                await getMigration()
              }}
            />
          </div>
        )}

        <ItemsTable
          items={itemsPage?.data ?? []}
          loading={!itemsPage}
          retrying={retrying}
          onRetry={async (itemId) => {
            await retryItem(itemId)
            await Promise.all([getItems(), getMigration()])
          }}
        />
      </>
    )

  const excluded = notApplied?.data ?? []

  return frame(
    <>
      <span className="text-sm" style={{ color: theme.text.primary }}>
        {loadingApplied
          ? 'Buscando os armários importados...'
          : `${serials.length} armário(s) importado(s): ${serials.join(', ') || 'nenhum'}`}
      </span>

      {!!excluded.length && (
        <InfoBanner variant="warning">
          <div className="flex flex-col gap-1">
            <span>
              Ficam fora da migração os armários que não foram gravados:
            </span>
            {excluded.map((row) => (
              <span key={row.id} className="text-xs">
                {`${row.legacyRef}: ${
                  row.decision === LEGACY_IMPORT_DECISION.Skipped
                    ? 'descartado na curadoria'
                    : (row.errorMessage ?? 'não gravado')
                }`}
              </span>
            ))}
          </div>
        </InfoBanner>
      )}

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <SelectSheet
          value={artifactId}
          options={artifactOptions}
          onChange={(value) => setArtifactId(value)}
          sheetTitle="Selecionar APK do EVO"
          placeholder="Versão do EVO"
          searchPlaceholder="Buscar versão..."
          emptyText="Nenhum APK do EVO publicado"
          loading={loadingArtifacts}
        />
        <Input
          name="evo-migration-description"
          label="Descrição"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
      </div>

      <span className="text-xs" style={{ color: theme.text.opacity }}>
        Modo mesmo serial, início imediato. Para agendar ou trocar o serial, use
        a tela de migrações.
      </span>

      <div className="flex flex-wrap justify-end gap-2">
        {!confirming && (
          <Button
            label="Disparar migração"
            size="sm"
            disabled={!artifactId || !serials.length || !description.trim()}
            onClick={() => setConfirming(true)}
          />
        )}
        {confirming && (
          <>
            <Button
              label="Voltar"
              size="sm"
              variant="outline"
              disabled={creating}
              onClick={() => setConfirming(false)}
            />
            <Button
              label={`Confirmar para ${serials.length} armário(s)`}
              size="sm"
              disabled={creating}
              onClick={dispatch}
            />
          </>
        )}
      </div>
    </>
  )
}

export { EvoMigrationPanel }
