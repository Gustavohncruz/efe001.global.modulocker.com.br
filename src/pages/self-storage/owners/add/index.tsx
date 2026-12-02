import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { FormOwner } from '../components'
import type { IOwnerInitialValues } from '../../types'
import { useServiceOwners } from '../services'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

const ownersHeader = childHeader(commonHeaders.selfStorage.owners, {
  title: 'Incluir Empresa',
  goBack: '/guarda-volumes/owners'
})

const GuardaVolumesOwnersAdd = () => {
  const { postOwner } = useServiceOwners()

  const navigate = useNavigate()

  const listPath = useOriginPath('/guarda-volumes/owners')

  const initialValues = {
    name: '',
    cnpj: '',
    fantasyName: '',
    email: '',
    zipcode: '',
    street: '',
    number: '',
    complement: '',
    neighborhood: '',
    city: '',
    uf: '',
    supportPhone: ''
  } as IOwnerInitialValues

  const formSubmit = (values: IOwnerInitialValues) => {
    toast
      .promise(postOwner(values), {
        loading: 'Salvando...',
        success: 'Empresa adicionada com sucesso!'
      })
      .then(() => {
        navigate(listPath)
      })
  }
  return (
    <ContentWrapper contentHeader={ownersHeader}>
      <PageContent>
        <FormOwner initialValues={initialValues} formSubmit={formSubmit} />
      </PageContent>
    </ContentWrapper>
  )
}

export default GuardaVolumesOwnersAdd
