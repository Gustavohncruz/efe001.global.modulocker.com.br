import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Input, Switch } from '@/components/form'
import { FormWrapper } from '@/components/wrappers-view'
import { useLoginStore } from '@/store'
import type { IVoltsDeviceFormValues } from '../../types'
import { deviceDetailsSchema } from '../schema'
import { useOriginPath } from '@/hooks/useOriginPath'

interface FormDeviceDetailsProps {
  initialValues: IVoltsDeviceFormValues
  onSubmit: (values: IVoltsDeviceFormValues) => void
  loading?: boolean
}

const FormDeviceDetails = ({
  initialValues,
  onSubmit,
  loading = false
}: FormDeviceDetailsProps) => {
  const navigate = useNavigate()

  const listPath = useOriginPath('/voltstation/devices')
  const { currentAccount } = useLoginStore()

  const isBackoffice = useMemo(
    () => currentAccount?.type === 'backoffice',
    [currentAccount]
  )

  return (
    <FormWrapper
      initialValues={initialValues}
      validationSchema={deviceDetailsSchema}
      enableReinitialize
      onSubmit={(values) => onSubmit(values as IVoltsDeviceFormValues)}
      onCancel={() => navigate(listPath)}
      confirmLabel="Salvar"
      loading={loading}
    >
      <Input
        name="serialNumber"
        label="Número de Série"
        type="text"
        maxLength={100}
        disabled
      />
      {isBackoffice && (
        <Input name="id" label="ID" type="text" maxLength={100} disabled />
      )}
      <Input
        name="description"
        label="Descrição"
        type="text"
        maxLength={100}
        required
      />
      {isBackoffice && (
        <>
          <Switch name="activeted" label="Ativado" disabled />
          <Input
            name="brokerPassword"
            label="Senha do Broker"
            type="text"
            maxLength={100}
            disabled
          />
        </>
      )}
      <Input
        name="vsc"
        label="Código de Vinculação"
        type="text"
        maxLength={100}
        disabled
      />
      {isBackoffice && <Switch name="disabled" label="Desabilitado" disabled />}
    </FormWrapper>
  )
}

export { FormDeviceDetails }
