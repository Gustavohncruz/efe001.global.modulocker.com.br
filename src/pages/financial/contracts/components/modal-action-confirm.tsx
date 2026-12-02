import { Form, Formik } from 'formik'
import toast from 'react-hot-toast'
import { ModalContainer } from '@/components/common'
import { Input } from '@/components/form'
import { contractActionSchema } from '../schema'
import { useContractsActions } from '../services'
import type { IContractResponse } from '../../types'

export type ContractAction = 'suspend' | 'reactivate' | 'endRental'

const ACTION_META: Record<
  ContractAction,
  { title: string; loading: string; success: string }
> = {
  suspend: {
    title: 'Suspender Cobranças',
    loading: 'Suspendendo...',
    success: 'Cobranças suspensas com sucesso!'
  },
  reactivate: {
    title: 'Reativar Cobranças',
    loading: 'Reativando...',
    success: 'Cobranças reativadas com sucesso!'
  },
  endRental: {
    title: 'Encerrar Locação',
    loading: 'Encerrando...',
    success: 'Locação encerrada com sucesso!'
  }
}

interface ModalContractActionProps {
  open: boolean
  action: ContractAction
  contract: IContractResponse
  onClose: () => void
  onConfirm: () => void
}

const ModalContractAction = ({
  open,
  action,
  contract,
  onClose,
  onConfirm
}: ModalContractActionProps) => {
  const {
    suspendContract,
    reactivateContract,
    endContract,
    loadingAction
  } = useContractsActions()

  const meta = ACTION_META[action]

  const runAction = (justification: string) => {
    const payload = { contractId: contract.id, justification }
    if (action === 'suspend') return suspendContract(payload)
    if (action === 'reactivate') return reactivateContract(payload)
    return endContract(payload)
  }

  return (
    <Formik
      initialValues={{ justification: '' }}
      validationSchema={contractActionSchema}
      onSubmit={(values, { resetForm }) => {
        toast
          .promise(runAction(values.justification), {
            loading: meta.loading,
            success: meta.success,
            error: 'Não foi possível concluir a ação.'
          })
          .then(() => {
            resetForm()
            onConfirm()
          })
      }}
    >
      {({ submitForm }) => (
        <ModalContainer
          title={meta.title}
          open={open}
          onClose={onClose}
          onConfirm={submitForm}
          confirmText="Enviar"
          loading={loadingAction}
        >
          <Form className="flex flex-col gap-4">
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

export { ModalContractAction }
