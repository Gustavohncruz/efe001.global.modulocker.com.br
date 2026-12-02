import { useNavigate } from 'react-router-dom'
import { Input, InputMask } from '@/components/form'
import { FormWrapper } from '@/components/wrappers-view'
import { SelectOwners, SelectProfiles } from '@/pages/self-storage/components'
import { brPhoneMask } from '@/constants'
import { adminInviteSchema } from '../schema'
import type { AdminFormValues } from '../../types'
import { useOriginPath } from '@/hooks/useOriginPath'

interface FormAdminProps {
  initialValues: AdminFormValues
  onSubmit: (values: AdminFormValues) => void
  loading?: boolean
  /** Exibe o select de empresa (apenas perfis com acesso, ex.: backoffice). */
  showOwner?: boolean
  /** Modo somente leitura (detalhe): campos desabilitados e sem ações. */
  readonly?: boolean
  confirmLabel?: string
}

const FormAdmin = ({
  initialValues,
  onSubmit,
  loading,
  showOwner = true,
  readonly = false,
  confirmLabel = 'Convidar'
}: FormAdminProps) => {
  const navigate = useNavigate()

  const listPath = useOriginPath('/guarda-volumes/admins')

  const handleCancel = () => navigate(listPath)

  return (
    <FormWrapper<AdminFormValues>
      initialValues={initialValues}
      validationSchema={adminInviteSchema(showOwner)}
      enableReinitialize
      onCancel={handleCancel}
      onSubmit={onSubmit}
      loading={loading}
      readonly={readonly}
      confirmLabel={confirmLabel}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
        {showOwner && (
          <div className="col-span-12">
            <SelectOwners name="owner" required disabled={readonly} />
          </div>
        )}
        <div className="col-span-12 md:col-span-8">
          <Input
            name="name"
            label="Nome"
            type="text"
            maxLength={150}
            required
            disabled={readonly}
          />
        </div>
        <div className="col-span-12 md:col-span-4">
          <SelectProfiles name="profile" required disabled={readonly} />
        </div>
        <div className="col-span-12 md:col-span-4">
          <InputMask
            name="phone"
            label="Telefone celular"
            mask={brPhoneMask}
            type="tel"
            required
            disabled={readonly}
          />
        </div>
        <div className="col-span-12 md:col-span-8">
          <Input
            name="email"
            label="E-mail"
            type="email"
            maxLength={64}
            disabled={readonly}
          />
        </div>
      </div>
    </FormWrapper>
  )
}

export { FormAdmin }
