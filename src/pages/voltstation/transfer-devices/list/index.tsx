import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useFormikContext, type FormikHelpers } from 'formik'
import {
  IconArrowsExchange,
  IconUserCheck,
  IconUserPlus
} from '@tabler/icons-react'
import {
  ContentWrapper,
  FormWrapper,
  PageContent
} from '@/components/wrappers-view'
import type { ContentHeader } from '@/types/common'
import { formatPhone } from '@/utils'
import type {
  IVoltsOwnersResponse,
  IVoltsTransferFormValues
} from '../../types'
import { transferDevicesSchema } from '../schema'
import {
  useServicesGetVoltsOwnersList,
  useServicesVoltsTransferDevices
} from '../services'
import { AdminPanel } from '../components'
import { commonHeaders } from '@/helpers/headers'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

const transferHeader: ContentHeader = commonHeaders.voltstation.transferDevices

const initialValues: IVoltsTransferFormValues = {
  currentOwnerId: '',
  newOwnerId: ''
}

interface TransferFieldsProps {
  ownersList: IVoltsOwnersResponse[]
  ownerOptions: { value: string; label: string }[]
  loadingOwners: boolean
  onCreateNew: () => void
}

const TransferFields = ({
  ownersList,
  ownerOptions,
  loadingOwners,
  onCreateNew
}: TransferFieldsProps) => {
  const { values } = useFormikContext<IVoltsTransferFormValues>()

  const currentOwner = ownersList.find(
    (owner) => owner.id === values.currentOwnerId
  )
  const newOwner = ownersList.find((owner) => owner.id === values.newOwnerId)
  const newOwnerOptions = ownerOptions.filter(
    (option) => option.value !== values.currentOwnerId
  )

  return (
    <>
      <AdminPanel
        title="Administrador Atual"
        icon={<IconUserCheck size={24} />}
        name="currentOwnerId"
        label="Selecione o administrador atual"
        options={ownerOptions}
        loading={loadingOwners}
        selectedOwner={currentOwner}
      />
      <AdminPanel
        title="Administrador Novo"
        icon={<IconUserPlus size={24} />}
        name="newOwnerId"
        label="Selecione o administrador novo"
        options={newOwnerOptions}
        loading={loadingOwners}
        selectedOwner={newOwner}
        onCreateNew={onCreateNew}
      />
    </>
  )
}

const TransferDevices = () => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const { ownersList, loadingOwners } = useServicesGetVoltsOwnersList()
  const { transferDevices, loadingTransfer } = useServicesVoltsTransferDevices()

  const ownerOptions = useMemo(
    () =>
      ownersList.map((owner) => ({
        value: owner.id,
        label: `${owner.name} (${formatPhone(owner.phone)})`
      })),
    [ownersList]
  )

  const handleSubmit = (
    values: IVoltsTransferFormValues,
    { resetForm }: FormikHelpers<IVoltsTransferFormValues>
  ) => {
    const currentOwner = ownersList.find(
      (owner) => owner.id === values.currentOwnerId
    )
    const devices = (currentOwner?.voltstations ?? []).map(
      (device) => device.id
    )

    if (!devices.length) {
      toast.error(
        'O administrador atual não possui dispositivos para transferir.'
      )
      return
    }

    toast
      .promise(
        transferDevices({ ownerId: values.newOwnerId, devices }),
        {
          loading: 'Transferindo...',
          success: 'Dispositivos transferidos com sucesso!',
          error: 'Não foi possível transferir os dispositivos.'
        }
      )
      .then(() => resetForm())
  }

  return (
    <ContentWrapper contentHeader={transferHeader}>
      <PageContent>
        <FormWrapper<IVoltsTransferFormValues>
          initialValues={initialValues}
          validationSchema={transferDevicesSchema}
          onSubmit={handleSubmit}
          loading={loadingTransfer}
          confirmLabel="Transferir Dispositivos"
          confirmIcon={<IconArrowsExchange size={16} />}
        >
          <TransferFields
            ownersList={ownersList}
            ownerOptions={ownerOptions}
            loadingOwners={loadingOwners}
            onCreateNew={() =>
              navigate('/voltstation/owners/invite', { state: { from: origin } })
            }
          />
        </FormWrapper>
      </PageContent>
    </ContentWrapper>
  )
}

export { TransferDevices }
