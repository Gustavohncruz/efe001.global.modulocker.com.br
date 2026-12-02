import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useFormikContext } from 'formik'
import { IconHelpCircle, IconDirections } from '@tabler/icons-react'
import { FormTitle, Input, InputMask } from '@/components/form'
import { Tooltip } from '@/components/common'
import { FormWrapper } from '@/components/wrappers-view'
import { useTheme } from '@/theme'
import { brPhoneMask, cepMask, cnpjMask } from '@/constants'
import { ownerFormValidationSchema } from '../schema'
import { useZipcode } from '../services'
import type { IOwnerInitialValues } from '../../types'
import { useOriginPath } from '@/hooks/useOriginPath'

type AddressField = 'street' | 'neighborhood' | 'city' | 'uf'

interface IInitialValues extends IOwnerInitialValues {
  disabledFields?: Partial<Record<keyof IOwnerInitialValues, boolean>>
}

interface FormOwnerProps {
  initialValues: IInitialValues
  formSubmit: (values: IOwnerInitialValues) => void
  loading?: boolean
}

const AddressAutoFill = ({
  onAutoFill
}: {
  onAutoFill: (fields: AddressField[]) => void
}) => {
  const { values, setFieldValue } = useFormikContext<IInitialValues>()
  const { getCepInfo } = useZipcode()
  const lastFetched = useRef('')

  useEffect(() => {
    const digits = (values.zipcode || '').replace(/\D/g, '')

    if (digits.length !== 8 || digits === lastFetched.current) return

    lastFetched.current = digits

    const timer = setTimeout(async () => {
      try {
        const info = await getCepInfo(digits)

        if (!info) return

        const filled: AddressField[] = []

        ;(['street', 'neighborhood', 'city', 'uf'] as AddressField[]).forEach(
          (field) => {
            if (info[field]) {
              setFieldValue(field, info[field])
              filled.push(field)
            }
          }
        )

        onAutoFill(filled)
      } catch {
        onAutoFill([])
      }
    }, 800)

    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values.zipcode])

  return null
}

const FormOwner = ({ initialValues, formSubmit, loading }: FormOwnerProps) => {
  const navigate = useNavigate()

  const listPath = useOriginPath('/guarda-volumes/owners')
  const { theme } = useTheme()

  const [cepLockedFields, setCepLockedFields] = useState<
    Partial<Record<AddressField, boolean>>
  >({})

  const baseDisabled = initialValues.disabledFields ?? {}

  const isDisabled = (field: keyof IOwnerInitialValues) =>
    Boolean(baseDisabled[field]) ||
    Boolean(cepLockedFields[field as AddressField])

  const handleCancel = () => navigate(listPath)

  return (
    <FormWrapper<IInitialValues>
      initialValues={initialValues}
      validationSchema={ownerFormValidationSchema}
      enableReinitialize
      onCancel={handleCancel}
      loading={loading}
      onSubmit={(values) =>
        formSubmit({
          ...values,
          supportPhone: (values.supportPhone || '').replace(/\D/g, '')
        })
      }
    >
      <AddressAutoFill
        onAutoFill={(fields) =>
          setCepLockedFields(
            fields.reduce(
              (acc, field) => ({ ...acc, [field]: true }),
              {} as Partial<Record<AddressField, boolean>>
            )
          )
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
        <div className="sm:col-span-8">
          <Input
            name="name"
            label="Razão Social"
            type="text"
            maxLength={150}
            required
            disabled={isDisabled('name')}
          />
        </div>
        <div className="sm:col-span-4">
          <InputMask
            name="cnpj"
            label="CNPJ"
            mask={cnpjMask}
            required
            disabled={isDisabled('cnpj')}
          />
        </div>
        <div className="sm:col-span-8">
          <Input
            name="fantasyName"
            label="Nome Fantasia"
            type="text"
            maxLength={150}
            required
            disabled={isDisabled('fantasyName')}
          />
        </div>
        <div className="sm:col-span-4">
          <Input
            name="email"
            label="E-mail"
            type="email"
            maxLength={64}
            disabled={isDisabled('email')}
          />
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <FormTitle title="Endereço" icon={<IconDirections size={20} />} />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
          <div className="sm:col-span-4">
            <InputMask
              name="zipcode"
              label="CEP"
              mask={cepMask}
              required
              disabled={isDisabled('zipcode')}
            />
          </div>
          <div className="sm:col-span-8">
            <Input
              name="street"
              label="Logradouro"
              type="text"
              required
              disabled={isDisabled('street')}
            />
          </div>
          <div className="sm:col-span-4">
            <Input
              name="number"
              label="Número"
              type="text"
              maxLength={10}
              required
              disabled={isDisabled('number')}
            />
          </div>
          <div className="sm:col-span-4">
            <Input
              name="complement"
              label="Complemento"
              type="text"
              maxLength={20}
              disabled={isDisabled('complement')}
            />
          </div>
          <div className="sm:col-span-4">
            <Input
              name="neighborhood"
              label="Bairro"
              type="text"
              required
              disabled={isDisabled('neighborhood')}
            />
          </div>
          <div className="sm:col-span-8">
            <Input
              name="city"
              label="Cidade"
              type="text"
              required
              disabled={isDisabled('city')}
            />
          </div>
          <div className="sm:col-span-4">
            <Input
              name="uf"
              label="Estado"
              type="text"
              maxLength={2}
              required
              disabled={isDisabled('uf')}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
        <div className="flex items-end gap-2 sm:col-span-6 md:col-span-4">
          <div className="flex-1">
            <InputMask
              name="supportPhone"
              label="Telefone do Atendimento ao Cliente"
              mask={brPhoneMask}
              type="tel"
              required
              disabled={isDisabled('supportPhone')}
            />
          </div>
          <Tooltip
            text="Telefone exibido no Modulocker para o locatário em casos de falha na locação ou retirada"
            direction="top"
          >
            <IconHelpCircle
              size={22}
              className="mb-2.5"
              style={{ color: theme.text.secondary }}
            />
          </Tooltip>
        </div>
      </div>
    </FormWrapper>
  )
}

export { FormOwner }
