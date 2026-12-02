import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { IconUserEdit } from '@tabler/icons-react'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { fixNameCase } from '@/utils'
import type { IVoltsOwnerFormValues } from '../../types'
import {
  useServicesGetVoltsOwnerById,
  useServicesVoltsOwnersActions
} from '../services'
import { FormOwner } from '../components'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

const editHeader = childHeader(commonHeaders.voltstation.owners, {
  title: 'Editar Administrador',
  goBack: '/voltstation/owners',
  Icon: <IconUserEdit size={26} />
})

const VoltstationOwnersEdit = () => {
  const { ownerId: paramOwnerId } = useParams<{ ownerId: string }>()
  const ownerId = paramOwnerId ?? ''
  const navigate = useNavigate()

  const listPath = useOriginPath('/voltstation/owners')

  const { ownerData, loadingOwner } = useServicesGetVoltsOwnerById(ownerId)
  const { putOwnersEdit, loadingEdit } = useServicesVoltsOwnersActions()

  const initialValues: IVoltsOwnerFormValues = useMemo(
    () => ({
      name: ownerData?.name ?? '',
      phone: ownerData?.phone.replace('55', '') ?? ''
    }),
    [ownerData]
  )

  const handleSubmit = (values: IVoltsOwnerFormValues) => {
    toast
      .promise(
        putOwnersEdit({
          ownerId,
          name: fixNameCase(values.name),
          phone: values.phone.replace(/\D/g, '')
        }),
        {
          loading: 'Salvando...',
          success: 'Administrador atualizado com sucesso!'
        }
      )
      .then(() => navigate(listPath))
  }

  return (
    <ContentWrapper contentHeader={editHeader}>
      <PageContent>
        <FormOwner
          initialValues={initialValues}
          onSubmit={handleSubmit}
          confirmLabel="Salvar"
          loading={loadingOwner || loadingEdit}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export default VoltstationOwnersEdit
