import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useFormikContext } from 'formik'
import { IconDirections } from '@tabler/icons-react'
import { FormTitle, Input, InputMask } from '@/components/form'
import { FormWrapper } from '@/components/wrappers-view'
import { cepMask, cnpjMask, cpfMask, brPhoneMask } from '@/constants'
import { unmaskCNPJ } from '@/utils'
import { useZipcode } from '@/services/self-storage'
import { contractOwnerFormSchema } from '../schema'
import type { IContractOwnerPayload } from '../../types'
import { useOriginPath } from '@/hooks/useOriginPath'

interface FormContractOwnerProps {
  initialValues: IContractOwnerPayload
  loading?: boolean
  formSubmit: (values: IContractOwnerPayload) => void
}

const cpfCnpjMask = (value: string) =>
  value.replace(/\D/g, '').length <= 11 ? cpfMask : cnpjMask

// Preenche os campos de endereço a partir do CEP (mesma UX do FormOwner do GV).
const AddressAutoFill = () => {
  const { values, setFieldValue } = useFormikContext<IContractOwnerPayload>()
  const { mutate: getAddressByZipcode } = useZipcode()
  const lastFetched = useRef('')

  useEffect(() => {
    const digits = (values.cep || '').replace(/\D/g, '')
    if (digits.length !== 8 || digits === lastFetched.current) return
    lastFetched.current = digits

    const timer = setTimeout(async () => {
      try {
        const info = await getAddressByZipcode(digits)
        if (!info) return
        if (info.street) setFieldValue('rua', info.street)
        if (info.neighborhood) setFieldValue('bairro', info.neighborhood)
        if (info.city) setFieldValue('cidade', info.city)
        if (info.uf) setFieldValue('uf', info.uf)
        if (info.uf) setFieldValue('pais', 'Brasil')
      } catch {
        // CEP inválido — o usuário preenche manualmente.
      }
    }, 800)

    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values.cep])

  return null
}

const FormContractOwner = ({
  initialValues,
  loading,
  formSubmit
}: FormContractOwnerProps) => {
  const navigate = useNavigate()

  const listPath = useOriginPath('/financial/contract-owner')

  return (
    <FormWrapper<IContractOwnerPayload>
      initialValues={initialValues}
      validationSchema={contractOwnerFormSchema}
      enableReinitialize
      loading={loading}
      onCancel={() => navigate(listPath)}
      onSubmit={(values) =>
        formSubmit({
          ...values,
          cpfCnpj: unmaskCNPJ(values.cpfCnpj || ''),
          phone: (values.phone || '').replace(/\D/g, '')
        })
      }
    >
      <AddressAutoFill />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
        <div className="sm:col-span-8">
          <Input name="name" label="Nome" type="text" maxLength={120} required />
        </div>
        <div className="sm:col-span-4">
          <InputMask
            name="cpfCnpj"
            label="CPF/CNPJ"
            mask={cpfCnpjMask}
            required
          />
        </div>
        <div className="sm:col-span-6">
          <Input name="email" label="E-mail" type="email" maxLength={120} required />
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

      <div className="flex flex-col gap-4">
        <FormTitle title="Endereço" icon={<IconDirections size={20} />} />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
          <div className="sm:col-span-4">
            <InputMask name="cep" label="CEP" mask={cepMask} required />
          </div>
          <div className="sm:col-span-8">
            <Input name="rua" label="Rua" type="text" maxLength={120} required />
          </div>
          <div className="sm:col-span-4">
            <Input name="numero" label="Número" type="text" maxLength={20} required />
          </div>
          <div className="sm:col-span-8">
            <Input
              name="complemento"
              label="Complemento"
              type="text"
              maxLength={70}
            />
          </div>
          <div className="sm:col-span-6">
            <Input name="bairro" label="Bairro" type="text" maxLength={70} required />
          </div>
          <div className="sm:col-span-6">
            <Input name="cidade" label="Cidade" type="text" maxLength={70} required />
          </div>
          <div className="sm:col-span-6">
            <Input name="uf" label="Estado" type="text" maxLength={70} required />
          </div>
          <div className="sm:col-span-6">
            <Input name="pais" label="País" type="text" maxLength={70} required />
          </div>
        </div>
      </div>
    </FormWrapper>
  )
}

export { FormContractOwner }
