import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useFormikContext } from 'formik'
import { IconEdit, IconPlus } from '@tabler/icons-react'
import { Select } from '@/components/form'
import { IconButton, Tooltip } from '@/components/common'
import { FormWrapper } from '@/components/wrappers-view'
import { useTheme } from '@/theme'
import { formatCNPJ, formatPhone } from '@/utils'
import { contractOwnerStepSchema } from '../schema'
import { useGetContractOwnersService } from '../services'
import type { IContractOwnerPayer } from '../../types'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

interface FormOwnerStepProps {
  initialOwnerId: string
  onSubmit: (ownerId: string) => void
}

const SelectedData = ({ title, value }: { title: string; value: string }) => {
  const { theme } = useTheme()
  return (
    <div className="flex flex-col gap-0.5">
      <span
        className="text-xs uppercase font-semibold"
        style={{ color: theme.text.secondary }}
      >
        {title}
      </span>
      <span className="text-md" style={{ color: theme.text.primary }}>
        {value || '-'}
      </span>
    </div>
  )
}

const OwnerDetails = ({ owners }: { owners: IContractOwnerPayer[] }) => {
  const { theme } = useTheme()
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()
  const { values } = useFormikContext<{ ownerId: string }>()

  const owner = useMemo(
    () => owners.find((item) => item.id === values.ownerId),
    [owners, values.ownerId]
  )

  if (!values.ownerId) return null

  return (
    <div className="flex flex-col gap-4">
      <hr style={{ borderColor: theme.border.secondary }} />
      <div className="flex items-center gap-2">
        <span
          className="text-sm font-semibold"
          style={{ color: theme.text.secondary }}
        >
          Dados da Locatária
        </span>
        <Tooltip text="Editar locatária">
          <IconButton
            onClick={() =>
              navigate(`/financial/contract-owner/${values.ownerId}`, {
                state: { from: origin }
              })
            }
          >
            <IconEdit size={16} />
          </IconButton>
        </Tooltip>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <SelectedData title="Nome" value={owner?.name ?? ''} />
        <SelectedData title="E-mail" value={owner?.email ?? ''} />
        <SelectedData title="Telefone" value={formatPhone(owner?.phone ?? '')} />
        <SelectedData title="CNPJ" value={formatCNPJ(owner?.cpfCnpj ?? '')} />
      </div>
    </div>
  )
}

const FormOwnerStep = ({ initialOwnerId, onSubmit }: FormOwnerStepProps) => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()
  const { owners, loadingOwners } = useGetContractOwnersService()

  const ownerOptions = useMemo(
    () =>
      owners.map(({ id, name, phone }) => ({
        label: `${name} - ${formatPhone(phone)}`,
        value: id
      })),
    [owners]
  )

  return (
    <FormWrapper
      initialValues={{ ownerId: initialOwnerId }}
      validationSchema={contractOwnerStepSchema}
      enableReinitialize
      onSubmit={(values) => onSubmit(values.ownerId)}
      confirmLabel="Avançar"
    >
      <div className="flex items-end gap-2">
        <div className="flex-1">
          <Select
            name="ownerId"
            label="Locatária"
            searchable
            loading={loadingOwners}
            options={ownerOptions}
          />
        </div>
        <Tooltip text="Adicionar nova locatária">
          <IconButton
            onClick={() =>
              navigate('/financial/contract-owner/add', { state: { from: origin } })
            }
          >
            <IconPlus size={18} />
          </IconButton>
        </Tooltip>
      </div>

      <OwnerDetails owners={owners} />
    </FormWrapper>
  )
}

export { FormOwnerStep }
