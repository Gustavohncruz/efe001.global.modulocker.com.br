import { useMemo } from 'react'
import { Formik, Form } from 'formik'
import toast from 'react-hot-toast'
import { ModalContainer } from '@/components/common'
import { Input, InputMask } from '@/components/form'
import { cnpjMask } from '@/constants'
import { tefDataSchema as validationSchema } from '../schema'
import { useModulockerPayments } from '../services'

interface ModalTefDataValues {
  elginTerminalId: string
  elginTefCnpj: string
}

interface ModalTefDataProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  serialNumber: string
  elginTerminalId?: string
  elginTefCnpj?: string
}

const ModalTefData = ({
  open,
  onClose,
  onConfirm,
  serialNumber,
  elginTerminalId,
  elginTefCnpj
}: ModalTefDataProps) => {
  const { putElginInfo, loadingPutElginInfo } = useModulockerPayments()

  const initialValues = useMemo<ModalTefDataValues>(
    () => ({
      elginTerminalId: elginTerminalId ?? '',
      elginTefCnpj: elginTefCnpj ?? ''
    }),
    [elginTerminalId, elginTefCnpj]
  )

  return (
    <Formik
      enableReinitialize
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={(values, { resetForm }) => {
        toast
          .promise(putElginInfo({ serialNumber, ...values }), {
            loading: 'Salvando dados TEF...',
            success: 'Dados TEF atualizados com sucesso!',
            error: 'Falha ao atualizar os dados TEF.'
          })
          .then(() => {
            onConfirm()
            resetForm()
          })
      }}
    >
      {({ submitForm }) => (
        <ModalContainer
          title="Dados Elgin TEF Payment"
          open={open}
          onClose={onClose}
          onConfirm={submitForm}
          confirmText="Salvar"
          loading={loadingPutElginInfo}
        >
          <Form className="flex flex-col gap-4">
            <Input
              name="elginTerminalId"
              label="Terminal ID"
              type="text"
              placeholder="00000000"
              maxLength={16}
              required
            />
            <InputMask
              name="elginTefCnpj"
              label="CNPJ"
              mask={cnpjMask}
              placeholder="00.000.000/0000-00"
              required
            />
          </Form>
        </ModalContainer>
      )}
    </Formik>
  )
}

export { ModalTefData }
