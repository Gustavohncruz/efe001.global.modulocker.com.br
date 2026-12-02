import { useNavigate } from 'react-router-dom'
import { IconDeviceMobile, IconHeadset } from '@tabler/icons-react'
import {
  FormTitle,
  InputMask,
  InputPhone,
  Select,
  Switch
} from '@/components/form'
import { FormWrapper } from '@/components/wrappers-view'
import { cnpjMask } from '@/constants'
import { useTheme } from '@/theme'
import type { IAgentPhoneFormValues } from '../../types'
import { condoPhoneValidationSchema } from '../schema'
import { useAgentProfileOptions } from '../services'
import { useOriginPath } from '@/hooks/useOriginPath'

interface FormCondoPhoneProps {
  initialValues: IAgentPhoneFormValues
  onSubmit: (values: IAgentPhoneFormValues) => void
  loading?: boolean
}

const FormCondoPhone = ({
  initialValues,
  onSubmit,
  loading,
}: FormCondoPhoneProps) => {
  const navigate = useNavigate()
  const { theme } = useTheme()

  const { profileOptions, loadingProfiles } = useAgentProfileOptions()

  const agentsPath = useOriginPath(`/condominiums/condominiums/agents/${initialValues.condos}`)

  return (
    <FormWrapper<IAgentPhoneFormValues>
      initialValues={initialValues}
      validationSchema={condoPhoneValidationSchema}
      enableReinitialize
      loading={loading}
      confirmLabel="Adicionar"
      onCancel={() => navigate(agentsPath)}
      onSubmit={onSubmit}
    >
      <div className="flex w-full flex-col gap-4">
        <InputPhone name="phone" label="Telefone" />

        <Select
          name="profileId"
          label="Perfil"
          options={profileOptions}
          required
          searchable
          loading={loadingProfiles}
        />

        <InputMask name="document" label="CNPJ" mask={cnpjMask} />

        <FormTitle
          title="Permissões do Telefone"
          icon={<IconHeadset size={20} />}
        />

        <div className="flex items-center gap-2">
          <IconHeadset size={18} style={{ color: theme.text.opacity }} />
          <Switch name="canUseSupport" label="Acesso ao Suporte" />
        </div>

        <div className="flex items-center gap-2">
          <IconDeviceMobile size={18} style={{ color: theme.text.opacity }} />
          <Switch name="useManagementApp" label="App Gestão" />
        </div>
      </div>
    </FormWrapper>
  )
}

export { FormCondoPhone }
