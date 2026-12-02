import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useFormikContext } from 'formik'
import {
  IconBell,
  IconClock,
  IconHome,
  IconMapPin,
} from '@tabler/icons-react'
import { FormTitle, Input, InputMask, Select, Switch } from '@/components/form'
import { FormWrapper } from '@/components/wrappers-view'
import { cepMask, cnpjMask } from '@/constants'
import { useLoginStore } from '@/store'
import type { ICondominiumInitialValues } from '../../types'
import { condominiumValidationSchema } from '../schema'
import { useZipcode } from '../services'
import { useOriginPath } from '@/hooks/useOriginPath'

const LIST_PATH = '/condominiums/condominiums'

/** Opções de validade da credencial: 12 horas e de 1 a 30 dias (em minutos). */
const validityOptions = [
  { value: '720', label: '12 horas' },
  ...Array.from({ length: 30 }, (_, i) => {
    const days = i + 1
    return {
      value: String(days * 1440),
      label: `${days} dia${days > 1 ? 's' : ''}`,
    }
  }),
]

type AddressField = 'rua' | 'bairro' | 'cidade' | 'uf'

const CEP_TO_FIELD: Record<string, AddressField> = {
  street: 'rua',
  neighborhood: 'bairro',
  city: 'cidade',
  uf: 'uf',
}

const AddressAutoFill = () => {
  const { values, setFieldValue } =
    useFormikContext<ICondominiumInitialValues>()
  const { getCepInfo } = useZipcode()
  const lastFetched = useRef('')

  useEffect(() => {
    const digits = (values.cep || '').replace(/\D/g, '')

    if (digits.length !== 8 || digits === lastFetched.current) return

    lastFetched.current = digits

    const timer = setTimeout(async () => {
      try {
        const info = await getCepInfo(digits)
        if (!info) return

        ;(Object.keys(CEP_TO_FIELD) as Array<keyof typeof CEP_TO_FIELD>).forEach(
          (key) => {
            const value = info[key as keyof typeof info]
            if (value) setFieldValue(CEP_TO_FIELD[key], value)
          }
        )
      } catch {
        /* CEP inválido — mantém os campos como estão */
      }
    }, 800)

    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values.cep])

  return null
}

const RetrievalOptions = () => {
  const { values, setFieldValue } =
    useFormikContext<ICondominiumInitialValues>()

  return (
    <div className="flex flex-col gap-2 sm:w-56">
      <Select
        label="Validade da credencial"
        value={String(values.validityMinutes)}
        onChange={(value) => setFieldValue('validityMinutes', Number(value))}
        options={validityOptions}
        placeholder="Validade da credencial"
      />
    </div>
  )
}

interface FormCondominiumProps {
  initialValues: ICondominiumInitialValues
  onSubmit: (values: ICondominiumInitialValues) => void
  loading?: boolean
}

const FormCondominium = ({
  initialValues,
  onSubmit,
  loading,
}: FormCondominiumProps) => {
  const navigate = useNavigate()

  const listPath = useOriginPath(LIST_PATH)

  const isBackoffice = useLoginStore().currentAccount?.type === 'backoffice'

  return (
    <FormWrapper<ICondominiumInitialValues>
      initialValues={initialValues}
      validationSchema={condominiumValidationSchema}
      enableReinitialize
      loading={loading}
      onCancel={() => navigate(listPath)}
      onSubmit={onSubmit}
    >
      <div className="flex flex-col gap-4">
        <FormTitle
          title="Dados do Condomínio"
          icon={<IconHome size={20} />}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
          <div className="sm:col-span-8">
            <Input
              name="name"
              label="Nome do Condomínio"
              type="text"
              maxLength={100}
              required
              disabled={!isBackoffice}
            />
          </div>
          <div className="sm:col-span-4">
            <InputMask
              name="cnpj"
              label="CNPJ"
              mask={cnpjMask}
              required
              disabled={!isBackoffice}
            />
          </div>
          <div className="sm:col-span-12">
            <Input
              name="description"
              label="Descrição do Condomínio"
              type="text"
              maxLength={100}
              required
              disabled={!isBackoffice}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <FormTitle title="Endereço" icon={<IconMapPin size={20} />} />
        <AddressAutoFill />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
          <div className="sm:col-span-4">
            <InputMask
              name="cep"
              label="CEP"
              mask={cepMask}
              required
              disabled={!isBackoffice}
            />
          </div>
          <div className="sm:col-span-8">
            <Input
              name="rua"
              label="Endereço do Condomínio"
              type="text"
              maxLength={100}
              required
            />
          </div>
          <div className="sm:col-span-4">
            <Input
              name="numero"
              label="Número"
              type="text"
              maxLength={10}
              required
            />
          </div>
          <div className="sm:col-span-4">
            <Input
              name="complemento"
              label="Complemento"
              type="text"
              maxLength={100}
            />
          </div>
          <div className="sm:col-span-4">
            <Input name="bairro" label="Bairro" type="text" maxLength={100} required />
          </div>
          <div className="sm:col-span-8">
            <Input name="cidade" label="Cidade" type="text" maxLength={100} required />
          </div>
          <div className="sm:col-span-4">
            <Input name="uf" label="Estado" type="text" maxLength={2} required />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <FormTitle
          title="Opções de Entrega e Notificações"
          icon={<IconBell size={20} />}
        />
        <Switch name="deliveryPassword" label="Senha de entrega" />
        <Switch
          name="autoRenewExpiredDeliveries"
          label="Renovação automática de encomendas vencidas"
        />
      </div>

      <div className="flex flex-col gap-4">
        <FormTitle title="Opções de Retirada" icon={<IconClock size={20} />} />
        <RetrievalOptions />
      </div>
    </FormWrapper>
  )
}

export { FormCondominium }
