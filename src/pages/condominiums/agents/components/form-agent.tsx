import { useNavigate } from 'react-router-dom'
import { useFormikContext } from 'formik'
import {
  IconDeviceMobile,
  IconHeadset,
  IconShieldCog
} from '@tabler/icons-react'
import {
  FormTitle,
  Input,
  InputMask,
  InputPhone,
  Select,
  Switch
} from '@/components/form'
import { FormWrapper } from '@/components/wrappers-view'
import { cnpjMask, cpfMask } from '@/constants'
import { useTheme } from '@/theme'
import { useAgentAccess } from '../hooks'
import type { IAgentFormValues } from '../../types'
import { agentsValidationSchema } from '../schema'
import { useAgentProfileOptions } from '../services'
import {
  useServicesCondoAdmin,
  useServicesCondoContext
} from '../../helpers/condo-context'
import { useOriginPath } from '@/hooks/useOriginPath'

interface AgentFieldsProps {
  condoOptions: { value: string; label: string }[]
  profileOptions: { value: string; label: string }[]
  adminId?: string
  isBackoffice: boolean
  lockMasterAdmin: boolean
  loadingAdmin: boolean
  loadingCondoName: boolean
  loadingProfiles: boolean
}

const AgentFields = ({
  condoOptions,
  profileOptions,
  adminId,
  isBackoffice,
  lockMasterAdmin,
  loadingAdmin,
  loadingCondoName,
  loadingProfiles
}: AgentFieldsProps) => {
  const { theme } = useTheme()
  const { values, setFieldValue } = useFormikContext<IAgentFormValues>()

  const canBeMasterAdmin = !values.id && !adminId
  const isMasterAdminEdit =
    Boolean(values.id) && Boolean(values.masterAdmin) && !isBackoffice

  const docMask = values.docType === 'CPF' ? cpfMask : cnpjMask
  const docTypeOptions = values.masterAdmin
    ? [{ value: 'CPF', label: 'CPF' }]
    : [
        { value: 'CPF', label: 'CPF' },
        { value: 'CNPJ', label: 'CNPJ' }
      ]

  const switchesDisabled = values.masterAdmin || isMasterAdminEdit

  const handleMasterAdminToggle = () => {
    const next = !values.masterAdmin
    setFieldValue('masterAdmin', next)
    if (next) {
      if (values.docType === 'CNPJ') {
        setFieldValue('docType', 'CPF')
        setFieldValue('document', '')
      }
      setFieldValue('useManagementApp', true)
      setFieldValue('canUseSupport', true)
    }
  }

  const renderToggle = (
    field: 'canUseSupport' | 'useManagementApp',
    disabled: boolean
  ) => (
    <span
      className={
        disabled ? 'pointer-events-none inline-flex opacity-50' : 'inline-flex'
      }
    >
      <Switch
        checked={values[field]}
        onCheck={() => !disabled && setFieldValue(field, !values[field])}
      />
    </span>
  )

  return (
    <div className="flex w-full flex-col gap-4">
      {isMasterAdminEdit && (
        <div className="flex items-center gap-2">
          <IconShieldCog size={22} style={{ color: theme.decoration.main }} />
          <span
            className="font-semibold uppercase"
            style={{ color: theme.text.secondary }}
          >
            Agente Administrador
          </span>
        </div>
      )}

      {canBeMasterAdmin && !loadingAdmin && (
        <div className="flex items-center gap-2">
          <IconShieldCog size={22} style={{ color: theme.decoration.main }} />
          <span
            className={
              lockMasterAdmin
                ? 'pointer-events-none inline-flex opacity-50'
                : 'inline-flex'
            }
          >
            <Switch
              checked={values.masterAdmin}
              onCheck={() => !lockMasterAdmin && handleMasterAdminToggle()}
              label="Agente Administrador"
            />
          </span>
        </div>
      )}

      <div className="grid grid-cols-12 gap-3">
        <div className="col-span-12">
          <Select
            name="condos"
            label="Condomínio"
            options={condoOptions}
            disabled
            loading={loadingCondoName}
          />
        </div>
        <div className="col-span-12">
          <Input
            name="name"
            label="Nome"
            type="text"
            maxLength={120}
            disabled={isMasterAdminEdit}
          />
        </div>
        <div className="col-span-12 md:col-span-6">
          <InputPhone
            name="phone"
            label="Telefone"
            disabled={Boolean(values.id)}
          />
        </div>
        <div className="col-span-12 md:col-span-6">
          <Select
            name="profileId"
            label="Função"
            options={profileOptions}
            required
            searchable
            disabled={isMasterAdminEdit}
            loading={loadingProfiles}
          />
        </div>
        <div className="col-span-12 md:col-span-6">
          <Select
            name="docType"
            label="Tipo de Documento"
            options={docTypeOptions}
            disabled={isMasterAdminEdit}
          />
        </div>
        <div className="col-span-12 md:col-span-6">
          <InputMask
            name="document"
            label="Documento"
            mask={docMask}
            disabled={isMasterAdminEdit}
          />
        </div>
      </div>

      {values.docType === 'CPF' && (
        <InputMask name="companyCnpj" label="CNPJ da Empresa" mask={cnpjMask} />
      )}

      <Input name="company" label="Empresa" type="text" maxLength={120} />

      <FormTitle title="Detalhes do Agente" icon={<IconHeadset size={20} />} />

      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-sm">
          <IconHeadset size={18} style={{ color: theme.text.opacity }} />
          <span style={{ color: theme.text.primary }}>Acesso ao Suporte</span>
        </span>
        {renderToggle('canUseSupport', switchesDisabled)}
      </div>

      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-sm">
          <IconDeviceMobile size={18} style={{ color: theme.text.opacity }} />
          <span style={{ color: theme.text.primary }}>App Gestão</span>
        </span>
        {renderToggle('useManagementApp', switchesDisabled)}
      </div>
    </div>
  )
}

interface FormAgentProps {
  initialValues: IAgentFormValues
  onSubmit: (values: IAgentFormValues) => void
  condoId: string
  loading?: boolean
}

const FormAgent = ({
  initialValues,
  onSubmit,
  condoId,
  loading
}: FormAgentProps) => {
  const navigate = useNavigate()

  const agentsPath = useOriginPath(
    `/condominiums/condominiums/agents/${condoId}`
  )

  const { isBackoffice, isSupport } = useAgentAccess()

  const lockMasterAdmin = Boolean(isSupport) && !initialValues.id
  const formValues: IAgentFormValues = lockMasterAdmin
    ? {
        ...initialValues,
        docType: 'CPF',
        document:
          initialValues.docType === 'CNPJ' ? '' : initialValues.document,
        masterAdmin: true,
        useManagementApp: true,
        canUseSupport: true
      }
    : initialValues

  const { adminData, loadingAdmin } = useServicesCondoAdmin(condoId)
  const { condoName, loadingCondo: loadingCondoName } =
    useServicesCondoContext(condoId)
  const { profileOptions, loadingProfiles } = useAgentProfileOptions()

  const condoOptions = [{ value: condoId, label: condoName }]

  return (
    <FormWrapper<IAgentFormValues>
      initialValues={formValues}
      validationSchema={agentsValidationSchema}
      enableReinitialize
      loading={loading || loadingAdmin}
      confirmLabel={initialValues.id ? 'Salvar' : 'Adicionar'}
      onCancel={() => navigate(agentsPath)}
      onSubmit={onSubmit}
    >
      <AgentFields
        condoOptions={condoOptions}
        profileOptions={profileOptions}
        adminId={adminData?.id}
        isBackoffice={Boolean(isBackoffice)}
        lockMasterAdmin={lockMasterAdmin}
        loadingAdmin={loadingAdmin}
        loadingCondoName={loadingCondoName}
        loadingProfiles={loadingProfiles}
      />
    </FormWrapper>
  )
}

export { FormAgent }
