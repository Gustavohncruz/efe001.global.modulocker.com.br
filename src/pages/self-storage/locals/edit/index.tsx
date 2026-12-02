import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { ContentHeader } from '@/types/common'
import { useLoginStore } from '@/store'
import { FormLocal, ViewLocal } from '../components'
import { useLocalByIdService, useLocalFormService } from '../services'
import { toLocalFormValues, toLocalPayload } from '../transformers'
import type { LocalDetail, LocalFormValues } from '../types'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

const GuardaVolumesLocalsEdit = () => {
  const { localId } = useParams<{ localId: string }>()
  const navigate = useNavigate()

  const listPath = useOriginPath('/guarda-volumes/locals')

  const accountType = useLoginStore().currentAccount?.type
  const isGvOwner = accountType === 'gvowner'
  const isBackoffice = accountType === 'backoffice'

  const editHeader: ContentHeader = childHeader(commonHeaders.selfStorage.locals, {
    title: isGvOwner ? 'Detalhes do Local' : 'Editar Local',
    goBack: '/guarda-volumes/locals'
  })

  const { getLocalById, loadingLocalById } = useLocalByIdService()
  const { putLocation, savingLocal } = useLocalFormService()

  const [local, setLocal] = useState<LocalDetail>()

  useEffect(() => {
    // Erros de rede já são tratados pelo interceptor HTTP (toast/redirect);
    // o catch evita rejeição não tratada ao montar.
    if (localId) getLocalById(localId).then(setLocal).catch(() => undefined)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localId])

  const initialValues = useMemo<LocalFormValues>(
    () =>
      toLocalFormValues(local, {
        owner: true,
        street: true,
        city: true,
        uf: true,
      }),
    [local]
  )

  const handleSubmit = (values: LocalFormValues) => {
    if (!local) return
    toast
      .promise(putLocation(toLocalPayload(values, local)), {
        loading: 'Salvando...',
        success: 'Local editado com sucesso!',
        error: 'Erro ao editar local.',
      })
      .then(() => navigate(listPath))
  }

  return (
    <ContentWrapper contentHeader={editHeader}>
      <PageContent>
        {isGvOwner ? (
          <ViewLocal local={local} />
        ) : (
          <FormLocal
            initialValues={initialValues}
            onSubmit={handleSubmit}
            loading={loadingLocalById || savingLocal}
            showOwner={isBackoffice}
          />
        )}
      </PageContent>
    </ContentWrapper>
  )
}

export default GuardaVolumesLocalsEdit
