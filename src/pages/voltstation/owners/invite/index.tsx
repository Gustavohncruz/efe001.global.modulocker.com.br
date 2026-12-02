import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { IconUserPlus } from '@tabler/icons-react'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { fixNameCase } from '@/utils'
import type { IVoltsOwnerFormValues } from '../../types'
import { useServicesVoltsOwnersActions } from '../services'
import { FormOwner } from '../components'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

const inviteHeader = childHeader(commonHeaders.voltstation.owners, {
  title: 'Convidar Novo Administrador',
  goBack: '/voltstation/owners',
  Icon: <IconUserPlus size={26} />
})

const VoltstationOwnersInvite = () => {
  const navigate = useNavigate()

  const listPath = useOriginPath('/voltstation/owners')

  const { postOwnersInvite, loadingInvite } = useServicesVoltsOwnersActions()

  const initialValues: IVoltsOwnerFormValues = {
    name: '',
    phone: ''
  }

  const handleSubmit = (values: IVoltsOwnerFormValues) => {
    toast
      .promise(
        postOwnersInvite({
          name: fixNameCase(values.name),
          phone: values.phone.replace(/\D/g, '')
        }),
        {
          loading: 'Enviando...',
          success: 'Convite enviado com sucesso!'
        }
      )
      .then(() => navigate(listPath))
  }

  return (
    <ContentWrapper contentHeader={inviteHeader}>
      <PageContent>
        <FormOwner
          initialValues={initialValues}
          onSubmit={handleSubmit}
          confirmLabel="Enviar"
          loading={loadingInvite}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export default VoltstationOwnersInvite
