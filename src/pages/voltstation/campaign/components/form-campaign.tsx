import { useEffect, useMemo, useRef, useState, type FC } from 'react'
import { useNavigate } from 'react-router-dom'
import { useFormikContext } from 'formik'
import { IconX } from '@tabler/icons-react'
import { Input, InputMask, Select, DatePicker } from '@/components/form'
import { FormWrapper } from '@/components/wrappers-view'
import { useTheme } from '@/theme'
import { useLoginStore } from '@/store'
import type { IVoltsCampaignFormValues } from '../../types'
import {
  useServicesGetVoltsDevicesList,
  useServicesGetVoltsFilesList,
  useServicesGetVoltsOwnersList,
  useServicesVoltsZipcode
} from '../services'
import { campaignSchema } from '../schema'

interface FormCampaignProps {
  initialValues: IVoltsCampaignFormValues
  onSubmit: (values: IVoltsCampaignFormValues) => void
  onDirtyChange?: (dirty: boolean) => void
  onCancel?: () => void
  loading?: boolean
  confirmLabel?: string
}

type AddressField = 'rua' | 'bairro' | 'cidade' | 'uf' | 'pais'

const CEP_TO_FIELD: Record<string, AddressField> = {
  street: 'rua',
  neighborhood: 'bairro',
  city: 'cidade',
  uf: 'uf'
}

const SectionTitle: FC<{ children: string }> = ({ children }) => {
  const { theme } = useTheme()
  return (
    <>
      <div className="flex flex-col gap-2">
        <h3
          className="text-sm font-semibold uppercase"
          style={{ color: theme.decoration.main }}
        >
          {children}
        </h3>
        <hr style={{ borderColor: theme.border.secondary }} />
      </div>
    </>
  )
}

interface SelectedOption {
  value: string
  label: string
}

const SelectedItems: FC<{
  items: SelectedOption[]
  emptyText: string
  onRemove: (value: string) => void
}> = ({ items, emptyText, onRemove }) => {
  const { theme } = useTheme()

  if (!items.length) {
    return (
      <span className="text-xs" style={{ color: theme.text.opacity }}>
        {emptyText}
      </span>
    )
  }

  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <span
          key={item.value}
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium"
          style={{
            backgroundColor: theme.background.tooggle,
            color: theme.black
          }}
        >
          {item.label}
          <button
            type="button"
            aria-label={`Remover ${item.label}`}
            onClick={() => onRemove(item.value)}
            className="flex cursor-pointer items-center"
          >
            <IconX size={14} style={{ color: theme.black }} />
          </button>
        </span>
      ))}
    </div>
  )
}

/**
 * Preenche rua/bairro/cidade/UF a partir do CEP e trava os campos que vieram da
 * consulta — o backend rejeita endereço divergente do CEP informado. Apagar o CEP
 * limpa e reabilita tudo.
 */
const AddressFields = () => {
  const { values, setFieldValue } = useFormikContext<IVoltsCampaignFormValues>()
  const { getCepInfo, loadingCep } = useServicesVoltsZipcode()

  const [lockedFields, setLockedFields] = useState<AddressField[]>([])
  const lastFetched = useRef('')

  useEffect(() => {
    const digits = (values.cep || '').replace(/\D/g, '')

    if (!digits.length) {
      if (!lastFetched.current) return
      lastFetched.current = ''
      setLockedFields([])
      ;(['rua', 'bairro', 'cidade', 'uf', 'pais'] as AddressField[]).forEach(
        (field) => setFieldValue(field, '')
      )
      setFieldValue('numero', '')
      setFieldValue('complemento', '')
      return
    }

    if (digits.length !== 8 || digits === lastFetched.current) return

    lastFetched.current = digits

    const timer = setTimeout(async () => {
      try {
        const info = await getCepInfo(digits)
        if (!info?.city) return

        const filled: AddressField[] = []

        Object.entries(CEP_TO_FIELD).forEach(([key, field]) => {
          const value = info[key as keyof typeof info]
          if (!value) return
          setFieldValue(field, value)
          filled.push(field)
        })

        setFieldValue('pais', 'Brasil')
        setLockedFields([...filled, 'pais'])
      } catch {
        /* CEP inválido — mantém o endereço como está */
      }
    }, 1000)

    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values.cep])

  const isLocked = (field: AddressField) => lockedFields.includes(field)

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
      <div className="md:col-span-4">
        <InputMask
          name="cep"
          label="CEP"
          mask="99999-999"
          placeholder="99999-999"
          disabled={loadingCep}
        />
      </div>
      <div className="md:col-span-8">
        <Input
          name="rua"
          label="Rua"
          type="text"
          maxLength={100}
          disabled={isLocked('rua')}
        />
      </div>
      <div className="md:col-span-4">
        <Input name="numero" label="Número" type="text" maxLength={10} />
      </div>
      <div className="md:col-span-8">
        <Input
          name="complemento"
          label="Complemento"
          type="text"
          maxLength={100}
        />
      </div>
      <div className="md:col-span-6">
        <Input
          name="bairro"
          label="Bairro"
          type="text"
          maxLength={100}
          disabled={isLocked('bairro')}
        />
      </div>
      <div className="md:col-span-6">
        <Input
          name="cidade"
          label="Cidade"
          type="text"
          maxLength={100}
          disabled={isLocked('cidade')}
        />
      </div>
      <div className="md:col-span-6">
        <Input
          name="uf"
          label="Estado"
          type="text"
          maxLength={50}
          disabled={isLocked('uf')}
        />
      </div>
      <div className="md:col-span-6">
        <Input
          name="pais"
          label="País"
          type="text"
          maxLength={50}
          disabled={isLocked('pais')}
        />
      </div>
    </div>
  )
}

const DirtyWatcher = ({ onChange }: { onChange: (dirty: boolean) => void }) => {
  const { dirty } = useFormikContext<IVoltsCampaignFormValues>()

  useEffect(() => {
    onChange(dirty)
  }, [dirty, onChange])

  return null
}

const CampaignFormFields = ({ isBackoffice }: { isBackoffice: boolean }) => {
  const { values, setFieldValue } = useFormikContext<IVoltsCampaignFormValues>()

  const { ownersData, loadingOwners } = useServicesGetVoltsOwnersList()
  const { devicesData, loadingDevices } = useServicesGetVoltsDevicesList()
  const { filesData, loadingFiles } = useServicesGetVoltsFilesList()

  const ownerOptions = useMemo(
    () =>
      (ownersData ?? []).map((owner: { id: string; name: string }) => ({
        value: owner.id,
        label: owner.name
      })),
    [ownersData]
  )

  const deviceOptions = useMemo(() => {
    const list = devicesData ?? []
    const filtered =
      isBackoffice && values.ownerId
        ? list.filter(
            (device: { ownerId: string }) => device.ownerId === values.ownerId
          )
        : isBackoffice
          ? []
          : list
    return filtered.map(
      (device: {
        id: string
        serialNumber: string
        description?: string
        vsc?: string
      }) => ({
        value: device.id,
        label: device.serialNumber,
        description:
          [device.vsc, device.description].filter(Boolean).join(' · ') ||
          undefined
      })
    )
  }, [devicesData, isBackoffice, values.ownerId])

  const fileOptions = useMemo(() => {
    const list = filesData ?? []
    const filtered =
      isBackoffice && values.ownerId
        ? list.filter(
            (file: { owner?: { id: string } }) =>
              file.owner?.id === values.ownerId
          )
        : isBackoffice
          ? []
          : list
    return filtered.map(
      (file: {
        id: string
        metadata: { description: string; originalName: string; size: number }
      }) => ({
        value: file.id,
        label: file.metadata?.description || file.metadata?.originalName,
        description:
          [
            file.metadata?.size
              ? `${(file.metadata.size / (1024 * 1024)).toFixed(2)} MB`
              : '',
            file.metadata?.originalName
          ]
            .filter(Boolean)
            .join(' · ') || undefined
      })
    )
  }, [filesData, isBackoffice, values.ownerId])

  const selectedFiles = useMemo(
    () =>
      fileOptions.filter(
        (option: SelectedOption) => option.value === values.media
      ),
    [fileOptions, values.media]
  )

  const selectedDevices = useMemo(
    () =>
      deviceOptions.filter((option: SelectedOption) =>
        (values.devices ?? []).includes(option.value)
      ),
    [deviceOptions, values.devices]
  )

  const handleRemoveDevice = (value: string) => {
    setFieldValue(
      'devices',
      (values.devices ?? []).filter((id) => id !== value)
    )
  }

  // Ao trocar o administrador (backoffice), limpa mídia/dispositivos que
  // pertenciam ao administrador anterior. Só reseta ao sair de um administrador
  // já selecionado — a hidratação inicial (vazio -> administrador da campanha
  // via enableReinitialize) preserva os valores carregados na edição.
  const previousOwner = useRef(values.ownerId)
  useEffect(() => {
    if (!isBackoffice) return
    if (previousOwner.current === values.ownerId) return
    const hadPreviousOwner = Boolean(previousOwner.current)
    previousOwner.current = values.ownerId
    if (hadPreviousOwner) {
      setFieldValue('media', '')
      setFieldValue('devices', [])
    }
  }, [isBackoffice, values.ownerId, setFieldValue])

  return (
    <>
      <SectionTitle>Informações Básicas</SectionTitle>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        {isBackoffice && (
          <div className="md:col-span-12">
            <Select
              name="ownerId"
              label="Administrador"
              placeholder="Selecione o administrador"
              options={ownerOptions}
              loading={loadingOwners}
              searchable
              required
            />
          </div>
        )}
        <div className="md:col-span-8">
          <Input
            name="description"
            label="Descrição"
            type="text"
            maxLength={100}
            required
          />
        </div>
        <div className="md:col-span-4">
          <DatePicker
            name="startedAt"
            label="Data de Início da Campanha"
            required
          />
        </div>
      </div>

      <SectionTitle>Arquivo de Mídia</SectionTitle>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        <div className="md:col-span-12">
          <Select
            name="media"
            label="Arquivo"
            placeholder="Selecione o arquivo de mídia"
            options={fileOptions}
            loading={loadingFiles}
            searchable
            required
          />
        </div>
        <div className="md:col-span-12">
          <SelectedItems
            items={selectedFiles}
            emptyText="Nenhum arquivo selecionado"
            onRemove={() => setFieldValue('media', '')}
          />
        </div>
      </div>

      <SectionTitle>Dispositivos</SectionTitle>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        <div className="md:col-span-12">
          <Select
            name="devices"
            label="Dispositivos"
            placeholder="Selecione os dispositivos"
            options={deviceOptions}
            loading={loadingDevices}
            searchable
            multiple
          />
        </div>
        <div className="md:col-span-12">
          <SelectedItems
            items={selectedDevices}
            emptyText="Nenhum dispositivo selecionado"
            onRemove={handleRemoveDevice}
          />
        </div>
      </div>

      <SectionTitle>Endereço</SectionTitle>
      <AddressFields />
    </>
  )
}

const FormCampaign = ({
  initialValues,
  onSubmit,
  onDirtyChange,
  onCancel,
  loading = false,
  confirmLabel = 'Enviar'
}: FormCampaignProps) => {
  const navigate = useNavigate()
  const { currentAccount } = useLoginStore()

  const isBackoffice = currentAccount?.type === 'backoffice'

  return (
    <FormWrapper
      initialValues={initialValues}
      validationSchema={campaignSchema(isBackoffice)}
      enableReinitialize
      onSubmit={(values) => onSubmit(values as IVoltsCampaignFormValues)}
      onCancel={onCancel ?? (() => navigate(-1))}
      confirmLabel={confirmLabel}
      loading={loading}
    >
      <CampaignFormFields isBackoffice={isBackoffice} />
      {onDirtyChange && <DirtyWatcher onChange={onDirtyChange} />}
    </FormWrapper>
  )
}

export { FormCampaign }
