import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useFormikContext } from 'formik'
import { IconBuildingWarehouse, IconDirections } from '@tabler/icons-react'
import { FormTitle, Input, InputMask, Switch } from '@/components/form'
import { FormWrapper } from '@/components/wrappers-view'
import { cepMask } from '@/constants'
import { buildLocalFormSchema } from '../schema'
import { useLocalFormService } from '../services'
import { SelectOwnerField } from './select-owner-field'
import { LocalModulockersField } from './local-modulockers-field'
import { getCepFilledFields, type AddressField } from '../transformers'
import type {
  LocalFormValues,
  OwnerModulockerItem,
  OwnerOperationItem,
} from '../types'
import { useOriginPath } from '@/hooks/useOriginPath'

interface FormLocalProps {
  initialValues: LocalFormValues
  onSubmit: (values: LocalFormValues) => void
  loading?: boolean
  /** Exibe o select de empresa (apenas perfis com acesso, ex.: backoffice). */
  showOwner?: boolean
}

/** Preenche o endereço a partir do CEP e reporta os campos travados. */
const AddressAutoFill = ({
  onAutoFill,
}: {
  onAutoFill: (fields: AddressField[]) => void
}) => {
  const { values, setFieldValue } = useFormikContext<LocalFormValues>()
  const { getCepInfo } = useLocalFormService()
  const lastFetched = useRef('')

  useEffect(() => {
    const digits = (values.zipcode || '').replace(/\D/g, '')
    if (digits.length !== 8 || digits === lastFetched.current) return
    lastFetched.current = digits

    const timer = setTimeout(async () => {
      try {
        const filled = getCepFilledFields(await getCepInfo(digits))
        Object.entries(filled).forEach(([field, value]) =>
          setFieldValue(field, value)
        )
        onAutoFill(Object.keys(filled) as AddressField[])
      } catch {
        onAutoFill([])
      }
    }, 800)

    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values.zipcode])

  return null
}

/** Carrega operações e modulockers da empresa selecionada. */
const OwnerScopedLists = ({
  onLoad,
}: {
  onLoad: (
    operations: OwnerOperationItem[],
    modulockers: OwnerModulockerItem[]
  ) => void
}) => {
  const { values, setFieldValue } = useFormikContext<LocalFormValues>()
  const { getOwnerOperations, getOwnerModulockers } = useLocalFormService()
  const previousOwner = useRef(values.owner)

  useEffect(() => {
    const ownerId = (values.owner || '').split('_')[0]

    // Empresa trocada manualmente: a lista de modulockers vinculados não vale mais.
    if (previousOwner.current && previousOwner.current !== values.owner) {
      setFieldValue('modulockers', [])
    }
    previousOwner.current = values.owner

    if (!ownerId) {
      onLoad([], [])
      return
    }

    Promise.all([
      getOwnerOperations(ownerId),
      getOwnerModulockers(ownerId),
    ]).then(([operations, modulockers]) => onLoad(operations, modulockers))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values.owner])

  return null
}

/** Select de empresa que trava quando já há modulockers vinculados. */
const OwnerField = () => {
  const { values, initialValues } = useFormikContext<LocalFormValues>()
  const baseDisabled = Boolean(initialValues.disabledFields?.owner)
  return (
    <SelectOwnerField
      disabled={baseDisabled || (values.modulockers?.length ?? 0) > 0}
    />
  )
}

/** Switch de locações simultâneas por pessoa + quantidade. */
const ConcurrentReservationsField = () => {
  const { values, setFieldValue } = useFormikContext<LocalFormValues>()
  // `null` = ainda não tocado pelo usuário: deriva do valor (cobre o reinit
  // assíncrono na edição). Após interagir, respeita a escolha manual.
  const [userToggle, setUserToggle] = useState<boolean | null>(null)
  const enabled = userToggle ?? (values.maxConcurrentReservations ?? 0) > 0

  const toggle = () => {
    const next = !enabled
    setUserToggle(next)
    if (!next) setFieldValue('maxConcurrentReservations', 0)
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <Switch
        label="Locações simultâneas por pessoa"
        checked={enabled}
        onCheck={toggle}
      />
      {enabled && (
        <div className="w-40">
          <Input
            name="maxConcurrentReservations"
            label="Quantidade"
            type="number"
            min={0}
            maxLength={5}
            required
          />
        </div>
      )}
    </div>
  )
}

const FormLocal = ({
  initialValues,
  onSubmit,
  loading,
  showOwner = true,
}: FormLocalProps) => {
  const navigate = useNavigate()

  const listPath = useOriginPath('/guarda-volumes/locals')

  const [operations, setOperations] = useState<OwnerOperationItem[]>([])
  const [modulockerOptions, setModulockerOptions] = useState<
    OwnerModulockerItem[]
  >([])
  const [cepLockedFields, setCepLockedFields] = useState<
    Partial<Record<AddressField, boolean>>
  >({})

  const baseDisabled = initialValues.disabledFields ?? {}
  const isDisabled = (field: AddressField) =>
    Boolean(baseDisabled[field]) || Boolean(cepLockedFields[field])

  const handleCancel = () => navigate(listPath)

  const validationSchema = useMemo(
    () => buildLocalFormSchema(showOwner),
    [showOwner]
  )

  return (
    <FormWrapper<LocalFormValues>
      initialValues={initialValues}
      validationSchema={validationSchema}
      enableReinitialize
      onCancel={handleCancel}
      loading={loading}
      onSubmit={onSubmit}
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
      <OwnerScopedLists
        onLoad={(ops, mods) => {
          setOperations(ops)
          setModulockerOptions(mods)
        }}
      />

      {showOwner && <OwnerField />}

      <Input name="name" label="Nome" type="text" maxLength={150} required />

      <div className="flex flex-col gap-4">
        <FormTitle title="Endereço" icon={<IconDirections size={20} />} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
          <div className="sm:col-span-4">
            <InputMask name="zipcode" label="CEP" mask={cepMask} required />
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
            />
          </div>
          <div className="sm:col-span-4">
            <Input
              name="complement"
              label="Complemento"
              type="text"
              maxLength={20}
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

      <ConcurrentReservationsField />

      <div className="flex flex-col gap-3">
        <FormTitle
          title="Modulockers"
          icon={<IconBuildingWarehouse size={20} />}
        />
        <LocalModulockersField
          operations={operations}
          modulockerOptions={modulockerOptions}
        />
      </div>
    </FormWrapper>
  )
}

export { FormLocal }
