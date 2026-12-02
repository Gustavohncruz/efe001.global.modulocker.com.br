import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useFormikContext } from 'formik'
import { IconUser } from '@tabler/icons-react'
import {
  Checkbox,
  FormTitle,
  Input,
  InputMask,
  Select
} from '@/components/form'
import { FormWrapper } from '@/components/wrappers-view'
import { brPhoneMask, cnpjMask, cpfMask } from '@/constants'
import { formatPhone, unmaskCNPJ } from '@/utils'
import { invoicePayerFormSchema } from '../schema'
import { useGetContractOwnersService } from '../services'
import type { IInvoicePayerPayload } from '../../types'
import { useOriginPath } from '@/hooks/useOriginPath'

interface FormInvoicePayerProps {
  initialValues: IInvoicePayerPayload
  loading?: boolean
  formSubmit: (values: IInvoicePayerPayload) => void
}

const cpfCnpjMask = (value: string) =>
  value.replace(/\D/g, '').length <= 11 ? cpfMask : cnpjMask

const FormBody = () => {
  const { values, setFieldValue } = useFormikContext<IInvoicePayerPayload>()
  const { owners, loadingOwners } = useGetContractOwnersService()

  const [sameAsOwner, setSameAsOwner] = useState(false)

  const isEdit = Boolean(values.id)

  const ownerOptions = useMemo(
    () =>
      owners.map(({ id, name, phone }) => ({
        label: `${name} - ${formatPhone(phone)}`,
        value: id
      })),
    [owners]
  )

  const selectedOwner = useMemo(
    () => owners.find((owner) => owner.id === values.contractOwnerId),
    [owners, values.contractOwnerId]
  )

  const handleSameAsOwner = () => {
    const next = !sameAsOwner
    setSameAsOwner(next)
    if (next && selectedOwner) {
      setFieldValue('name', selectedOwner.name)
      setFieldValue('cpfCnpj', selectedOwner.cpfCnpj)
      setFieldValue('email', selectedOwner.email)
      setFieldValue('phone', formatPhone(selectedOwner.phone))
    } else {
      setFieldValue('name', '')
      setFieldValue('cpfCnpj', '')
      setFieldValue('email', '')
      setFieldValue('phone', '')
    }
  }

  return (
    <>
      <Select
        name="contractOwnerId"
        label="Locatária"
        searchable
        loading={loadingOwners}
        options={ownerOptions}
        disabled={isEdit}
      />

      {!isEdit && values.contractOwnerId && (
        <Checkbox
          label="Usar os mesmos dados da locatária"
          checked={sameAsOwner}
          onCheck={handleSameAsOwner}
        />
      )}

      <div className="flex flex-col gap-4">
        <FormTitle
          title="Dados do Responsável"
          icon={<IconUser size={20} />}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
          <div className="sm:col-span-8">
            <Input
              name="name"
              label="Nome"
              type="text"
              maxLength={120}
              required
            />
          </div>
          <div className="sm:col-span-4">
            <InputMask name="cpfCnpj" label="CPF/CNPJ" mask={cpfCnpjMask} />
          </div>
          <div className="sm:col-span-6">
            <Input
              name="email"
              label="E-mail"
              type="email"
              maxLength={120}
              required
            />
          </div>
          <div className="sm:col-span-6">
            <InputMask
              name="phone"
              label="Telefone"
              mask={brPhoneMask}
              type="tel"
              required
            />
          </div>
        </div>
      </div>
    </>
  )
}

const FormInvoicePayer = ({
  initialValues,
  loading,
  formSubmit
}: FormInvoicePayerProps) => {
  const navigate = useNavigate()

  const listPath = useOriginPath('/financial/invoice-payer')

  return (
    <FormWrapper<IInvoicePayerPayload>
      initialValues={initialValues}
      validationSchema={invoicePayerFormSchema}
      enableReinitialize
      loading={loading}
      onCancel={() => navigate(listPath)}
      onSubmit={(values) =>
        formSubmit({
          ...values,
          cpfCnpj: unmaskCNPJ(values.cpfCnpj || '') || undefined,
          phone: (values.phone || '').replace(/\D/g, '')
        })
      }
    >
      <FormBody />
    </FormWrapper>
  )
}

export { FormInvoicePayer }
