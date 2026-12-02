import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useFormikContext } from 'formik'
import { IconEdit, IconPlus } from '@tabler/icons-react'
import { Select } from '@/components/form'
import { IconButton, Tooltip } from '@/components/common'
import { FormWrapper } from '@/components/wrappers-view'
import { useTheme } from '@/theme'
import { formatCNPJ, formatPhone } from '@/utils'
import { invoicePayerStepSchema } from '../schema'
import { useGetInvoicePayersService } from '../services'
import type { IContractOwnerPayer } from '../../types'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

interface FormPayerStepProps {
  ownerId: string
  initialPayerId: string
  onBack: () => void
  onSubmit: (payerId: string) => void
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

const PayerDetails = ({ payers }: { payers: IContractOwnerPayer[] }) => {
  const { theme } = useTheme()
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()
  const { values } = useFormikContext<{ payerId: string }>()

  const payer = useMemo(
    () => payers.find((item) => item.id === values.payerId),
    [payers, values.payerId]
  )

  if (!values.payerId) return null

  return (
    <div className="flex flex-col gap-4">
      <hr style={{ borderColor: theme.border.secondary }} />
      <div className="flex items-center gap-2">
        <span
          className="text-sm font-semibold"
          style={{ color: theme.text.secondary }}
        >
          Dados do Responsável Financeiro
        </span>
        <Tooltip text="Editar responsável financeiro">
          <IconButton
            onClick={() =>
              navigate(`/financial/invoice-payer/${values.payerId}`, {
                state: { from: origin }
              })
            }
          >
            <IconEdit size={16} />
          </IconButton>
        </Tooltip>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <SelectedData title="Nome" value={payer?.name ?? ''} />
        <SelectedData title="E-mail" value={payer?.email ?? ''} />
        <SelectedData title="Telefone" value={formatPhone(payer?.phone ?? '')} />
        <SelectedData
          title="Documento (CPF/CNPJ)"
          value={formatCNPJ(payer?.cpfCnpj ?? '')}
        />
      </div>
    </div>
  )
}

const FormPayerStep = ({
  ownerId,
  initialPayerId,
  onBack,
  onSubmit
}: FormPayerStepProps) => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()
  const { payers, loadingPayers } = useGetInvoicePayersService(
    ownerId ? { 'owner[eq]': ownerId } : undefined
  )

  const payerOptions = useMemo(
    () =>
      payers.map(({ id, name, phone }) => ({
        label: `${name} - ${formatPhone(phone)}`,
        value: id
      })),
    [payers]
  )

  return (
    <FormWrapper
      initialValues={{ payerId: initialPayerId }}
      validationSchema={invoicePayerStepSchema}
      enableReinitialize
      onSubmit={(values) => onSubmit(values.payerId)}
      onBack={onBack}
      confirmLabel="Avançar"
    >
      <div className="flex items-end gap-2">
        <div className="flex-1">
          <Select
            name="payerId"
            label="Responsável Financeiro"
            searchable
            loading={loadingPayers}
            options={payerOptions}
          />
        </div>
        <Tooltip text="Adicionar novo responsável financeiro">
          <IconButton
            onClick={() =>
              navigate('/financial/invoice-payer/add', { state: { from: origin } })
            }
          >
            <IconPlus size={18} />
          </IconButton>
        </Tooltip>
      </div>

      <PayerDetails payers={payers} />
    </FormWrapper>
  )
}

export { FormPayerStep }
