/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/set-state-in-effect */

import { useEffect, useMemo, useRef, useState } from 'react'
import { Formik, Form, useField } from 'formik'
import { IconCheck, IconPencil } from '@tabler/icons-react'
import { IconButton, ModalContainer } from '@/components/common'
import { Input } from '@/components/form'
import { Button } from '@/components/form/button'
import { Label } from '@/components/form/label'
import { useTheme } from '@/theme'
import { efiPayDataValidationSchema as validationSchema } from '../schema'
import type {
  IOwnerResponse,
  IPaymentEfipayResponse,
  PaymentData
} from '../../types'
import { useServiceOwners } from '../services'
import toast from 'react-hot-toast'

export interface ModalEfiPayDataValues {
  clientId: string
  clientSecret: string
  chave: string
  maxPaymentTime: number | ''
  cert: File | null
}

interface ModalEfiPayDataProps {
  open: boolean
  loading?: boolean
  onClose: () => void
  onConfirm: () => void
  owner: IOwnerResponse
  efipay: IPaymentEfipayResponse
}

const getCertLabel = (value: unknown): string => {
  if (value instanceof File) return value.name
  if (typeof value === 'string' && value) return value
  if (value) return 'Certificado salvo'
  return 'Nenhum arquivo selecionado'
}

interface CertFieldProps {
  name: string
  disabled?: boolean
}

const CertField = ({ name, disabled = false }: CertFieldProps) => {
  const [field, meta, helpers] = useField<unknown>(name)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const { theme } = useTheme()
  const hasError = meta.touched && meta.error
  const hasCert = !!field.value
  const isExisting = hasCert && !(field.value instanceof File)

  return (
    <div className="flex flex-col">
      <Label label="Certificado (.p12)" required />
      <div className="flex items-center gap-3">
        <Button
          type="button"
          label={isExisting ? 'Substituir' : 'Anexar'}
          variant="primary"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
        />
        <span
          className="text-sm flex items-center gap-1"
          style={{ color: hasCert ? theme.text.primary : theme.text.opacity }}
        >
          {isExisting && <IconCheck size={16} color={theme.decoration.main} />}
          {getCertLabel(field.value)}
        </span>
        <input
          ref={inputRef}
          type="file"
          accept=".p12"
          className="hidden"
          onChange={(e) => {
            helpers.setValue(e.currentTarget.files?.[0] ?? null)
            helpers.setTouched(true, false)
          }}
        />
      </div>
      {hasError && (
        <span className="mt-1 text-xs text-red-500">{meta.error}</span>
      )}
    </div>
  )
}

interface ClientIdFieldProps {
  disabled: boolean
  onEdit: () => void
}

const ClientIdField = ({ disabled, onEdit }: ClientIdFieldProps) => {
  const { theme } = useTheme()
  const handleEdit = () => {
    onEdit()
    setTimeout(() => {
      document
        .querySelector<HTMLInputElement>('input[name="clientId"]')
        ?.focus()
    }, 0)
  }
  return (
    <div className="flex items-end gap-3">
      <div className="flex-1">
        <Input
          name="clientId"
          label="Client ID"
          type="text"
          placeholder="Digite o Client ID"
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

const ModalEfiPayData = ({
  open,
  loading = false,
  onClose,
  onConfirm,
  owner,
  efipay
}: ModalEfiPayDataProps) => {
  const [mode, setMode] = useState<'view' | 'edit'>('view')

  const { putOwnerPayment } = useServiceOwners()

  const initialValues: PaymentData = useMemo(() => {
    if (efipay?.ownerId) {
      return {
        clientId: efipay.clientId,
        clientSecret: efipay.clientSecret,
        chave: efipay.chave,
        maxPaymentTime: Number(efipay.maxPaymentTime),
        cert: efipay.cert as any
      }
    }
    return {
      clientId: '',
      clientSecret: '',
      chave: '',
      maxPaymentTime: 0,
      cert: null
    }
  }, [efipay])

  const handleFormData = (data: PaymentData) => {
    const formData = new FormData()
    Object.entries(data).forEach(([key, value]) => formData.append(key, value))
    if (owner) {
      formData.append('ownerId', owner.id)
    }

    return formData
  }

  useEffect(() => {
    if (efipay?.clientId) {
      setMode('view')
    } else {
      setMode('edit')
    }
  }, [efipay?.clientId])
  return (
    <Formik
      enableReinitialize
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={(values, { resetForm }) => {
        toast
          .promise(putOwnerPayment(handleFormData(values)), {
            loading: 'Enviando dados para EfiPay...',
            success: 'Dados da EfiPay atualizados com sucesso!'
          })
          .then(() => {
            onConfirm()
            resetForm()
          })
      }}
    >
      {({ submitForm }) => (
        <ModalContainer
          title="Dados EfiPay"
          open={open}
          onClose={onClose}
          onConfirm={submitForm}
          confirmText="Enviar"
          confirmDisabled={mode === 'view'}
          loading={loading}
        >
          <Form className="flex flex-col gap-4">
            <ClientIdField
              disabled={mode === 'view'}
              onEdit={() => setMode('edit')}
            />
            <Input
              name="clientSecret"
              label="Client Secret"
              type="text"
              placeholder="Digite o Client Secret"
              disabled={mode === 'view'}
              required
            />
            <Input
              name="chave"
              label="Chave PIX"
              type="text"
              placeholder="Digite a Chave PIX"
              disabled={mode === 'view'}
              required
            />
            <Input
              name="maxPaymentTime"
              label="Tempo máximo (min.) para pagamento"
              type="number"
              min={0}
              className="text-right"
              disabled={mode === 'view'}
              required
            />
            <CertField name="cert" disabled={mode === 'view'} />
          </Form>
        </ModalContainer>
      )}
    </Formik>
  )
}

export { ModalEfiPayData }
