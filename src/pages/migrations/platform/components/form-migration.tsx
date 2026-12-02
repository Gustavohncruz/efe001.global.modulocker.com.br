import { useMemo, useState } from 'react'
import { useFormikContext } from 'formik'
import dayjs from 'dayjs'
import {
  IconBrandAndroid,
  IconDevices,
  IconInfoCircle,
  IconPlus,
  IconTrash
} from '@tabler/icons-react'
import {
  DataTable,
  IconButton,
  MultiSelectSheet,
  SelectSheet,
  Segmented,
  StatusBadge,
  type DataTableColumn,
  type MultiSelectOption,
  type SegOption,
  type SelectSheetOption
} from '@/components/common'
import { Button, FormTitle, Input, Label } from '@/components/form'
import { FormWrapper } from '@/components/wrappers-view'
import { useTheme } from '@/theme'
import type { IArtifact } from '@/pages/manufacturing/types'
import type { ILegacyModulockerResponse } from '@/pages/legacy/types'
import type { ICondoModulockerResponse } from '@/pages/condominiums/types'
import {
  PlatformMigrationMode,
  type CreatePlatformMigrationPayload
} from '../../types'
import {
  buildCreatePayload,
  EVO_ARTIFACT_DEVICE_TYPE,
  filterArtifactsByDeviceType,
  missingRequirements,
  normalizeDevices,
  sortArtifactsByVersionDesc,
  type IPlatformMigrationFormDevice,
  type IPlatformMigrationFormValues,
  type ScheduleMode
} from '../helpers'
import { platformMigrationFormValidationSchema } from '../schema'
import {
  useServicesGetCondoDevices,
  useServicesGetEvoArtifacts,
  useServicesGetLegacyDevices
} from '../services'

interface FormMigrationProps {
  formSubmit: (payload: CreatePlatformMigrationPayload) => void
  loading?: boolean
  onCancel?: () => void
}

const SCHEDULE_OPTIONS: SegOption<ScheduleMode>[] = [
  { value: 'immediate', label: 'Imediato' },
  { value: 'scheduled', label: 'Agendar' }
]

const MIGRATION_MODE_OPTIONS: SegOption<PlatformMigrationMode>[] = [
  { value: PlatformMigrationMode.sameSerial, label: 'Mesmo serial' },
  { value: PlatformMigrationMode.newSerial, label: 'Novo serial' }
]

const DEVICE_PAIR_COLUMNS: DataTableColumn<IPlatformMigrationFormDevice>[] = [
  {
    id: 'serialNumber',
    header: 'Origem (parque legado)',
    cell: (device) => (
      <span className="font-mono font-semibold">{device.serialNumber}</span>
    )
  },
  {
    id: 'targetSerialNumber',
    header: 'Destino (plataforma nova)',
    cell: (device) => (
      <span className="font-mono font-semibold">
        {device.targetSerialNumber || '-'}
      </span>
    )
  }
]

const FieldError = ({ message }: { message?: string }) => {
  const { theme } = useTheme()
  if (!message) return null

  return (
    <span
      className="mt-1 block text-xs"
      style={{ color: theme.text.error ?? theme.decoration.main }}
    >
      {message}
    </span>
  )
}

const MigrationFields = () => {
  const { theme } = useTheme()
  const { values, errors, touched, setFieldValue, setFieldTouched } =
    useFormikContext<IPlatformMigrationFormValues>()

  const [devicesSheetOpen, setDevicesSheetOpen] = useState(false)
  const [pairOrigin, setPairOrigin] = useState('')
  const [pairTarget, setPairTarget] = useState('')

  const { artifactsData, loadingArtifacts } = useServicesGetEvoArtifacts()
  const { devicesData, loadingDevices } = useServicesGetLegacyDevices()
  const { condoDevicesData, loadingCondoDevices } = useServicesGetCondoDevices()

  const isNewSerial = values.migrationMode === PlatformMigrationMode.newSerial

  const artifacts = useMemo(
    () =>
      sortArtifactsByVersionDesc(
        filterArtifactsByDeviceType(artifactsData, EVO_ARTIFACT_DEVICE_TYPE)
      ),
    [artifactsData]
  )

  const artifactOptions = useMemo<SelectSheetOption[]>(
    () =>
      artifacts.map((artifact: IArtifact) => ({
        value: artifact.id,
        title: `Versão ${artifact.version}`,
        subtitle: artifact.description ?? undefined,
        meta: `sv ${artifact.securityVersion}${artifact.signed ? '' : ' · sem assinatura'}`
      })),
    [artifacts]
  )

  const deviceOptions = useMemo<MultiSelectOption[]>(
    () =>
      (devicesData ?? []).map((device: ILegacyModulockerResponse) => ({
        value: device.serialNumber,
        label: device.description
          ? `${device.description} · ${device.serialNumber}`
          : device.serialNumber
      })),
    [devicesData]
  )

  const selectedArtifact = useMemo(
    () => artifacts.find((artifact) => artifact.id === values.evoArtifactId),
    [artifacts, values.evoArtifactId]
  )

  const selectedDevices = useMemo(
    () => normalizeDevices(values.devices),
    [values.devices]
  )

  const selectedSerialNumbers = useMemo(
    () => selectedDevices.map((device) => device.serialNumber),
    [selectedDevices]
  )

  // Origem e destino já usados somem dos seletores: o par escolhido some da
  // lista em vez de virar erro depois de adicionado ao grid.
  const originOptions = useMemo<SelectSheetOption[]>(() => {
    const taken = new Set(selectedSerialNumbers)

    return (devicesData ?? [])
      .filter(
        (device: ILegacyModulockerResponse) => !taken.has(device.serialNumber)
      )
      .map((device: ILegacyModulockerResponse) => ({
        value: device.serialNumber,
        title: device.description || device.serialNumber,
        subtitle: device.description ? device.serialNumber : undefined
      }))
  }, [devicesData, selectedSerialNumbers])

  const targetOptions = useMemo<SelectSheetOption[]>(() => {
    const taken = new Set([
      ...selectedSerialNumbers,
      ...selectedDevices.map((device) => device.targetSerialNumber)
    ])

    return (condoDevicesData ?? [])
      .filter(
        (device: ICondoModulockerResponse) => !taken.has(device.serialNumber)
      )
      .map((device: ICondoModulockerResponse) => ({
        value: device.serialNumber,
        title: device.description || device.serialNumber,
        subtitle: device.description ? device.serialNumber : undefined,
        meta: device.activated ? undefined : 'não ativado',
        online: device.isOnline
      }))
  }, [condoDevicesData, selectedDevices, selectedSerialNumbers])

  const addPair = () => {
    setFieldValue('devices', [
      ...values.devices,
      { serialNumber: pairOrigin, targetSerialNumber: pairTarget }
    ])
    setFieldTouched('devices', true, false)
    setPairOrigin('')
    setPairTarget('')
  }

  const removePair = (serialNumber: string) =>
    setFieldValue(
      'devices',
      values.devices.filter((device) => device.serialNumber !== serialNumber)
    )

  const missing = useMemo(() => missingRequirements(values), [values])

  return (
    <>
      <FormTitle
        title="Identificação"
        icon={<IconInfoCircle size={20} />}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
        <div className="sm:col-span-12">
          <Input
            name="description"
            label="Descrição"
            placeholder="Ex.: piloto de migração — condomínios da zona sul"
            rows={2}
            maxLength={1000}
            required
          />
        </div>

        <div className="sm:col-span-6">
          <Label label="Início" />
          <Segmented
            value={values.scheduleMode}
            options={SCHEDULE_OPTIONS}
            onChange={(mode) => {
              setFieldValue('scheduleMode', mode)
              // Trocar para imediato descarta a data: o payload não leva initAt.
              if (mode === 'immediate') setFieldValue('initAt', '')
            }}
          />
          <span
            className="mt-1 block text-xs"
            style={{ color: theme.text.opacity }}
          >
            No modo imediato o disparo começa poucos segundos após a criação.
          </span>
        </div>

        {values.scheduleMode === 'scheduled' && (
          <div className="sm:col-span-6">
            <Input
              name="initAt"
              label="Data e Hora de Início"
              type="datetime-local"
              min={dayjs().format('YYYY-MM-DDTHH:mm')}
              required
            />
          </div>
        )}

        <div className="sm:col-span-6">
          <Label label="Identidade após migrar" />
          <Segmented
            value={values.migrationMode}
            options={MIGRATION_MODE_OPTIONS}
            onChange={(mode) => {
              setFieldValue('migrationMode', mode)
              // Os dois modos escolhem dispositivo de jeitos diferentes (lista de
              // seriais x pares origem/destino): manter a seleção deixaria itens
              // que o outro modo não sabe completar nem corrigir.
              setFieldValue('devices', [])
              setPairOrigin('')
              setPairTarget('')
            }}
          />
          <span
            className="mt-1 block text-xs"
            style={{ color: theme.text.opacity }}
          >
            {isNewSerial
              ? 'Cada tablet assume o serial do destino com que for pareado.'
              : 'O dispositivo continua com o próprio serial.'}
          </span>
        </div>
      </div>

      <FormTitle title="Pacote do EVO" icon={<IconBrandAndroid size={20} />} />
      <div>
        <SelectSheet
          value={values.evoArtifactId}
          options={artifactOptions}
          onChange={(value) => {
            setFieldValue('evoArtifactId', value)
            setFieldTouched('evoArtifactId', true, false)
          }}
          icon={<IconBrandAndroid size={18} />}
          sheetTitle="Selecionar APK do EVO"
          placeholder="Selecione o pacote que será instalado"
          searchPlaceholder="Buscar versão..."
          emptyText="Nenhum APK do EVO publicado"
          loading={loadingArtifacts}
        />
        <FieldError
          message={
            touched.evoArtifactId ? (errors.evoArtifactId as string) : undefined
          }
        />

        {selectedArtifact && (
          <div className="mt-2 flex flex-wrap gap-2">
            <StatusBadge tone="primary">
              Versão {selectedArtifact.version}
            </StatusBadge>
            <StatusBadge>
              Security version {selectedArtifact.securityVersion}
            </StatusBadge>
            <StatusBadge tone={selectedArtifact.signed ? 'success' : 'warning'}>
              {selectedArtifact.signed ? 'Assinado' : 'Sem assinatura'}
            </StatusBadge>
          </div>
        )}

        {!loadingArtifacts && !artifacts.length && (
          <span
            className="mt-2 block text-xs"
            style={{ color: theme.text.opacity }}
          >
            Publique um APK do EVO em Fabricação · Firmwares para poder criar
            uma migração.
          </span>
        )}
      </div>

      <FormTitle
        title={`Dispositivos${selectedDevices.length ? ` (${selectedDevices.length})` : ''}`}
        icon={<IconDevices size={20} />}
      />

      {isNewSerial ? (
        <div className="flex flex-col gap-3">
          <span className="text-xs" style={{ color: theme.text.opacity }}>
            Escolha a origem no parque legado e o destino na plataforma nova, e
            adicione o par. O destino precisa estar cadastrado e provisionado —
            é dele que saem as credenciais que o comando leva.
          </span>

          <div className="grid grid-cols-1 items-end gap-2 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <Label label="Origem (parque legado)" required />
              <SelectSheet
                value={pairOrigin}
                options={originOptions}
                onChange={setPairOrigin}
                icon={<IconDevices size={18} />}
                sheetTitle="Selecionar dispositivo de origem"
                placeholder="Selecione o tablet legado"
                searchPlaceholder="Buscar dispositivo..."
                emptyText={
                  loadingDevices
                    ? 'Carregando dispositivos...'
                    : 'Nenhum dispositivo legado disponível'
                }
                loading={loadingDevices}
                mono
              />
            </div>

            <div className="sm:col-span-5">
              <Label label="Destino (plataforma nova)" required />
              <SelectSheet
                value={pairTarget}
                options={targetOptions}
                onChange={setPairTarget}
                icon={<IconDevices size={18} />}
                sheetTitle="Selecionar dispositivo de destino"
                placeholder="Selecione o dispositivo de destino"
                searchPlaceholder="Buscar dispositivo..."
                emptyText={
                  loadingCondoDevices
                    ? 'Carregando dispositivos...'
                    : 'Nenhum dispositivo disponível na plataforma nova'
                }
                loading={loadingCondoDevices}
                mono
              />
            </div>

            <div className="sm:col-span-2">
              <Button
                label="Adicionar"
                variant="outline"
                fullWidth
                icon={<IconPlus size={16} />}
                disabled={!pairOrigin || !pairTarget}
                onClick={addPair}
              />
            </div>
          </div>

          <DataTable<IPlatformMigrationFormDevice>
            columns={DEVICE_PAIR_COLUMNS}
            data={selectedDevices}
            getRowKey={(device) => device.serialNumber}
            paginated={false}
            minWidth={0}
            renderRowAction={(device) => (
              <IconButton onClick={() => removePair(device.serialNumber)}>
                <IconTrash size={18} />
              </IconButton>
            )}
          />

          <FieldError
            message={touched.devices ? (errors.devices as string) : undefined}
          />
        </div>
      ) : (
        <div>
          <Label label="Dispositivos do parque legado" required />
          <Button
            label={
              selectedDevices.length
                ? `${selectedDevices.length} dispositivo(s) selecionado(s)`
                : 'Selecionar dispositivos'
            }
            variant="outline"
            fullWidth
            icon={<IconDevices size={16} />}
            onClick={() => setDevicesSheetOpen(true)}
          />
          <FieldError
            message={touched.devices ? (errors.devices as string) : undefined}
          />
          <MultiSelectSheet
            open={devicesSheetOpen}
            title="Selecionar dispositivos"
            options={deviceOptions}
            selected={selectedSerialNumbers}
            searchPlaceholder="Buscar dispositivo..."
            emptyText={
              loadingDevices
                ? 'Carregando dispositivos...'
                : 'Nenhum dispositivo legado disponível'
            }
            onClose={() => setDevicesSheetOpen(false)}
            onConfirm={(selected) => {
              setFieldValue(
                'devices',
                selected.map<IPlatformMigrationFormDevice>((serialNumber) => ({
                  serialNumber,
                  targetSerialNumber: ''
                }))
              )
              setFieldTouched('devices', true, false)
              setDevicesSheetOpen(false)
            }}
          />
        </div>
      )}

      {/* O operador está prestes a mandar um APK para tablets em campo: o que
          ainda falta fica explícito antes do botão de criar. */}
      {missing.length > 0 && (
        <span
          className="text-xs"
          style={{ color: theme.text.warning ?? theme.decoration.main }}
        >
          Falta preencher: {missing.join(', ')}.
        </span>
      )}
    </>
  )
}

const FormMigration = ({
  formSubmit,
  loading,
  onCancel
}: FormMigrationProps) => {
  const initialValues: IPlatformMigrationFormValues = {
    description: '',
    scheduleMode: 'immediate',
    migrationMode: PlatformMigrationMode.sameSerial,
    initAt: '',
    evoArtifactId: '',
    devices: []
  }

  return (
    <FormWrapper<IPlatformMigrationFormValues>
      initialValues={initialValues}
      validationSchema={platformMigrationFormValidationSchema}
      onCancel={onCancel}
      confirmLabel="Criar migração"
      loading={loading}
      onSubmit={(values) => formSubmit(buildCreatePayload(values))}
    >
      <MigrationFields />
    </FormWrapper>
  )
}

export { FormMigration }
