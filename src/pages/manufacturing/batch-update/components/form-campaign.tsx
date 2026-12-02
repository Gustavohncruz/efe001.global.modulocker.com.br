import { useMemo, useState } from 'react'
import { useFormikContext } from 'formik'
import dayjs from 'dayjs'
import {
  IconArchive,
  IconDevices,
  IconInfoCircle
} from '@tabler/icons-react'
import {
  MultiSelectSheet,
  SelectSheet,
  type MultiSelectOption,
  type SelectSheetGroup,
  type SelectSheetOption
} from '@/components/common'
import { Button, FieldError, FormTitle, Input, Label } from '@/components/form'
import { FormWrapper } from '@/components/wrappers-view'
import { useTheme } from '@/theme'
import {
  CAMPAIGN_DEVICE_TYPE_ORDER,
  artifactDeviceTypeLabel,
  artifactKindLabel,
  isCampaignArtifactKind,
  type CreateCampaignPayload,
  type IArtifact,
  type ICampaignTargetOption
} from '../../types'
import { campaignFormValidationSchema } from '../schema'
import {
  useServicesCampaignTargets,
  useServicesGetArtifacts
} from '../services'

export interface ICampaignFormValues {
  artifactId: string
  description: string
  initAt: string
  devices: string[]
}

interface FormCampaignProps {
  formSubmit: (values: CreateCampaignPayload) => void
  loading?: boolean
  onCancel?: () => void
}

const CampaignFields = () => {
  const { theme } = useTheme()
  const { values, errors, touched, setFieldValue, setFieldTouched } =
    useFormikContext<ICampaignFormValues>()

  const [devicesSheetOpen, setDevicesSheetOpen] = useState(false)
  // Tipo escolhido nas pílulas do picker de artefato. Fica memorizado: a lista
  // de dispositivos seguinte já chega restrita ao parque daquele tipo.
  const [deviceTypeFilter, setDeviceTypeFilter] = useState<string>()

  const { artifactsData, loadingArtifacts } = useServicesGetArtifacts({
    limit: 200,
    offset: 0
  })

  const selectedArtifact = useMemo(
    () =>
      (artifactsData ?? []).find(
        (artifact: IArtifact) => artifact.id === values.artifactId
      ),
    [artifactsData, values.artifactId]
  )

  const targetDeviceType = deviceTypeFilter ?? selectedArtifact?.deviceType

  const campaignArtifacts = useMemo<IArtifact[]>(
    () =>
      (artifactsData ?? []).filter((artifact: IArtifact) =>
        isCampaignArtifactKind(artifact.kind)
      ),
    [artifactsData]
  )

  const { targetsData, loadingTargets } =
    useServicesCampaignTargets(targetDeviceType)

  const artifactOptions = useMemo<SelectSheetOption[]>(
    () =>
      campaignArtifacts.map((artifact: IArtifact) => ({
        value: artifact.id,
        title: `${artifactKindLabel(artifact.kind)} · ${artifact.version}`,
        subtitle: artifact.deviceType
          ? `Tipo: ${artifactDeviceTypeLabel(artifact.deviceType)}`
          : undefined,
        meta: `sv ${artifact.securityVersion}`,
        group: artifact.deviceType ?? undefined
      })),
    [campaignArtifacts]
  )

  // Os tipos vêm do catálogo canônico, não da página carregada: derivar da
  // lista esconderia o tipo que ainda não tem artefato publicado. Um tipo só do
  // backend entra no fim, para não sumir com o artefato que existe.
  const deviceTypeGroups = useMemo<SelectSheetGroup[]>(() => {
    const known = new Set<string>(CAMPAIGN_DEVICE_TYPE_ORDER)
    const extras = new Set<string>()

    campaignArtifacts.forEach((artifact: IArtifact) => {
      if (artifact.deviceType && !known.has(artifact.deviceType))
        extras.add(artifact.deviceType)
    })

    return [...CAMPAIGN_DEVICE_TYPE_ORDER, ...Array.from(extras).sort()].map(
      (type) => ({ value: type, label: artifactDeviceTypeLabel(type) })
    )
  }, [campaignArtifacts])

  const deviceOptions = useMemo<MultiSelectOption[]>(
    () =>
      targetsData.map((target: ICampaignTargetOption) => ({
        value: target.serialNumber,
        label: `${target.label} · ${target.serialNumber}`
      })),
    [targetsData]
  )

  const onArtifactChange = (artifactId: string) => {
    setFieldValue('artifactId', artifactId)
    setFieldTouched('artifactId', true, false)

    // Escolher o artefato também memoriza o tipo — dá no mesmo ter clicado na
    // pílula, e a lista de dispositivos chega restrita de qualquer forma.
    const artifact = (artifactsData ?? []).find(
      (item: IArtifact) => item.id === artifactId
    )
    if (artifact?.deviceType) setDeviceTypeFilter(artifact.deviceType)

    // O parque muda junto com o tipo: manter alvos de outro inventário criaria
    // uma campanha com seriais que o artefato novo não atende.
    setFieldValue('devices', [])
  }

  return (
    <>
      <FormTitle
        title="Informações Básicas"
        icon={<IconInfoCircle size={20} />}
      />
      <Input
        name="description"
        label="Descrição"
        placeholder="Descreva a campanha"
        rows={2}
        maxLength={1000}
        required
      />
      <div>
        <Input
          name="initAt"
          label="Data e Hora de Início"
          type="datetime-local"
          min={dayjs().format('YYYY-MM-DDTHH:mm')}
          placeholder="Imediato (deixe vazio)"
        />
        <span
          className="mt-1 block text-xs"
          style={{ color: theme.text.opacity }}
        >
          Deixe vazio para iniciar imediatamente.
        </span>
      </div>

      <FormTitle
        title="Artefato (firmware/apk)"
        icon={<IconArchive size={20} />}
      />
      <div>
        <SelectSheet
          value={values.artifactId}
          options={artifactOptions}
          onChange={onArtifactChange}
          groups={deviceTypeGroups}
          activeGroup={deviceTypeFilter}
          onGroupChange={setDeviceTypeFilter}
          icon={<IconArchive size={18} />}
          sheetTitle="Selecionar artefato"
          placeholder="Selecione o artefato"
          searchPlaceholder="Buscar artefato..."
          loading={loadingArtifacts}
        />
        <FieldError
          message={
            touched.artifactId ? (errors.artifactId as string) : undefined
          }
        />
      </div>

      <FormTitle
        title={`Dispositivos${values.devices.length ? ` (${values.devices.length})` : ''}`}
        icon={<IconDevices size={20} />}
      />
      <div>
        <Label label="Dispositivos" required />
        <Button
          label={
            values.devices.length
              ? `${values.devices.length} dispositivo(s) selecionado(s)`
              : 'Selecionar dispositivos'
          }
          variant="outline"
          fullWidth
          icon={<IconDevices size={16} />}
          disabled={!targetDeviceType}
          onClick={() => setDevicesSheetOpen(true)}
        />
        <span
          className="mt-1 block text-xs"
          style={{ color: theme.text.opacity }}
        >
          {targetDeviceType
            ? `Parque: ${artifactDeviceTypeLabel(targetDeviceType)}`
            : 'Selecione o artefato primeiro.'}
        </span>
        <FieldError
          message={touched.devices ? (errors.devices as string) : undefined}
        />
        <MultiSelectSheet
          open={devicesSheetOpen}
          title={`Selecionar dispositivos · ${artifactDeviceTypeLabel(targetDeviceType)}`}
          options={deviceOptions}
          selected={values.devices}
          searchPlaceholder="Buscar dispositivo..."
          emptyText={
            loadingTargets
              ? 'Carregando dispositivos...'
              : 'Nenhum dispositivo encontrado'
          }
          onClose={() => setDevicesSheetOpen(false)}
          onConfirm={(selected) => {
            setFieldValue('devices', selected)
            setFieldTouched('devices', true, false)
            setDevicesSheetOpen(false)
          }}
        />
      </div>
    </>
  )
}

const FormCampaign = ({ formSubmit, loading, onCancel }: FormCampaignProps) => {
  const initialValues: ICampaignFormValues = {
    artifactId: '',
    description: '',
    initAt: '',
    devices: []
  }

  return (
    <FormWrapper<ICampaignFormValues>
      initialValues={initialValues}
      validationSchema={campaignFormValidationSchema}
      onCancel={onCancel}
      confirmLabel="Criar campanha"
      loading={loading}
      onSubmit={(values) =>
        formSubmit({
          artifactId: values.artifactId,
          description: values.description.trim(),
          initAt: values.initAt
            ? dayjs(values.initAt).toISOString()
            : undefined,
          devices: values.devices
        })
      }
    >
      <CampaignFields />
    </FormWrapper>
  )
}

export { FormCampaign }
