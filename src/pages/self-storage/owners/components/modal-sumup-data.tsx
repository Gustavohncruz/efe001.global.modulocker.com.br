/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useMemo, useState } from 'react'
import { Formik, Form } from 'formik'
import toast from 'react-hot-toast'
import { IconPencil } from '@tabler/icons-react'
import { IconButton, Modal, ModalContainer } from '@/components/common'
import { Input } from '@/components/form'
import { useTheme } from '@/theme'
import type { IOwnerResponse, ISumupSettings } from '../../types'
import { sumupDataValidationSchema as validationSchema } from '../schema'
import { useServiceOwners } from '../services'

interface ModalSumupDataValues {
  ownerId: string
  apiToken: string
  merchantCode: string
}

interface ModalSumupDataProps {
  open: boolean
  loading?: boolean
  onClose: () => void
  onConfirm: () => void
  owner: IOwnerResponse
  sumup: ISumupSettings
}

interface ApiTokenFieldProps {
  disabled: boolean
  onEdit: () => void
}

const ApiTokenField = ({ disabled, onEdit }: ApiTokenFieldProps) => {
  const { theme } = useTheme()
  const handleEdit = () => {
    onEdit()
    setTimeout(() => {
      document
        .querySelector<HTMLInputElement>('input[name="apiToken"]')
        ?.focus()
    }, 0)
  }
  return (
    <div className="flex items-end gap-3">
      <div className="flex-1">
        <Input
          name="apiToken"
          label="API Token"
          type="text"
          placeholder="xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx"
          disabled={disabled}
          required
        />
      </div>
      <IconButton onClick={handleEdit}>
        <IconPencil size={18} color={theme.decoration.main} />
      </IconButton>
    </div>
  )
}

const ModalSumupData = ({
  open,
  loading = false,
  onClose,
  onConfirm,
  owner,
  sumup
}: ModalSumupDataProps) => {
  const [viewMode, setViewMode] = useState<'view' | 'edit' | undefined>()
  const [confirmOpen, setConfirmOpen] = useState(false)

  const { putSumupSettings } = useServiceOwners()

  useEffect(() => {
    if (sumup?.apiToken) {
      setViewMode('view')
    } else {
      setViewMode('edit')
    }
  }, [sumup])

  const initialValues = useMemo<ModalSumupDataValues>(() => {
    if (sumup?.apiToken)
      return {
        ownerId: sumup?.ownerId ?? '',
        apiToken: sumup?.apiToken ?? '',
        merchantCode: sumup?.merchantCode ?? ''
      }
    return {
      ownerId: owner?.id ?? '',
      apiToken: '',
      merchantCode: ''
    }
  }, [sumup, owner])

  return (
    <Formik
      enableReinitialize
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={(values, { resetForm }) => {
        toast
          .promise(putSumupSettings(values), {
            loading: 'Salvando dados Sumup...',
            success: 'Dados Sumup salvos com sucesso!'
          })
          .then(() => {
            onConfirm()
            resetForm()
          })
      }}
    >
      {({ submitForm }) => (
        <>
          <ModalContainer
            title="Dados Sumup"
            open={open}
            onClose={onClose}
            onConfirm={() => setConfirmOpen(true)}
            confirmText="Enviar"
            confirmDisabled={viewMode === 'view'}
            loading={loading}
          >
            <Form className="flex flex-col gap-4">
              <ApiTokenField
                disabled={viewMode === 'view'}
                onEdit={() => setViewMode('edit')}
              />
              <Input
                name="merchantCode"
                label="Merchant Code"
                type="text"
                placeholder="XXXXXXXX"
                disabled={viewMode === 'view'}
                required
              />
            </Form>
          </ModalContainer>
          <Modal
            title="Confirmação"
            text="Confirma o cadastro dos dados de pagamento?"
            open={confirmOpen}
            onClose={() => setConfirmOpen(false)}
            onConfirm={() => {
              setConfirmOpen(false)
              submitForm()
            }}
            confirmText="Sim"
            closeText="Não"
            loading={loading}
          />
        </>
      )}
    </Formik>
  )
}

export { ModalSumupData }
