import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { useGetOwnersByIdService, useServiceOwners } from '../services'
import type { IOwnerInitialValues } from '../../types'
import { useLoginStore } from '@/store'
import { FormOwner } from '../components'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

const ownersHeader = childHeader(commonHeaders.selfStorage.owners, {
  title: 'Editar Empresa',
  goBack: '/guarda-volumes/owners'
})

interface IInitialValues extends IOwnerInitialValues {
  disabledFields: Partial<Record<keyof IOwnerInitialValues, boolean>>
}

const GuardaVolumesOwnersEdit = () => {
  const { ownerId } = useParams<{ ownerId: string }>()

  const accountType = useLoginStore().currentAccount?.type

  const isGvOwner = accountType === 'gvowner'

  const { ownersData, loadingSsOwners } = useGetOwnersByIdService(ownerId!)
  const { putOwner } = useServiceOwners()

  const navigate = useNavigate()

  const listPath = useOriginPath('/guarda-volumes/owners')

  const initialValues = useMemo(() => {
    const values = {
      name: ownersData?.name,
      cnpj: ownersData?.cnpj,
      fantasyName: ownersData?.fantasyName,
      email: ownersData?.email,
      zipcode: ownersData?.address?.zipcode ?? '',
      street: ownersData?.address?.street ?? '',
      number: ownersData?.address?.number ?? '',
      complement: ownersData?.address?.complement ?? '',
      neighborhood: ownersData?.address?.neighborhood ?? '',
      city: ownersData?.address?.city ?? '',
      uf: ownersData?.address?.province?.uf ?? '',
      supportPhone: ownersData?.supportPhone,
      disabledFields: {
        street: true,
        neighborhood: true,
        city: true,
        uf: true
      }
    } as IInitialValues

    if (isGvOwner) {
      return {
        ...values,
        disabledFields: {
          ...values.disabledFields,
          name: true,
          cnpj: true,
          fantasyName: true,
          email: true,
          zipcode: true,
          number: true,
          complement: true
        }
      } as IInitialValues
    }

    return values
  }, [ownersData, isGvOwner])

  const formSubmit = (values: IOwnerInitialValues) => {
    toast
      .promise(putOwner(ownersData, values), {
        loading: 'Salvando...',
        success: 'Empresa atualizada com sucesso!'
      })
      .then(() => {
        navigate(listPath)
      })
  }
  return (
    <ContentWrapper contentHeader={ownersHeader}>
      <PageContent>
        <FormOwner
          initialValues={initialValues}
          formSubmit={formSubmit}
          loading={loadingSsOwners}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export default GuardaVolumesOwnersEdit
