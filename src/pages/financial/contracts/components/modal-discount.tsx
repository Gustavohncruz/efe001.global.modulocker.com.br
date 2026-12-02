import { Form, Formik } from 'formik'
import toast from 'react-hot-toast'
import { ModalContainer } from '@/components/common'
import { Input, Label, RadioList, Select } from '@/components/form'
import { contractDiscountSchema } from '../schema'
import { centsToInput, inputToCents } from '../helpers/money'
import { useContractsActions } from '../services'
import type {
  IContractDiscount,
  IContractDiscountPayload,
  IContractResponse
} from '../../types'

interface ModalDiscountProps {
  open: boolean
  contract: IContractResponse
  discount?: IContractDiscount
  onClose: () => void
  onConfirm: () => void
}

const inputClass =
  'w-full rounded-md border px-3 py-2 text-sm outline-none transition-colors border-slate-300 focus:border-[#FF6500] focus:ring-1 focus:ring-[#FF6500]'

const ModalDiscount = ({
  open,
  contract,
  discount,
  onClose,
  onConfirm
}: ModalDiscountProps) => {
  const { postContractDiscount, putContractDiscount, loadingAction } =
    useContractsActions()

  const isEdit = Boolean(discount)

  const initialValues: IContractDiscountPayload = {
    id: discount?.id,
    contractId: contract.id,
    type: isEdit
      ? discount?.adjustmentType === 'Increment'
        ? 'increment'
        : 'discount'
      : '',
    valueType: discount?.valueType ?? 'Percentage',
    adjustmentValue: discount?.adjustmentValue ?? 0,
    reason: discount?.reason ?? ''
  }

  const handleSubmit = (values: IContractDiscountPayload) => {
    const request = isEdit
      ? putContractDiscount(values)
      : postContractDiscount(values)

    toast
      .promise(request, {
        loading: 'Salvando...',
        success: isEdit
          ? 'Ajuste atualizado com sucesso!'
          : 'Ajuste aplicado com sucesso!',
        error: 'Não foi possível salvar o ajuste.'
      })
      .then(onConfirm)
  }

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={contractDiscountSchema}
      enableReinitialize
      onSubmit={handleSubmit}
    >
      {({ values, errors, touched, setFieldValue, submitForm }) => (
        <ModalContainer
          title={
            isEdit
              ? 'Editar Ajuste na Próxima Fatura'
              : 'Ajuste de Valor na Próxima Fatura'
          }
          open={open}
          onClose={onClose}
          onConfirm={submitForm}
          confirmText="Enviar"
          size="lg"
          loading={loadingAction}
        >
          <Form className="flex flex-col gap-4">
            <RadioList
              name="type"
              disabled={isEdit}
              options={[
                { label: 'Incremento', value: 'increment' },
                { label: 'Desconto', value: 'discount' }
              ]}
            />

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Select
                name="valueType"
                label="Tipo de Ajuste"
                options={[
                  { value: 'Percentage', label: 'Porcentagem' },
                  { value: 'Fixed', label: 'Valor Fixo' }
                ]}
                onChange={() => setFieldValue('adjustmentValue', 0)}
              />

              <div className="flex flex-col">
                <Label label="Valor do Ajuste" required />
                {values.valueType === 'Fixed' ? (
                  <input
                    name="adjustmentValue"
                    className={inputClass}
                    value={centsToInput(values.adjustmentValue)}
                    onChange={(e) =>
                      setFieldValue(
                        'adjustmentValue',
                        inputToCents(e.target.value)
                      )
                    }
                  />
                ) : (
                  <input
                    name="adjustmentValue"
                    inputMode="numeric"
                    className={inputClass}
                    value={
                      values.adjustmentValue ? `${values.adjustmentValue}` : ''
                    }
                    onChange={(e) =>
                      setFieldValue(
                        'adjustmentValue',
                        Number(e.target.value.replace(/\D/g, '')) || 0
                      )
                    }
                    placeholder="%"
                  />
                )}
                {touched.adjustmentValue && errors.adjustmentValue && (
                  <span className="mt-1 text-xs text-red-500">
                    {errors.adjustmentValue}
                  </span>
                )}
              </div>
            </div>

            <Input
              name="reason"
              label="Razão do Ajuste"
              rows={3}
              maxLength={200}
              required
            />
          </Form>
        </ModalContainer>
      )}
    </Formik>
  )
}

export { ModalDiscount }
