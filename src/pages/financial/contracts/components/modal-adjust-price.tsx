import { Form, Formik } from 'formik'
import toast from 'react-hot-toast'
import { ModalContainer } from '@/components/common'
import { Input, Label } from '@/components/form'
import { contractAdjustPriceSchema } from '../schema'
import { centsToInput, inputToCents } from '../helpers/money'
import { useContractsActions } from '../services'
import type { IContractResponse } from '../../types'

interface ModalAdjustPriceProps {
  open: boolean
  contract: IContractResponse
  onClose: () => void
  onConfirm: () => void
}

const inputClass =
  'w-full rounded-md border px-3 py-2 text-sm outline-none transition-colors border-slate-300 focus:border-[#FF6500] focus:ring-1 focus:ring-[#FF6500]'

const ModalAdjustPrice = ({
  open,
  contract,
  onClose,
  onConfirm
}: ModalAdjustPriceProps) => {
  const { adjustContractPrice, loadingAction } = useContractsActions()

  return (
    <Formik
      initialValues={{ newPrice: contract.price, justification: '' }}
      validationSchema={contractAdjustPriceSchema(contract.price)}
      enableReinitialize
      onSubmit={(values, { resetForm }) => {
        toast
          .promise(
            adjustContractPrice({
              contractId: contract.id,
              justification: values.justification,
              newPrice: values.newPrice
            }),
            {
              loading: 'Reajustando...',
              success: 'Valor reajustado com sucesso!',
              error: 'Não foi possível reajustar o valor.'
            }
          )
          .then(() => {
            resetForm()
            onConfirm()
          })
      }}
    >
      {({ values, errors, touched, setFieldValue, submitForm }) => (
        <ModalContainer
          title="Reajustar Valor"
          open={open}
          onClose={onClose}
          onConfirm={submitForm}
          confirmText="Enviar"
          loading={loadingAction}
        >
          <Form className="flex flex-col gap-4">
            <div className="flex flex-col">
              <Label label="Valor" required />
              <input
                name="newPrice"
                className={inputClass}
                value={centsToInput(values.newPrice)}
                onChange={(e) =>
                  setFieldValue('newPrice', inputToCents(e.target.value))
                }
              />
              {touched.newPrice && errors.newPrice && (
                <span className="mt-1 text-xs text-red-500">
                  {errors.newPrice}
                </span>
              )}
            </div>
            <Input
              name="justification"
              label="Motivo"
              rows={4}
              maxLength={200}
              required
            />
          </Form>
        </ModalContainer>
      )}
    </Formik>
  )
}

export { ModalAdjustPrice }
