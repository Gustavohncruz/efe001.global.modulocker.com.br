import type { FC } from 'react'
import { FieldArray, useFormikContext } from 'formik'
import {
  IconAdjustments,
  IconList,
  IconLock,
  IconPlus,
  IconTrash
} from '@tabler/icons-react'
import { IconButton, IconTextButton } from '@/components/common'
import { FormTitle, Input, Select, Switch } from '@/components/form'
import { FormWrapper } from '@/components/wrappers-view'
import { useTheme } from '@/theme'
import type {
  ISettingTemplatePayload,
  SettingTemplateDeviceType,
  SettingTemplateType
} from '@/pages/condominiums/types'
import { settingsTemplateSchema } from '../schema'

const DEVICE_TYPE_OPTIONS: {
  value: SettingTemplateDeviceType
  label: string
}[] = [
  { value: 'MlCondominiums', label: 'Condomínios' },
  { value: 'MlSelfStorage', label: 'Guarda-volumes' },
  { value: 'MlVoltStation', label: 'Voltstation' }
]

const TYPE_OPTIONS: { value: SettingTemplateType; label: string }[] = [
  { value: 'Text', label: 'Texto' },
  { value: 'Number', label: 'Número' },
  { value: 'Boolean', label: 'Booleano' },
  { value: 'Enum', label: 'Lista de opções' }
]

const BOOLEAN_OPTIONS = [
  { value: 'true', label: 'Verdadeiro' },
  { value: 'false', label: 'Falso' }
]

const EMPTY_OPTION = { value: '', label: '' }

const DefaultValueField = () => {
  const { values } = useFormikContext<ISettingTemplatePayload>()

  if (values.type === 'Boolean')
    return (
      <Select
        name="defaultValue"
        label="Valor padrão"
        required
        options={BOOLEAN_OPTIONS}
      />
    )

  if (values.type === 'Enum')
    return (
      <Select
        name="defaultValue"
        label="Valor padrão"
        required
        options={(values.options ?? [])
          .filter((option) => option.value.trim())
          .map((option) => ({
            value: option.value,
            label: option.label || option.value
          }))}
      />
    )

  return (
    <Input
      name="defaultValue"
      label="Valor padrão"
      required
      type={values.type === 'Number' ? 'number' : 'text'}
    />
  )
}

const OptionsFields = () => {
  const { theme } = useTheme()
  const { values, errors } = useFormikContext<ISettingTemplatePayload>()
  const options = values.options ?? []

  return (
    <>
      <FormTitle title="Opções" icon={<IconList size={20} />} />
      <FieldArray name="options">
        {({ remove, push }) => (
          <div className="grid grid-cols-12 items-end gap-3">
            {options.map((_, index) => (
              <div
                key={index}
                className="col-span-12 grid grid-cols-12 items-end gap-3"
              >
                <div className="col-span-12 md:col-span-5">
                  <Input
                    name={`options.${index}.value`}
                    label="Valor"
                    required
                    placeholder="Ex.: SENTINEL"
                  />
                </div>
                <div className="col-span-10 md:col-span-6">
                  <Input
                    name={`options.${index}.label`}
                    label="Rótulo"
                    required
                    placeholder="Ex.: Novo hardware"
                  />
                </div>
                <div className="col-span-2 md:col-span-1 flex justify-end pb-1">
                  {options.length > 1 && (
                    <IconButton
                      aria-label={`Remover a opção ${index + 1}`}
                      onClick={() => remove(index)}
                    >
                      <IconTrash size={18} color={theme.text.error} />
                    </IconButton>
                  )}
                </div>
              </div>
            ))}
            {typeof errors.options === 'string' && (
              <span
                className="col-span-12 text-xs"
                style={{ color: theme.text.error }}
              >
                {errors.options}
              </span>
            )}
            <div className="col-span-12">
              <IconTextButton
                icon={<IconPlus size={16} />}
                label="Incluir opção"
                onClick={() => push(EMPTY_OPTION)}
              />
            </div>
          </div>
        )}
      </FieldArray>
    </>
  )
}

const SettingsTemplateFields = () => {
  const { values, setFieldValue } =
    useFormikContext<ISettingTemplatePayload>()

  const handleTypeChange = (type: string) => {
    setFieldValue('defaultValue', type === 'Boolean' ? 'false' : '')
    setFieldValue(
      'options',
      type === 'Enum' && !values.options?.length ? [EMPTY_OPTION] : []
    )
  }

  return (
    <>
      <FormTitle
        title="Dados da configuração"
        icon={<IconAdjustments size={20} />}
      />
      <div className="grid grid-cols-12 gap-3">
        <div className="col-span-12 md:col-span-6">
          <Select
            name="deviceType"
            label="Tipo de dispositivo"
            required
            options={DEVICE_TYPE_OPTIONS}
          />
        </div>
        <div className="col-span-12 md:col-span-6">
          <Input
            name="key"
            label="Chave"
            required
            placeholder="Ex.: HARDWARE_GENERATION"
          />
        </div>
        <div className="col-span-12">
          <Input
            name="description"
            label="Descrição"
            required
            placeholder="Ex.: Versão do hardware"
          />
        </div>
        <div className="col-span-12 md:col-span-6">
          <Select
            name="type"
            label="Tipo"
            required
            options={TYPE_OPTIONS}
            onChange={handleTypeChange}
          />
        </div>
        <div className="col-span-12 md:col-span-6">
          <DefaultValueField />
        </div>
      </div>

      {values.type === 'Enum' && <OptionsFields />}

      <FormTitle title="Permissões" icon={<IconLock size={20} />} />
      <div className="grid grid-cols-12 gap-3">
        <div className="col-span-12 md:col-span-4">
          <Switch name="frontendEditable" label="Editável no frontend" />
        </div>
        <div className="col-span-12 md:col-span-4">
          <Switch name="deviceEditable" label="Editável no dispositivo" />
        </div>
        <div className="col-span-12 md:col-span-4">
          <Switch name="isSecret" label="Secreto" />
        </div>
      </div>
    </>
  )
}

interface FormSettingsTemplateProps {
  initialValues: ISettingTemplatePayload
  onSubmit: (values: ISettingTemplatePayload) => void
  onCancel: () => void
  loading?: boolean
}

const FormSettingsTemplate: FC<FormSettingsTemplateProps> = ({
  initialValues,
  onSubmit,
  onCancel,
  loading
}) => (
  <FormWrapper<ISettingTemplatePayload>
    initialValues={initialValues}
    validationSchema={settingsTemplateSchema}
    onSubmit={onSubmit}
    onCancel={onCancel}
    loading={loading}
    confirmLabel="Adicionar"
  >
    <SettingsTemplateFields />
  </FormWrapper>
)

export { FormSettingsTemplate }
