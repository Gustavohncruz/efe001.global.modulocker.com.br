import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useFormikContext } from 'formik'
import { IconShoppingBag, IconWheelchair } from '@tabler/icons-react'
import { Input, InputMask, Select } from '@/components/form'
import { Modal } from '@/components/common'
import { FormWrapper } from '@/components/wrappers-view'
import { brPhoneMask } from '@/constants'
import { useTheme } from '@/theme'
import {
  AccessibleDeliveryOptions,
  ToggleRow
} from '@/pages/condominiums/resident-register/components'
import { RESIDENT_REGISTER_TEXTS as T } from '@/pages/condominiums/resident-register/constants/texts'
import type { IResidentUnit } from '../../types'
import { residentValidationSchema } from '../schema'
import { UnitFieldsTypedLeaf } from './unit-fields-typed-leaf'

const LIST_PATH = '/condominiums/residents'

export interface ResidentFormValues {
  id?: string
  name: string
  phone: string
  condoId: string
  units: IResidentUnit[]
  isHandicap: boolean
  receiveOnlyOnHandiBoxes: boolean
  isIfoodUser: boolean
}

interface ResidentFieldsProps {
  condoOptions: { value: string; label: string }[]
  loadingCondos: boolean
  onUnitCompleteChange: (complete: boolean) => void
}

const ResidentFields = ({
  condoOptions,
  loadingCondos,
  onUnitCompleteChange
}: ResidentFieldsProps) => {
  const { theme } = useTheme()
  const { values, touched, errors, setFieldValue, setFieldTouched } =
    useFormikContext<ResidentFormValues>()

  const isEdit = Boolean(values.id)
  const hasUnitsSelected = values.units.length > 0

  const [condoGuardOpen, setCondoGuardOpen] = useState(false)

  const handleUnitChange = (units: IResidentUnit[]) => {
    setFieldTouched('units', true, false)
    setFieldValue('units', units)
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="grid grid-cols-12 gap-3">
        <div className="col-span-12">
          {/* Fora do modo edição, só é possível trocar o condomínio quando não
              houver unidades selecionadas — clicar nesse estado abre o aviso. */}
          <div
            onClick={() => {
              if (!isEdit && hasUnitsSelected) setCondoGuardOpen(true)
            }}
          >
            <Select
              name="condoId"
              label="Condomínio"
              options={condoOptions}
              searchable
              required
              disabled={isEdit || hasUnitsSelected}
              loading={loadingCondos}
            />
          </div>
        </div>
        <div className="col-span-12 md:col-span-6">
          <Input name="name" label="Nome" type="text" maxLength={64} required />
        </div>
        <div className="col-span-12 md:col-span-6">
          <InputMask
            name="phone"
            label="Telefone"
            mask={brPhoneMask}
            type="tel"
            required
            disabled={isEdit}
            warning={isEdit ? 'Troque pelo grupo' : undefined}
          />
        </div>
      </div>

      {values.condoId && (
        <div className="flex flex-col gap-2">
          <span
            className="text-sm font-semibold"
            style={{ color: theme.text.primary }}
          >
            Unidade habitacional
          </span>
          <UnitFieldsTypedLeaf
            condoId={values.condoId}
            value={values.units}
            onChange={handleUnitChange}
            onCompleteChange={onUnitCompleteChange}
            error={Boolean(touched.units && errors.units)}
            helperText={
              touched.units && typeof errors.units === 'string'
                ? errors.units
                : 'Preencha a unidade completa'
            }
          />
        </div>
      )}

      <ToggleRow
        icon={<IconWheelchair size={22} />}
        iconColor={theme.decoration.main}
        title={T.form.accessibility.title}
        description={T.form.accessibility.description}
        checked={values.isHandicap}
        onChange={(checked) => {
          setFieldValue('isHandicap', checked)
          // A preferência de box exclusivo só faz sentido quando é PCD.
          if (!checked) setFieldValue('receiveOnlyOnHandiBoxes', false)
        }}
      />

      {values.isHandicap && (
        <AccessibleDeliveryOptions
          value={values.receiveOnlyOnHandiBoxes ? 'exclusive' : 'preferential'}
          onChange={(mode) =>
            setFieldValue('receiveOnlyOnHandiBoxes', mode === 'exclusive')
          }
        />
      )}

      <ToggleRow
        icon={<IconShoppingBag size={22} />}
        iconColor={theme.text.error ?? '#FB2C36'}
        title={T.form.ifood.title}
        description={T.form.ifood.description}
        checked={values.isIfoodUser}
        onChange={(checked) => setFieldValue('isIfoodUser', checked)}
      />

      <Modal
        open={condoGuardOpen}
        title="Atenção"
        text="Somente é possível trocar o condomínio quando não houver unidades selecionadas."
        closeText="Fechar"
        confirmText="Entendi"
        size="xs"
        onClose={() => setCondoGuardOpen(false)}
        onConfirm={() => setCondoGuardOpen(false)}
      />
    </div>
  )
}

interface FormResidentProps {
  initialValues: ResidentFormValues
  onSubmit: (values: ResidentFormValues) => void
  condoOptions: { value: string; label: string }[]
  loadingCondos: boolean
  loading?: boolean
  confirmDisabled?: boolean
  cancelPath?: string
}

const FormResident = ({
  initialValues,
  onSubmit,
  condoOptions,
  loadingCondos,
  loading,
  confirmDisabled = false,
  cancelPath = LIST_PATH
}: FormResidentProps) => {
  const navigate = useNavigate()

  // A unidade precisa ser um caminho completo na hierarquia; enquanto estiver
  // pela metade o envio fica travado (o back só resolve a folha completa).
  const [unitComplete, setUnitComplete] = useState(false)

  return (
    <FormWrapper<ResidentFormValues>
      initialValues={initialValues}
      validationSchema={residentValidationSchema}
      enableReinitialize
      loading={loading}
      confirmDisabled={!unitComplete || confirmDisabled}
      confirmLabel={initialValues.id ? 'Salvar' : 'Adicionar'}
      onCancel={() => navigate(cancelPath)}
      onSubmit={onSubmit}
    >
      <ResidentFields
        condoOptions={condoOptions}
        loadingCondos={loadingCondos}
        onUnitCompleteChange={setUnitComplete}
      />
    </FormWrapper>
  )
}

export { FormResident }
