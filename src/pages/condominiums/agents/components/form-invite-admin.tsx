import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useFormikContext } from 'formik'
import {
  IconDeviceMobile,
  IconHeadset,
  IconShieldCog,
} from '@tabler/icons-react'
import {
  FormTitle,
  Input,
  InputMask,
  InputPhone,
  Select,
  Switch,
} from '@/components/form'
import { FormWrapper } from '@/components/wrappers-view'
import { cnpjMask, cpfMask } from '@/constants'
import { useTheme } from '@/theme'
import type { IAgentFormValues } from '../../types'
import { agentsValidationSchema } from '../schema'
import { useAgentProfileOptions } from '../services'
import { useServicesCondoContext } from '../../helpers/condo-context'
import { useAgentAccess } from '../hooks'
import { useOriginPath } from '@/hooks/useOriginPath'

/** Switch sempre ativo e somente leitura (regras fixas do convite de admin). */
const LockedOnSwitch = ({ label, icon }: { label: string; icon: ReactNode }) => {
  const { theme } = useTheme()
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="flex items-center gap-2 text-sm">
        {icon}
        <span style={{ color: theme.text.primary }}>{label}</span>
      </span>
      <span className="pointer-events-none inline-flex opacity-50">
        <Switch checked onCheck={() => {}} />
      </span>
    </div>
  )
}

const InviteAdminFields = ({
  condoOptions,
  profileOptions,
  loadingCondoName,
  loadingProfiles,
}: {
  condoOptions: { value: string; label: string }[]
  profileOptions: { value: string; label: string }[]
  loadingCondoName: boolean
  loadingProfiles: boolean
}) => {
  const { theme } = useTheme()
  const { values } = useFormikContext<IAgentFormValues>()

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex items-center gap-2">
        <IconShieldCog size={22} style={{ color: theme.decoration.main }} />
        <span
          className="font-semibold uppercase"
          style={{ color: theme.text.secondary }}
        >
          Agente Administrador
        </span>
      </div>

      <Select
        name="condos"
        label="Condomínio"
        options={condoOptions}
        disabled
        loading={loadingCondoName}
      />
      <Input name="name" label="Nome" type="text" maxLength={120} />
      <InputPhone name="phone" label="Telefone" />
      <Select
        name="docType"
        label="Tipo de Documento"
        options={[{ value: 'CPF', label: 'CPF' }]}
        disabled
      />
      <InputMask name="document" label="Documento" mask={cpfMask} />
      <Select
        name="profileId"
        label="Função"
        options={profileOptions}
        required
        searchable
        loading={loadingProfiles}
      />
      {values.docType === 'CPF' && (
        <InputMask name="companyCnpj" label="CNPJ da Empresa" mask={cnpjMask} />
      )}
      <Input name="company" label="Empresa" type="text" maxLength={120} />

      <FormTitle title="Detalhes do Agente" icon={<IconHeadset size={20} />} />

      <LockedOnSwitch
        label="Acesso ao Suporte"
        icon={<IconHeadset size={18} style={{ color: theme.text.opacity }} />}
      />
      <LockedOnSwitch
        label="App Gestão"
        icon={
          <IconDeviceMobile size={18} style={{ color: theme.text.opacity }} />
        }
      />
    </div>
  )
}

interface FormInviteAdminProps {
  initialValues: IAgentFormValues
  onSubmit: (values: IAgentFormValues) => void
  condoId: string
  loading?: boolean
}

const FormInviteAdmin = ({
  initialValues,
  onSubmit,
  condoId,
  loading,
}: FormInviteAdminProps) => {
  const navigate = useNavigate()

  const changeAdminPath = useOriginPath(
    `/condominiums/condominiums/agents/change-admin/${condoId}`
  )

  const { isSupport } = useAgentAccess()

  const formValues: IAgentFormValues =
    isSupport && !initialValues.id
      ? {
          ...initialValues,
          docType: 'CPF',
          document:
            initialValues.docType === 'CNPJ' ? '' : initialValues.document,
          masterAdmin: true,
          useManagementApp: true,
          canUseSupport: true,
        }
      : initialValues

  const { condoName, loadingCondo: loadingCondoName } =
    useServicesCondoContext(condoId)
  const { profileOptions, loadingProfiles } = useAgentProfileOptions()

  const condoOptions = [{ value: condoId, label: condoName }]

  return (
    <FormWrapper<IAgentFormValues>
      initialValues={formValues}
      validationSchema={agentsValidationSchema}
      enableReinitialize
      loading={loading}
      confirmLabel="Adicionar"
      onCancel={() => navigate(changeAdminPath)}
      onSubmit={onSubmit}
    >
      <InviteAdminFields
        condoOptions={condoOptions}
        profileOptions={profileOptions}
        loadingCondoName={loadingCondoName}
        loadingProfiles={loadingProfiles}
      />
    </FormWrapper>
  )
}

export { FormInviteAdmin }
