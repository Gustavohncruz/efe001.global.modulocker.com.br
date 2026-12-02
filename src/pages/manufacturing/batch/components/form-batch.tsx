import { useFormikContext } from 'formik'
import { IconDeviceDesktopCog, IconInfoCircle } from '@tabler/icons-react'
import { SelectSheet, type SelectSheetOption } from '@/components/common'
import { FieldError, FormTitle, Input, Label } from '@/components/form'
import { FormWrapper } from '@/components/wrappers-view'
import {
  BOARD_TYPE_LABELS,
  ManufacturedBoardType,
  type CreateBatchPayload
} from '../../types'
import { batchFormValidationSchema } from '../schema'

export interface IBatchFormValues {
  boardType: string
  operator: string
  pcbModel: string
  plannedQty: string
  notes: string
}

interface FormBatchProps {
  formSubmit: (values: CreateBatchPayload) => void
  loading?: boolean
  onCancel?: () => void
}

const boardTypeOptions: SelectSheetOption[] = Object.values(
  ManufacturedBoardType
).map((value) => ({
  value,
  title: BOARD_TYPE_LABELS[value]
}))

const BatchFields = () => {
  const { values, errors, touched, setFieldValue, setFieldTouched } =
    useFormikContext<IBatchFormValues>()

  return (
    <>
      <FormTitle title="Tipo de placa" icon={<IconDeviceDesktopCog size={20} />} />
      <div>
        <Label label="Tipo de placa" required />
        <SelectSheet
          value={values.boardType}
          options={boardTypeOptions}
          onChange={(value) => {
            setFieldValue('boardType', value)
            setFieldTouched('boardType', true, false)
          }}
          icon={<IconDeviceDesktopCog size={18} />}
          sheetTitle="Selecionar tipo de placa"
          placeholder="Selecione o tipo de placa"
        />
        <FieldError
          message={touched.boardType ? (errors.boardType as string) : undefined}
        />
      </div>

      <FormTitle title="Informações do lote" icon={<IconInfoCircle size={20} />} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
        <div className="sm:col-span-7">
          <Input
            name="operator"
            label="Operador"
            placeholder="Nome do operador"
            maxLength={120}
            required
          />
        </div>
        <div className="sm:col-span-5">
          <Input
            name="plannedQty"
            label="Quantidade planejada"
            type="number"
            min={0}
            placeholder="0"
          />
        </div>
        <div className="sm:col-span-7">
          <Input
            name="pcbModel"
            label="Modelo da PCB"
            placeholder="Modelo da PCB (opcional)"
            maxLength={120}
          />
        </div>
        <div className="sm:col-span-12">
          <Input
            name="notes"
            label="Observações"
            placeholder="Observações do lote (opcional)"
            rows={2}
            maxLength={1000}
          />
        </div>
      </div>
    </>
  )
}

const FormBatch = ({ formSubmit, loading, onCancel }: FormBatchProps) => {
  const initialValues: IBatchFormValues = {
    boardType: '',
    operator: '',
    pcbModel: '',
    plannedQty: '',
    notes: ''
  }

  return (
    <FormWrapper<IBatchFormValues>
      initialValues={initialValues}
      validationSchema={batchFormValidationSchema}
      onCancel={onCancel}
      confirmLabel="Criar lote"
      loading={loading}
      onSubmit={(values) => {
        const payload: CreateBatchPayload = {
          boardType: values.boardType as ManufacturedBoardType,
          operator: values.operator.trim()
        }
        if (values.pcbModel.trim()) payload.pcbModel = values.pcbModel.trim()
        if (values.plannedQty !== '') payload.plannedQty = Number(values.plannedQty)
        if (values.notes.trim()) payload.notes = values.notes.trim()
        formSubmit(payload)
      }}
    >
      <BatchFields />
    </FormWrapper>
  )
}

export { FormBatch }
